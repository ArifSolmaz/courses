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

# Additional reference models. Constants agree with rounded textbook SI values.
K=8.9875517923e9
EPS=8.8541878128e-12
MU=4e-7*math.pi
Q_E=1.602176634e-19
C_LIGHT=299792458

def test_balls(p):
    for q1,q2,L in itertools.product([-1e-6,0,1e-6,3e-6],[-1e-6,1e-6],[.3,.7]):
        m=model(p,dict(q1=q1,q2=q2,m=.02,L=L,g=9.81))
        th=m["thetaRad"]
        check("balls vertical balance",m["T"]*math.cos(th),.02*9.81)
        check("balls separation",m["r"],2*L*math.sin(th))
        check("balls Coulomb force",m["Fe"],K*abs(q1*q2)/m["r"]**2,rel=1e-3)
        sign=1 if q1*q2>0 else -1
        check("balls horizontal balance",m["T"]*math.sin(th),sign*m["Fe"]+m["N"],rel=1e-7)

def test_point(p):
    for q1,q2,x,y in itertools.product([-2e-6,0,3e-6],[-1e-6,2e-6],[-.2,0,.2],[.1,.5]):
        d=.3
        m=model(p,dict(q1=q1,q2=q2,sep=d,x=x,y=y))
        ex=ey=0
        for q,xc in [(q1,-d/2),(q2,d/2)]:
            z=complex(x-xc,y)
            field=K*q*z/abs(z)**3
            ex+=field.real;ey+=field.imag
        check("point Ex",m["Ex"],ex,rel=1e-3,abs_tol=1e-6)
        check("point Ey",m["Ey"],ey,rel=1e-3,abs_tol=1e-6)
    truth("charge singularity flagged",model(p,dict(q1=1e-6,q2=0,sep=.2,x=-.1,y=0))["singular"])

def test_rod_ring(p):
    for mode,q,size,factor in itertools.product(["rod","ring"],[-1e-6,1e-6],[.05,.2],[.75,2,10]):
        x=size*factor
        m=model(p,dict(mode=mode,Q=q,size=size,x=x))
        if mode=="ring": ref=K*q*x/(x*x+size*size)**1.5
        else: ref=K*q/size*(1/(x-size/2)-1/(x+size/2))
        check("rod/ring exact field",m["E_exact"],ref,rel=1e-3)
        check("point approximation",m["E_point"],K*q/x**2,rel=1e-3)

def test_flux(p):
    for shape,r,cx in itertools.product(["sphere","box"],[.1,.4],[0,.15]):
        qs=[1e-9,-2e-9,4e-9]
        m=model(p,dict(shape=shape,radius=r,cx=cx,q1=qs[0],q2=qs[1],q3=qs[2]))
        q=sum(q for x,q in zip([-.3,0,.3],qs) if abs(x-cx)<r)
        check("enclosed charge",m["qEnc"],q,abs_tol=1e-18)
        check("Gauss flux",m["flux"],q/EPS,rel=1e-3)
        check("surface integral",m["fluxIntegral"],q/EPS,rel=.02,abs_tol=2)
    truth("Gauss boundary flagged",model(p,dict(shape="sphere",radius=.3,cx=0,q1=1e-9,q2=0,q3=0))["boundary"])

def test_profiles(p):
    for geom,r in itertools.product(["insulating_sphere","conducting_shell","coax_cylinder","parallel_plates"],[.02,.07,.15,.3]):
        a,b,Q=.05,.2,1e-9
        m=model(p,dict(geometry=geom,Q=Q,R1=a,R2=b,r=r))
        if geom=="insulating_sphere": ref=K*Q*r/a**3 if r<a else K*Q/r**2
        elif geom=="conducting_shell": ref=0 if r<b else K*Q/r**2
        elif geom=="coax_cylinder": ref=Q/(2*math.pi*EPS*r) if a<r<b else 0
        else: ref=Q/EPS if 0<r<a else 0
        check("Gauss field profile",m["E"],ref,rel=1e-3)
    truth("coax boundary flagged",model(p,dict(geometry="coax_cylinder",Q=1e-9,R1=.05,R2=.2,r=.05))["boundary"])

def test_potential(p):
    for q1,q2 in itertools.product([-1e-6,2e-6],[-2e-6,0,3e-6]):
        d=.2; a=complex(.03,.1); b=complex(.2,.3)
        m=model(p,dict(q1=q1,q2=q2,sep=d,xA=a.real,yA=a.imag,xB=b.real,yB=b.imag,qTest=2e-9))
        v=lambda z: K*(q1/abs(z+d/2)+q2/abs(z-d/2))
        check("potential A",m["VA"],v(a),rel=1e-3)
        check("potential B",m["VB"],v(b),rel=1e-3)
        check("potential difference",m["dV"],v(b)-v(a),rel=1e-3)
        check("potential energy change",m["workAB"],2e-9*(v(b)-v(a)),rel=1e-3)

def test_accelerator(p):
    for particle,mass in [("electron",9.1093837e-31),("proton",1.6726219e-27)]:
        for V,d in itertools.product([10,1000,10000],[.01,.1]):
            m=model(p,dict(particle=particle,V=V,d=d,frac=.25))
            speed=math.sqrt(2*Q_E*V/mass)
            check("accelerator energy",m["KE_J"],Q_E*V,rel=1e-3,abs_tol=1e-25)
            check("accelerator speed",m["speed"],speed,rel=1e-3)
            check("accelerator transit",m["tTransit"],2*d/speed,rel=1e-3,abs_tol=1e-15)
            check("accelerator intermediate speed",m["vAtX"],speed/2,rel=1e-3)

def test_plate_cap(p):
    for mode,k,f in itertools.product(["constQ","constV"],[1,2,5],[0,.3,1]):
        A,d,V=.02,.001,100
        m=model(p,dict(mode=mode,kappa=k,f=f,A=A,d=d,V0=V))
        c0=EPS*A/d;cap=EPS*A*(1-f)/d+k*EPS*A*f/d
        v=V if mode=="constV" else c0*V/cap
        check("dielectric capacitance",m["C"],cap,rel=1e-3,abs_tol=1e-18)
        check("dielectric voltage",m["V"],v,rel=1e-3)
        check("dielectric energy",m["U"],cap*v*v/2,rel=1e-3,abs_tol=1e-15)

def test_capnetwork(p):
    for top,c1,c2,c3 in itertools.product(["series","parallel","mixed"],[1e-6,5e-6],[2e-6,8e-6],[3e-6,9e-6]):
        m=model(p,dict(topology=top,C1=c1,C2=c2,C3=c3,V=12))
        ceq=1/(1/c1+1/c2+1/c3) if top=="series" else c1+c2+c3 if top=="parallel" else 1/(1/c1+1/(c2+c3))
        check("network equivalent C",m["Ceq"],ceq)
        check("network energy",m["Utot"],sum(m["U"+str(i)] for i in range(1,4)))
        check("network charge",m["Qtot"],ceq*12)

def test_kirchhoff(p):
    for e1,e2,r1,r2,r3 in itertools.product([0,12],[0,8],[2,6],[3,9],[4,12]):
        m=model(p,dict(E1=e1,E2=e2,R1=r1,R2=r2,R3=r3))
        i1,i2,i3=m["I1"],m["I2"],m["I3"]
        check("KCL",i1+i2-i3,0)
        check("KVL 1",e1-i1*r1-i3*r3,0)
        check("KVL 2",e2-i2*r2-i3*r3,0)
        check("DC power conservation",e1*i1+e2*i2,i1*i1*r1+i2*i2*r2+i3*i3*r3)

def test_battery(p):
    for E,r,load in itertools.product([0,12,24],[.1,2],[0,.1,2,100]):
        m=model(p,dict(emf=E,rInt=r,rLoad=load))
        i=E/(r+load)
        check("battery current",m["I"],i)
        check("battery terminal",m["Vterm"],E-i*r)
        check("battery power",m["Pload"]+m["Pint"],E*i)
        truth("battery max power bound",m["Pload"]<=m["Pmax"]+1e-12)

def test_divider(p):
    for top,rs,rl in itertools.product([1000,10000],[1000,20000],[1000,100000,1e6]):
        m=model(p,dict(Vin=5,Rtop=top,Rsensor=rs,Rload=rl,bits=12))
        v=5/(1+top/rs+top/rl)
        check("loaded divider voltage",m["Vloaded"],v)
        check("ADC code",m["adcCode"],math.floor(v/5*4095+.5))

def test_filter(p):
    for typ,R,C,k in itertools.product(["lpf","hpf"],[100,10000],[1e-7,1e-6],[.01,1,100]):
        f=k/(2*math.pi*R*C)
        m=model(p,dict(filter=typ,R=R,C=C,freq=f))
        h=(1 if typ=="lpf" else 1j*k)/(1+1j*k)
        check("RC filter magnitude",m["gain"],abs(h))
        check("RC filter phase",m["phaseDeg"],math.degrees(cmath.phase(h)))
        check("RC filter dB",m["gainDb"],20*math.log10(abs(h)))

def test_particle(p):
    for typ,mass in [("electron",9.1093837e-31),("proton",1.6726219e-27)]:
        for B,v in itertools.product([.01,.5],[1e4,1e6]):
            m=model(p,dict(particle=typ,B=B,E=v*B,v0=v,angleDeg=0))
            check("cyclotron radius",m["rCyclotron"],mass*v/(Q_E*B),rel=1e-3)
            check("cyclotron period",m["Tc"],2*math.pi*mass/(Q_E*B),rel=1e-3,abs_tol=1e-16)
            check("velocity selector force",m["Fmax"],0,abs_tol=1e-24)

def test_motor(p):
    for theta,I in itertools.product([0,30,90,180,270,360],[0,2,-2]):
        m=model(p,dict(N=100,I=I,A=.002,B=.3,thetaDeg=theta))
        mu=100*I*.002
        check("motor torque",m["torque"],mu*.3*math.sin(math.radians(theta)))
        check("motor energy",m["U"],-mu*.3*math.cos(math.radians(theta)))

def test_magnetic(p):
    for src,z,I in itertools.product(["wire","loop","solenoid","toroid"],[.05,.1,.2],[1,5]):
        R=.1;N=100
        m=model(p,dict(source=src,probe=z,I=I,R=R,N=N,kappaM=1))
        if src=="wire": ref=MU*I/(2*math.pi*z)
        elif src=="loop": ref=MU*N*I*R**2/(2*(R**2+z**2)**1.5)
        elif src=="solenoid": ref=MU*N*I
        else: ref=MU*N*I/(2*math.pi*z) if .96*R/1.48<z<2*R/1.48 else 0
        check("magnetic source field",m["B"],ref,rel=1e-7)

def test_magnet(p):
    for z,v,mu in itertools.product([-.1,0,.1],[-2,0,2],[0,.1,1]):
        a=.03;N=200;R=10
        m=model(p,dict(z=z,v=v,dipole=mu,N=N,Rcoil=R,radius=a,mass=.1))
        flux=lambda x: MU*mu*a*a/(2*(a*a+x*x)**1.5)
        h=1e-7
        grad=(flux(z+h)-flux(z-h))/(2*h)
        check("magnetic dipole flux",m["flux"],flux(z),rel=1e-7)
        check("Faraday numerical derivative",m["emf"],-N*grad*v,rel=1e-6)
        check("Lenz energy balance",-m["Fbrake"]*v,m["I"]**2*R)
        truth("magnetic drag opposes motion",m["Fbrake"]*v<=1e-15)

def test_rails(p):
    for B,t,F in itertools.product([0,.2,1],[0,.1,2],[0,1,-1]):
        L=.4;R=2;mass=.1;v0=.5
        m=model(p,dict(B=B,L=L,R=R,m=mass,Fapp=F,v0=v0,t=t))
        k=(B*L)**2/R
        v=v0+F*t/mass if k==0 else F/k+(v0-F/k)*math.exp(-k*t/mass)
        check("sliding rod velocity",m["v"],v)
        check("motional emf",m["emf"],B*L*v)
        check("magnetic drag power",m["Fb"]*v,m["Pelec"])

def test_generator(p):
    for B,f,phase in itertools.product([0,.3,1],[10,50],[0,.25,.5,.75,1]):
        N=200;A=.005;R=50
        m=model(p,dict(N=N,A=A,B=B,freq=f,R=R,t=phase/f))
        e=N*A*B*2*math.pi*f
        check("generator EMF",m["emf"],e*math.sin(2*math.pi*phase),abs_tol=1e-10)
        check("generator average power",m["Pavg"],e*e/(2*R))

def test_rl(p):
    for mode,rs,u in itertools.product(["rise","decay"],[0,10,1000],[0,1,5]):
        V,R,L=24,10,.1
        m=model(p,dict(mode=mode,Rsnub=rs,tOverTau=u,V0=V,R=R,L=L))
        i=V/R*(1-math.exp(-u) if mode=="rise" else math.exp(-u))
        check("RL current",m["I"],i)
        check("RL energy",m["Ub"],.5*L*i*i)
        check("RL loop balance",m["Vl"],V-R*i if mode=="rise" else -(R+rs)*i)

def test_transformer(p):
    for n1,n2,V,eff in itertools.product([100,1000],[50,200],[0,120],[.8,1]):
        m=model(p,dict(N1=n1,N2=n2,V1=V,Rload=20,eff=eff))
        v2=V*n2/n1
        check("transformer secondary voltage",m["V2"],v2)
        check("transformer input power",m["Pin"],v2*v2/20/eff)
        check("transformer power balance",m["Pin"],m["Pout"]+m["Ploss"])

def test_spectrum(p):
    for f in [1e3,1e6,1e9,1e13,5e14,1e18,1e21]:
        m=model(p,dict(freq=f))
        check("vacuum wave speed",f*m["lambda"],C_LIGHT,rel=1e-3)
        check("photon energy",m["energyJ"],6.62607015e-34*f,rel=1e-3,abs_tol=1e-35)
        check("photon eV",m["energyEV"],6.62607015e-34*f/Q_E,rel=1e-3)
        truth("skin effect model validity",m["skinCuValid"]==(f<=1e13))

def test_lens(p):
    for typ,f,s in itertools.product(["lens","mirror"],[-.15,.1,.2],[.05,.1,.2,.4]):
        m=model(p,dict(element=typ,f=f,do_=s,ho=.03))
        if f==s:
            truth("focal singularity",m["atFocus"])
        else:
            sp=1/(1/f-1/s)
            check("image distance",m["di"],sp)
            check("image magnification",m["m"],-sp/s)
            check("image height",m["hi"],-.03*sp/s)

TESTS.update({"hanging-balls":test_balls,"point-charges-field":test_point,"rod-ring-approx":test_rod_ring,
 "gauss-flux-counter":test_flux,"gauss-er-profiles":test_profiles,"potential-map":test_potential,
 "parallel-plates-accelerator":test_accelerator,"parallel-plate-capacitor":test_plate_cap,
 "capacitor-network":test_capnetwork,"kirchhoff-two-loop":test_kirchhoff,"battery-internal-r":test_battery,
 "sensor-voltage-divider":test_divider,"rc-filter-debounce":test_filter,"charged-particle-be":test_particle,
 "dc-motor-loop":test_motor,"magnetic-sources":test_magnetic,"magnet-coil-pipe":test_magnet,
 "sliding-rod-rails":test_rails,"ac-generator":test_generator,"rl-switching":test_rl,
 "transformer":test_transformer,"em-spectrum":test_spectrum,"thin-lens-mirror":test_lens})
assert len(TESTS)==33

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
