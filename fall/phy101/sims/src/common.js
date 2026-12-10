/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const R=String.raw;
let LANG='en';
const T=(en,tr)=>LANG==='tr'&&tr?tr:en;

/* ---- typeset maths with the embedded KaTeX ---- */
const KC=new Map();
function K(tex){let h=KC.get(tex);if(h===undefined){try{h=katex.renderToString(tex,{throwOnError:false,strict:'ignore',output:'htmlAndMathml'}) /* MathML for screen readers */;}catch(e){h=tex;}if(KC.size>5000)KC.clear();KC.set(tex,h);}return h;}
/* text with $…$ pieces → HTML */
const md=s=>String(s).replace(/\$([^$]+)\$/g,(m,t)=>K(t)).replace(/\{,\}/g,','); /* a number left outside $…$ keeps a plain comma */
/* Turkish numbers: decimal comma, thousands point (TeX needs {,} for a comma without a space) */
const TRN=s=>LANG==='tr'?String(s).replace(/\{,\}/g,'\u0001').replace(/\./g,'{,}').replace(/\u0001/g,'.'):s;
/* a number as TeX */
const fx=(x,d=3)=>{if(!isFinite(x))return R`\text{—}`;const a=Math.abs(x);
  if(a!==0&&(a>=1e5||a<1e-3)){const [m,e]=x.toExponential(2).split('e');return `${TRN(m)}\\times 10^{${+e}}`;}
  return TRN((+x.toPrecision(d)).toLocaleString('en-US',{maximumFractionDigits:6}).replace(/,/g,'{,}'));};
/* a unit as TeX (upright, thin space before) */
const U=u=>{if(!u)return '';if(u==='°')return R`^\circ`;if(u==='%')return R`\,\%`;if(u==='×')return R`\times`;
  return R`\,\mathrm{`+u.replace(/·/g,R`{\cdot}`).replace(/²/g,'^2').replace(/³/g,'^3')+'}';};
/* a quantity: number + unit, already wrapped in $…$ */
const q=(x,u,d)=>'$'+fx(x,d)+U(u)+'$';
/* book answers: TeX items joined by dots */
const B=(...items)=>items.map(t=>'$'+t+'$').join(' · ');

function el(tag,attrs={},html=''){const e=document.createElement(tag);for(const k in attrs)e.setAttribute(k,attrs[k]);e.innerHTML=html;return e;}
const LW=640; /* every drawing uses a fixed 640-unit-wide coordinate system, scaled to the real canvas width */
function makeCanvas(parent,h=360){
  const c=el('canvas');parent.appendChild(c);const ctx=c.getContext('2d');
  const fit=()=>{const w=Math.max(200,c.clientWidth||parent.clientWidth||LW);const s=w/LW;const dpr=window.devicePixelRatio||1;
    c.width=Math.round(w*dpr);c.height=Math.round(h*s*dpr);c.style.height=(h*s)+'px';ctx.setTransform(dpr*s,0,0,dpr*s,0,0);c.W=LW;c.H=h;c._w=w;};
  fit();c.fit=fit;
  if(window.ResizeObserver){new ResizeObserver(()=>{if(Math.abs((c.clientWidth||0)-c._w)>0.5)fit();}).observe(c);}
  return [c,ctx];
}
/* label: text with $…$; unit: shown after the value */
let SLID=0;
function slider(parent,label,min,max,step,val,unit,cb,dec){
  const d=el('div',{class:'ctrl'});
  const id='s'+(++SLID);const l=el('label',{for:id},md(label));const r=el('input',{type:'range',min,max,step,value:val,id});const o=el('output');
  const show=()=>{const v=+r.value;o.innerHTML=K((dec!==undefined?TRN(v.toFixed(dec).replace(/^(-?\d+)/,m=>m.replace(/\B(?=(\d{3})+$)/g,'{,}'))):fx(v,4))+U(unit));};
  r.addEventListener('input',()=>{show();cb&&cb(+r.value);});show();
  d.append(l,r,o);parent.appendChild(d);
  return {get v(){return +r.value},set v(x){r.value=x;show();},get t(){const v=+r.value,dd=dec!==undefined?dec:((String(step).split('.')[1]||'').length);return dd>=0?TRN(v.toFixed(dd).replace(/^(-?\d+)/,m=>m.replace(/\B(?=(\d{3})+$)/g,'{,}'))):fx(v,4);},el:r};
}
function buttons(parent,list){const b=el('div',{class:'btns'});list.forEach(([t,f,on])=>{const x=el('button',{},md(t));if(on)x.classList.add('on');x.onclick=()=>f(x,b);b.appendChild(x);});parent.appendChild(b);return b;}
function radio(parent,list,cb){const b=el('div',{class:'btns radio'});list.forEach(([t,v],i)=>{const x=el('button',{'aria-pressed':i===0?'true':'false'},md(t));if(i===0)x.classList.add('on');x.onclick=()=>{b.querySelectorAll('button').forEach(y=>{y.classList.remove('on');y.setAttribute('aria-pressed','false');});x.classList.add('on');x.setAttribute('aria-pressed','true');cb(v);};b.appendChild(x);});parent.appendChild(b);return b;}
/* readout rows: [label, value, 'book'?]; both cells may hold $…$ */
function readout(parent){const t=el('table',{class:'ro'});parent.appendChild(t);let prev='';
  return rows=>{const h=rows.map(r=>r[2]==='with'?`<tr class="with"><td colspan="2">${md(r[0])}</td></tr>`:`<tr class="${r[2]||''}"><td>${md(r[0])}</td><td>${md(r[1])}</td></tr>`).join('');if(h!==prev){t.innerHTML=h;prev=h;}};}
/* a grey readout row that says which number belongs to which symbol: W(qv('k',200,'N/m'), qv('m',0.5,'kg')) */
const qv=(sym,x,u,d)=>sym+'='+fx(x,d)+U(u);
/* the same, read from a slider so the number matches what the slider shows */
const qs=(sym,sl,u)=>sym+'='+sl.t+U(u);
const W=(...items)=>[T('with ','burada ')+items.map(t=>'$'+t+'$').join(', '),'','with'];
const WITH=W; /* same, for pages whose drawings use a local W for the canvas width */
/* a dropdown: list of [label, value] */
function select(parent,label,list,cb,val){const d=el('div',{class:'ctrl'});const id='s'+(++SLID);const l=el('label',{for:id},md(label));const s=el('select',{id});
  list.forEach(([t,v])=>{const o=el('option',{value:v},t);s.appendChild(o);});if(val!==undefined)s.value=val;s.addEventListener('change',()=>cb&&cb(s.value));
  d.append(l,s,el('span'));parent.appendChild(d);return {get v(){return s.value},set v(x){s.value=x;cb&&cb(x);},el:s};}

/* ---- maths on the canvas: a small TeX layout engine using KaTeX's own fonts ----
   supports letters (italic), digits, operators, \greek, \cdot \times \approx …,
   _ and ^ (with {} groups), \frac / \tfrac, \mathrm / \text, \, \; spacing      */
const GK={alpha:'α',beta:'β',gamma:'γ',delta:'δ',epsilon:'ϵ',zeta:'ζ',eta:'η',theta:'θ',kappa:'κ',lambda:'λ',mu:'μ',nu:'ν',xi:'ξ',pi:'π',rho:'ρ',sigma:'σ',tau:'τ',phi:'φ',chi:'χ',psi:'ψ',omega:'ω',Gamma:'Γ',Delta:'Δ',Theta:'Θ',Lambda:'Λ',Pi:'Π',Sigma:'Σ',Phi:'Φ',Psi:'Ψ',Omega:'Ω'};
const SYM={parallel:'∥',cdot:'·',times:'×',approx:'≈',to:'→',perp:'⊥',infty:'∞',ll:'≪',gg:'≫',ne:'≠',neq:'≠',le:'≤',ge:'≥',pm:'±',circ:'°',propto:'∝'};
const RELS='=≈→≪≫≠≤≥∝<>',BINS='+−×·±';
function mparse(s){let i=0;
  const cmd=()=>{i++;let nm='';while(i<s.length&&/[a-zA-Z]/.test(s[i]))nm+=s[i++];if(!nm)nm=s[i++];return nm;};
  const braced=()=>{while(s[i]===' ')i++;if(s[i]!=='{')return s[i++]||'';i++;let dep=1,o='';while(i<s.length){const c=s[i++];if(c==='{')dep++;else if(c==='}'&&--dep===0)break;o+=c;}return o;};
  function one(out){const ch=s[i];
    if(ch==='{'){i++;out.push({t:'g',c:seq('}')});return;}
    if(ch==='\\'){const nm=cmd();
      if(nm===',')return out.push({t:'sp',w:.17});if(nm===';'||nm===' '||nm===':')return out.push({t:'sp',w:.28});if(nm==='!')return out.push({t:'sp',w:-.12});if(nm==='quad')return out.push({t:'sp',w:1});
      if(nm==='vec'||nm==='overrightarrow'){const c=atom();return out.push({t:'vec',c});}
      if(nm==='frac'||nm==='tfrac'||nm==='dfrac'){const n=atom(),d=atom();return out.push({t:'fr',n,d});}
      if(nm==='text')return out.push({t:'s',v:braced(),f:'r'});
      if(nm==='mathrm'){const c=mparse(braced());upright(c);return out.push({t:'g',c});}
      if(nm==='left'||nm==='right'){const c=s[i++];return out.push({t:'s',v:c==='.'?'':c,f:'r'});}
      if(GK[nm])return out.push({t:'s',v:GK[nm],f:/^[a-z]/.test(nm)?'i':'r'});
      if(SYM[nm])return out.push({t:'op',v:SYM[nm]});
      return out.push({t:'s',v:nm,f:'r'});}
    i++;
    if(ch===' ')return;
    if(/[a-zA-Z]/.test(ch))return out.push({t:'s',v:ch,f:'i'});
    if(ch==="'")return out.push({t:'s',v:'′',f:'r'});
    if(RELS.includes(ch)||BINS.includes(ch)||ch==='-')return out.push({t:'op',v:ch==='-'?'−':ch});
    out.push({t:'s',v:ch,f:'r'});}
  function atom(){while(s[i]===' ')i++;const o=[];if(i<s.length)one(o);return o;}
  function seq(end){const out=[];while(i<s.length){if(s[i]===end){i++;break;}
      if(s[i]==='_'||s[i]==='^'){const k=s[i++]==='_'?'sub':'sup';const arg=atom();let b=out[out.length-1];if(!b||b.t!=='ss'||b[k]){b={t:'ss',b:b?out.pop():{t:'s',v:'',f:'r'}};out.push(b);}b[k]=arg;continue;}
      one(out);}
    return out;}
  return seq(null);}
function upright(ns){ns.forEach(n=>{if(n.t==='s'&&n.f==='i')n.f='r';if(n.c)upright(n.c);if(n.b)upright([n.b]);if(n.sub)upright(n.sub);if(n.sup)upright(n.sup);if(n.n)upright(n.n);if(n.d)upright(n.d);});}
const FONT={i:s=>`italic ${s}px KaTeX_Math, "Times New Roman", serif`,r:s=>`${s}px KaTeX_Main, "Times New Roman", serif`};
function mlay(ctx,nodes,sz,script){const items=[];let x=0;
  nodes.forEach((n,k)=>{
    if(n.t==='sp'){x+=n.w*sz;return;}
    if(n.t==='s'||n.t==='op'){let pre=0,post=0;const prev=nodes[k-1];
      if(n.t==='op'&&!script){const unary=!prev||prev.t==='op'||(prev.t==='s'&&'(['.includes(prev.v));
        if(!unary){const w=RELS.includes(n.v)?.28:.22;pre=post=w*sz;}}
      ctx.font=FONT[n.f||'r'](sz);const w=ctx.measureText(n.v).width;
      items.push({x:x+pre,dy:0,str:n.v,font:ctx.font});x+=pre+w+post+(n.f==='i'?.03*sz:0);return;}
    let box;
    if(n.t==='g')box=mlay(ctx,n.c,sz,script);
    else if(n.t==='vec'){const b=mlay(ctx,n.c,sz,script);ctx.font=FONT.r(sz*0.62);const aw=ctx.measureText('→').width;box={items:[...b.items,{x:Math.max(0,(b.w-aw)/2+0.06*sz),dy:-0.66*sz,str:'→',font:ctx.font}],w:Math.max(b.w,aw)};}
    else if(n.t==='ss'){const b=mlay(ctx,[n.b],sz,script);const ss=sz*.7;const sb=n.sub?mlay(ctx,n.sub,ss,true):null,sp=n.sup?mlay(ctx,n.sup,ss,true):null;
      const it=[...b.items];const bw=b.w;let w=0;
      if(sb){sb.items.forEach(o=>it.push({...o,x:o.x+bw,dy:o.dy+.24*sz}));w=Math.max(w,sb.w);}
      if(sp){sp.items.forEach(o=>it.push({...o,x:o.x+bw+(sb?0:.02*sz),dy:o.dy-.42*sz}));w=Math.max(w,sp.w);}
      box={items:it,w:bw+w+.04*sz};}
    else if(n.t==='fr'){const fs=sz*.74;const a=mlay(ctx,n.n,fs,true),b=mlay(ctx,n.d,fs,true);const W=Math.max(a.w,b.w)+.24*sz;const it=[];
      a.items.forEach(o=>it.push({...o,x:o.x+(W-a.w)/2,dy:o.dy-.42*sz}));b.items.forEach(o=>it.push({...o,x:o.x+(W-b.w)/2,dy:o.dy+.52*sz}));
      it.push({x:.06*sz,dy:-.27*sz,rule:W-.12*sz,th:Math.max(.8,sz*.055)});box={items:it,w:W+.08*sz};x+=.04*sz;}
    box.items.forEach(o=>items.push({...o,x:o.x+x}));x+=box.w;});
  return {items,w:x};}
const PLAIN=s=>`${s}px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif`;
/* text on the canvas; pieces inside $…$ are typeset as maths */
function text(ctx,s,x,y,col='#17324a',size=13,align='left',base='middle',font){
  s=String(s);ctx.save();ctx.fillStyle=col;ctx.strokeStyle=col;ctx.textBaseline='alphabetic';ctx.textAlign='left';
  const parts=s.split('$');const items=[];let w=0;const msz=size*1.12;
  parts.forEach((p,k)=>{if(!p)return;
    if(k%2){const b=mlay(ctx,mparse(p.replace(/\^\{?\\circ\}?/g,'°')),msz,false);b.items.forEach(o=>items.push({...o,x:o.x+w}));w+=b.w;}
    else{p=p.replace(/\{,\}/g,',');ctx.font=font?`${size}px ${font}`:PLAIN(size);items.push({x:w,dy:0,str:p,font:ctx.font});w+=ctx.measureText(p).width;}});
  const x0=align==='center'?x-w/2:align==='right'?x-w:x;
  const yb=base==='middle'?y+.34*size:base==='top'?y+.86*size:y;
  items.forEach(o=>{if(o.rule){ctx.fillRect(x0+o.x,yb+o.dy-o.th/2,o.rule,o.th);}else{ctx.font=o.font;ctx.fillText(o.str,x0+o.x,yb+o.dy);}});
  ctx.restore();}
/* tick values at steps of 1, 2, 2.5 or 5 × 10^k */
function nice(a,b,n){const raw=(b-a)/n,p=Math.pow(10,Math.floor(Math.log10(raw)));const st=[1,2,2.5,5,10].map(m=>m*p).find(x=>x>=raw*0.999);const out=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9*st;v+=st)out.push(Math.abs(v)<st*1e-6?0:+v.toPrecision(10));return out;}
const NUM=v=>{const s=(+v.toPrecision(3))+'';return (LANG==='tr'?s.replace('.',','):s).replace('-','−');};
function arrow(ctx,x0,y0,x1,y1,col,w=2.5,head=10){const a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<1)return;ctx.save();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1-Math.cos(a)*head*.8,y1-Math.sin(a)*head*.8);ctx.stroke();ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-head*Math.cos(a-.4),y1-head*Math.sin(a-.4));ctx.lineTo(x1-head*Math.cos(a+.4),y1-head*Math.sin(a+.4));ctx.closePath();ctx.fill();ctx.restore();}
/* a coil spring from (x0,y0) to (x1,y1) */
function spring(ctx,x0,y0,x1,y1,col='#4a5a68',coils=10,amp=9,lw=2){const L=Math.hypot(x1-x0,y1-y0);if(L<1)return;const ux=(x1-x0)/L,uy=(y1-y0)/L,nx=-uy,ny=ux;const lead=Math.min(10,L*0.12);
  ctx.save();ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+ux*lead,y0+uy*lead);const n=coils*2;
  for(let i=1;i<n;i++){const t=lead+(L-2*lead)*i/n,s=(i%2?1:-1)*amp;ctx.lineTo(x0+ux*t+nx*s,y0+uy*t+ny*s);}ctx.lineTo(x1-ux*lead,y1-uy*lead);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore();}
/* a curved arrow on a circle of radius r from angle a0 to a1 (canvas angles, radians) */
function arcArrow(ctx,cx,cy,r,a0,a1,col,w=2.5){if(Math.abs(a1-a0)<0.05)return;ctx.save();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(cx,cy,r,a0,a1,a1<a0);ctx.stroke();
  const d=a1>a0?1:-1,tx=-Math.sin(a1)*d,ty=Math.cos(a1)*d,x=cx+r*Math.cos(a1),y=cy+r*Math.sin(a1),h=9;
  ctx.beginPath();ctx.moveTo(x+tx*h*0.6,y+ty*h*0.6);ctx.lineTo(x-tx*h*0.5+Math.cos(a1)*h*0.55,y-ty*h*0.5+Math.sin(a1)*h*0.55);ctx.lineTo(x-tx*h*0.5-Math.cos(a1)*h*0.55,y-ty*h*0.5-Math.sin(a1)*h*0.55);ctx.closePath();ctx.fill();ctx.restore();}
/* a hatched fixed support (wall or ceiling) */
function hatch(ctx,x,y,w,h,col='#9fb3bf'){ctx.save();ctx.fillStyle='#eef3f5';ctx.fillRect(x,y,w,h);ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.strokeStyle=col;ctx.lineWidth=1;ctx.beginPath();for(let k=-h;k<w+h;k+=8){ctx.moveTo(x+k,y+h);ctx.lineTo(x+k+h,y);}ctx.stroke();ctx.restore();ctx.save();ctx.strokeStyle=col;ctx.strokeRect(x,y,w,h);ctx.restore();}
function circle(ctx,x,y,r,fill,stroke,lw=1.5){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
function line(ctx,x0,y0,x1,y1,col,w=1.5,dash){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore();}
/* small plot: region {x,y,w,h}, ranges, axis labels (may hold $…$) */
const TICKF='KaTeX_Main, "Times New Roman", serif';
function plot(ctx,Rg,xr,yr,opt={}){
  const X=x=>Rg.x+(x-xr[0])/(xr[1]-xr[0])*Rg.w, Y=y=>Rg.y+Rg.h-(y-yr[0])/(yr[1]-yr[0])*Rg.h;
  ctx.save();ctx.strokeStyle='#9fb3bf';ctx.lineWidth=1;ctx.strokeRect(Rg.x,Rg.y,Rg.w,Rg.h);
  if(yr[0]<0&&yr[1]>0)line(ctx,Rg.x,Y(0),Rg.x+Rg.w,Y(0),'#c3d0d7',1);
  if(opt.ticks!==false){nice(xr[0],xr[1],opt.nx||5).forEach(xv=>{if(opt.xl&&X(xv)>Rg.x+Rg.w-40)return;text(ctx,NUM(xv),X(xv),Rg.y+Rg.h+5,'#4a5a68',11,'center','top',TICKF);});
   nice(yr[0],yr[1],opt.ny||4).forEach(yv=>text(ctx,NUM(yv),Rg.x-5,Y(yv),'#4a5a68',11,'right','middle',TICKF));}
  /* the x label sits at the right end of the tick row; the y label sits just above the box */
  if(opt.xl){text(ctx,opt.xl,Rg.x+Rg.w+4,Rg.y+Rg.h+5,'#4a5a68',12,'right','top');}
  if(opt.yl){text(ctx,opt.yl,Rg.x,Rg.y-11,'#4a5a68',12,'left');}
  ctx.restore();
  const clip=()=>{ctx.beginPath();ctx.rect(Rg.x,Rg.y,Rg.w,Rg.h);ctx.clip();};
  return {X,Y,curve(f,col,w=2,a=xr[0],b=xr[1],n=200){ctx.save();clip();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;const y=f(x);i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y));}ctx.stroke();ctx.restore();},
    fill(f,col,a,b,n=120){ctx.save();clip();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(X(a),Y(0));for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;ctx.lineTo(X(x),Y(f(x)));}ctx.lineTo(X(b),Y(0));ctx.closePath();ctx.fill();ctx.restore();},
    dot(x,y,col,r=4){circle(ctx,X(x),Y(y),r,col);}};
}
function bar(ctx,x,y,w,h,frac,col,label,val){ctx.fillStyle='#eef3f5';ctx.fillRect(x,y,w,h);ctx.fillStyle=col;const f=Math.max(0,Math.min(1,frac));ctx.fillRect(x,y+h*(1-f),w,h*f);ctx.strokeStyle='#9fb3bf';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);if(label)text(ctx,label,x+w/2,y+h+16,'#17324a',12.5,'center');if(val)text(ctx,val,x+w/2,y+h*(1-f)-9,col,11.5,'center');}
const Q=(x,u,d)=>q(x,u,d); /* canvas quantities use the same TeX */

/* two cards side by side: the drawing with its controls, and the readout */
function cards(box,h){const L=el('div',{class:'card'}),Rt=el('div',{class:'card'});box.append(L,Rt);const [c,ctx]=makeCanvas(L,h);return {L,Rt,c,ctx};}
const DEG=Math.PI/180, G=9.80;
/* ================= simulation registry ================= */
const SIMS=[];
function sim(o){SIMS.push(o);}
