/* ================= app ================= */
let cur=null,last=0;
function buildNav(){const nav=$('#nav');nav.innerHTML='';let g='';SIMS.forEach(s=>{if(s.grp!==g){g=s.grp;nav.appendChild(el('div',{class:'grp'},g));}const a=el('a',{href:'#'+s.id},`${md(s.title)}<small>${md(s.tr)}</small>`);nav.appendChild(a);});}
function open(id){const s=SIMS.find(x=>x.id===id)||SIMS[0];document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+s.id));
 const m=$('#main');m.innerHTML='';m.appendChild(el('h2',{},md(s.title)));m.appendChild(el('p',{class:'tr'},md(s.tr)));m.appendChild(el('div',{class:'task'},md(s.task())));
 const g=el('div',{class:'grid'});m.appendChild(g);cur=s.build(g);
 m.appendChild(el('div',{class:'foot'},md(T(R`Values in <span style="color:#006d77;font-weight:650">teal</span> are the textbook answers (Young &amp; Freedman, ${CHAP.en}). Every slider can be moved beyond them. $g=9.80\ \mathrm{m/s^2}$. This page is a single file with its maths fonts inside: save it (Ctrl/Cmd + S) and it runs without internet.`,
  R`<span style="color:#006d77;font-weight:650">Yeşil-mavi</span> değerler kitabın cevaplarıdır (Young &amp; Freedman, ${CHAP.tr}). Kaydırıcılarla bu değerlerin ötesine geçebilirsiniz. $g=9{,}80\ \mathrm{m/s^2}$. Bu sayfa matematik yazı tipleriyle birlikte tek bir dosyadır: kaydedin (Ctrl/Cmd + S), internetsiz çalışır.`))));
 window.scrollTo(0,0);}
function loop(ts){const dt=Math.min(0.05,(ts-last)/1000||0);last=ts;if(cur&&cur.step)try{cur.step(dt);}catch(e){console.error(e);}requestAnimationFrame(loop);}
window.addEventListener('hashchange',()=>open(location.hash.slice(1)));
window.addEventListener('resize',()=>document.querySelectorAll('canvas').forEach(c=>c.fit&&c.fit()));
function setLang(l){LANG=l;$('#bEN').classList.toggle('on',l==='en');$('#bTR').classList.toggle('on',l==='tr');open(location.hash.slice(1));}
$('#bEN').onclick=()=>setLang('en');$('#bTR').onclick=()=>setLang('tr');
/* load the maths fonts for the canvas before the first frames */
if(document.fonts&&document.fonts.load)['14px KaTeX_Main','italic 14px KaTeX_Math','italic 14px KaTeX_Main'].forEach(f=>document.fonts.load(f).catch(()=>{}));
buildNav();open(location.hash.slice(1));requestAnimationFrame(loop);
