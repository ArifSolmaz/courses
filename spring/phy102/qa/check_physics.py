"""Independent analytical checks against the actual browser model APIs."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading
import math
import cmath
import itertools
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "spring/phy102/qa-results/physics"
OUT.mkdir(parents=True, exist_ok=True)
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{server.server_port}/spring/phy102/sims/"
failures = []
checks = 0
models = set()

def check(label, actual, expected, rel=1e-8, abs_tol=1e-12):
    global checks
    checks += 1
    if actual is None or not math.isclose(actual, expected, rel_tol=rel, abs_tol=abs_tol):
        failures.append({"test": label, "actual": actual, "expected": expected})

def truth(label, condition):
    check(label, int(bool(condition)), 1)

def model(page, args):
    return page.evaluate("args => window.demo.model(args)", args)

def test_rc(p):
    for R,C,V,tau_multiple,mode in itertools.product([100,2200,100000],[1e-6,10e-6],[1,12],[0,.1,1,5,20],["charge","discharge"]):
        t=R*C*tau_multiple
        m=model(p,dict(R=R,C=C,V0=V,t=t,mode=mode))
        e=math.exp(-tau_multiple)
        vc=V*(1-e) if mode=="charge" else V*e
        check("RC voltage",m["Vc"],vc)
        check("RC current",m["I"],(1 if mode=="charge" else -1)*V*e/R)
        check("RC stored energy",m["Uc"],.5*C*vc**2)
        check("RC energy balance",m["Uc"]+m["Er"],m["Ebat"] if mode=="charge" else .5*C*V**2)

def test_rlc(p):
    for R,L,C in itertools.product([1,30,200],[.001,.05,.2],[1e-6,100e-6]):
        f0=1/(2*math.pi*math.sqrt(L*C))
        for f in [f0/10,f0,10*f0]:
            m=model(p,dict(R=R,L=L,C=C,Vrms=12,freq=f))
            z=complex(R,2*math.pi*f*L-1/(2*math.pi*f*C))
            check("RLC impedance",m["Z"],abs(z))
            check("RLC current",m["Irms"],12/abs(z))
            check("RLC power",m["Pavg"],144*R/abs(z)**2)
            check("RLC phase",m["phaseDeg"],math.degrees(cmath.phase(z)))
            check("RLC bandwidth",m["fHigh"]-m["fLow"],R/(2*math.pi*L))
            check("RLC geometric mean",m["fHigh"]*m["fLow"],f0**2)
        for f in [m["fHigh"],m["fLow"]]:
            a=model(p,dict(R=R,L=L,C=C,Vrms=12,freq=f))
            check("RLC half power",a["Irms"],12/(math.sqrt(2)*R))

def test_wires(p):
    for I1,I2,d in itertools.product([-80,0,80],[-40,0,40],[.01,.05]):
        for x in [-d,0,d]:
            m=model(p,dict(I1=I1,I2=I2,d=d,probeX=x))
            check("parallel wires force",m["FperL"],2e-7*abs(I1*I2)/d,rel=1e-7)
            check("parallel wires field",m["ByProbe"],2e-7*(I1/(x+d/2)+I2/(x-d/2)),rel=1e-7)
            truth("parallel wires attraction",bool(m["attractive"])==(I1*I2>0))

def test_displacement(p):
    for I,R,factor in itertools.product([0,.2,2],[.03,.1],[0,.5,1,2,10]):
        r=R*factor
        m=model(p,dict(Ic=I,Rplate=R,d=.001,r=r))
        id_=I*min(factor**2,1)
        check("displacement current",m["Id"],id_)
        check("Ampere Maxwell field",m["B"],2e-7*id_/r if r else 0,rel=1e-7)

def test_polarizer(p):
    for I,a,b,mid in itertools.product([0,80,1000],[0,30,45,90],[0,45,90],[False,True]):
        m=model(p,dict(I0=I,theta1Deg=a,theta2Deg=b,useMid=mid,E0=1500))
        expected=I/2*math.cos(math.radians(a))**2*math.cos(math.radians(b-a))**2 if mid else I/2*math.cos(math.radians(b))**2
        check("Malus transmission",m["Iout"],expected)
        check("EM wave B",m["B0"],1500/299792458,rel=1e-3)
        truth("polarizer intensity bounds",0<=m["Iout"]<=I/2+1e-12)

def test_snell(p):
    for n1,n2,theta in itertools.product([1,1.33,1.5,2.42],[1,1.33,1.5],[0,20,40,60,85]):
        m=model(p,dict(mode="interface",n1=n1,n2=n2,theta1Deg=theta))
        sin2=n1/n2*math.sin(math.radians(theta))
        truth("TIR condition",bool(m["tir"])==(sin2>1))
        if sin2<=1:
            check("Snell angle",m["theta2Deg"],math.degrees(math.asin(sin2)))
        else:
            check("TIR reflectance",m["reflectance"],1)
        truth("reflectance bounds",0<=m["reflectance"]<=1+1e-12)
    for core,clad in [(1.48,1.44),(1.5,1.4),(2.42,1.0),(1.3,1.5)]:
        m=model(p,dict(mode="fiber",n1=core,n2=clad,theta1Deg=10))
        na=math.sqrt(max(0,core**2-clad**2))
        check("fiber NA",m["NA"],na)
        check("fiber acceptance",m["acceptDeg"],math.degrees(math.asin(min(na,1))))

def test_film(p):
    for n1,nf,n3,t,lam in itertools.product([1,1.5],[1,1.23,1.38,1.5,2],[1,1.33,1.52],[0,100e-9,250e-9],[400e-9,550e-9,700e-9]):
        m=model(p,dict(n1=n1,nFilm=nf,n3=n3,t=t,lambda_=lam) | {"lambda":lam})
        r01=(n1-nf)/(n1+nf);r12=(nf-n3)/(nf+n3)
        e=cmath.exp(4j*math.pi*nf*t/lam)
        expected=abs((r01+r12*e)/(1+r01*r12*e))**2
        check("film complex amplitude reference",m["reflectance"],expected)
        check("lossless film conservation",m["reflectance"]+m["transmittance"],1)
    nf=math.sqrt(1.52);lam=550e-9
    m=model(p,{"n1":1,"nFilm":nf,"n3":1.52,"t":lam/(4*nf),"lambda":lam})
    check("ideal quarter-wave film",m["reflectance"],0)

def test_interference(p):
    for d,lam,x,y,phase in itertools.product([.05,.2],[.03,.1],[-.2,0,.2],[.1,.2],[-180,-90,0,90,180]):
        m=model(p,{"d":d,"lambda":lam,"x":x,"y":y,"phi0Deg":phase})
        r1=math.hypot(x+d/2,y);r2=math.hypot(x-d/2,y)
        expected=abs(1+cmath.exp(1j*(2*math.pi*(r2-r1)/lam+math.radians(phase))))**2/4
        check("two source path difference",m["dr"],abs(r2-r1))
        check("two source phasor intensity",m["relIntensity"],expected)
        truth("two source intensity bounds",0<=m["relIntensity"]<=1+1e-12)

def test_slits(p):
    for mode,lam,d,a,L in itertools.product(["single","double","grating"],[400e-9,700e-9],[10e-6,100e-6],[2e-6,5e-6],[.5,2]):
        m=model(p,{"mode":mode,"lambda":lam,"d":d,"a":a,"L":L,"N":10})
        check("diffraction minimum",m["yFirstMin"],L*math.tan(math.asin(lam/a)))
        if mode!="single":
            check("nominal interference maximum",m["yFirstMax"],L*math.tan(math.asin(lam/d)))
    m=model(p,{"mode":"double","lambda":550e-9,"d":100e-6,"a":20e-6,"L":2})
    check("missing fifth order",m["firstZeroOrder"],5)

def test_capstone(p):
    for R,C,k in itertools.product([1000,10000],[1e-7,1e-6],[.1,1,10]):
        f=k/(2*math.pi*R*C)
        m=model(p,dict(system="rc_filter",p1=R,p2=C,p3=f,prediction=0))
        check("capstone RC magnitude",m["trueValue"],abs(1/(1+1j*k)))
        check("capstone RC phase",m["extra"]["phaseDeg"],math.degrees(cmath.phase(1/(1+1j*k))))

TESTS={"rc-charge-discharge":test_rc,"rlc-resonance":test_rlc,"two-parallel-wires":test_wires,
       "displacement-current":test_displacement,"em-wave-polarizer":test_polarizer,
       "snell-tir-fiber":test_snell,"thin-film":test_film,"two-source-interference":test_interference,
       "slits-gratings":test_slits,"predict-verify":test_capstone}

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for name,test in TESTS.items():
        page=browser.new_page()
        start=checks
        before=len(failures)
        try:
            page.goto(BASE+name+".html",wait_until="load",timeout=60000)
            page.wait_for_function("typeof window.demo?.model === 'function'")
            test(page)
            models.add(name)
        except Exception as exc:
            failures.append({"test":name,"exception":repr(exc)})
        finally:
            page.close()
        print(f"{name}: {checks-start} assertions, {len(failures)-before} failures",flush=True)
    browser.close()
server.shutdown()
report={"models_completed":sorted(models),"assertions":checks,"failures":failures}
(OUT/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
print(json.dumps(report,indent=2))
if failures or len(models)!=len(TESTS): raise SystemExit(1)
