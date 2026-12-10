/* ================= app ================= */
let cur=null,last=0,paused=false,errShown=false;
const GL=g=>T(g,typeof GTR!=='undefined'&&GTR[g]||g); /* group label in the current language */
function buildNav(){const nav=$('#nav');nav.innerHTML='';let g='';SIMS.forEach(s=>{if(s.grp!==g){g=s.grp;nav.appendChild(el('div',{class:'grp'},md(GL(g))));}const a=el('a',{href:'#'+s.id},`${md(s.title)}<small>${md(s.tr)}</small>`);nav.appendChild(a);});}
function open(id){const s=SIMS.find(x=>x.id===id)||SIMS[0];document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+s.id));
 const m=$('#main');m.innerHTML='';m.appendChild(el('h2',{},md(s.title)));m.appendChild(el('p',{class:'tr'},md(s.tr)));m.appendChild(el('div',{class:'task',id:'task'},md(s.task())));
 if(s.predict){const [qq,aa]=s.predict();m.appendChild(el('div',{class:'predict'},md(T('<b>Predict first:</b> ','<b>Önce tahmin edin:</b> ')+qq)+`<details><summary>${T('Show the answer','Cevabı göster')}</summary>${md(aa)}</details>`));}
 errShown=false;
 const g=el('div',{class:'grid'});m.appendChild(g);cur=s.build(g);
 g.querySelectorAll('canvas').forEach(cv=>{cv.setAttribute('role','img');cv.setAttribute('aria-label',T('Drawing for: ','Çizim: ')+s.title.replace(/\$/g,''));cv.setAttribute('aria-describedby','task');});
 m.appendChild(el('div',{class:'foot'},md(T(R`Values in <span style="color:#006d77;font-weight:650">teal</span> are the textbook answers (Young &amp; Freedman, ${CHAP.en}). Every slider can be moved beyond them. $g=9.80\ \mathrm{m/s^2}$. This page is a single file with its maths fonts inside: save it (Ctrl/Cmd + S) and it runs without internet.`,
  R`<span style="color:#006d77;font-weight:650">Yeşil-mavi</span> değerler kitabın cevaplarıdır (Young &amp; Freedman, ${CHAP.tr}). Kaydırıcılarla bu değerlerin ötesine geçebilirsiniz. $g=9{,}80\ \mathrm{m/s^2}$. Bu sayfa matematik yazı tipleriyle birlikte tek bir dosyadır: kaydedin (Ctrl/Cmd + S), internetsiz çalışır.`))));
 window.scrollTo(0,0);}
function loop(ts){const dt=paused?0:Math.min(0.05,(ts-last)/1000||0);last=ts;if(cur&&cur.step)try{cur.step(dt);}catch(e){console.error(e);cur=null; /* stop calling a step that keeps failing */
if(!errShown){errShown=true;const b=el('div',{class:'simerr'},T('This simulation hit an error. Please reload the page; if it happens again, tell your instructor which settings you used.','Bu simülasyonda bir hata oluştu. Sayfayı yenileyin; yeniden olursa hangi ayarları kullandığınızı hocanıza bildirin.'));$('#main').prepend(b);}}requestAnimationFrame(loop);}
window.addEventListener('hashchange',()=>open(location.hash.slice(1)));
window.addEventListener('resize',()=>document.querySelectorAll('canvas').forEach(c=>c.fit&&c.fit()));
function setLang(l){LANG=l;document.documentElement.lang=l;document.querySelectorAll('[data-tr]').forEach(e=>{if(!e.dataset.en)e.dataset.en=e.innerHTML;e.innerHTML=l==='tr'?e.dataset.tr:e.dataset.en;});buildNav();pb();$('#bEN').classList.toggle('on',l==='en');$('#bTR').classList.toggle('on',l==='tr');
 const st=cur&&cur.save?cur.save():null; /* the experiment's own state (time, phase, exact positions, sandbag ...) */
 const keep={r:[...document.querySelectorAll('main input[type=range]')].map(x=>x.value),s:[...document.querySelectorAll('main select')].map(x=>x.value),b:[...document.querySelectorAll('main .btns.radio')].map(g=>[...g.children].findIndex(x=>x.classList.contains('on')))};
 open(location.hash.slice(1));
 /* put the sliders, menus and choices back; a running animation restarts from these settings */
 document.querySelectorAll('main select').forEach((x,i)=>{if(keep.s[i]!==undefined&&x.value!==keep.s[i]){x.value=keep.s[i];x.dispatchEvent(new Event('change'));}});
 document.querySelectorAll('main .btns.radio').forEach((g,i)=>{const k=keep.b[i];if(k>0&&g.children[k])g.children[k].click();});
 document.querySelectorAll('main input[type=range]').forEach((x,i)=>{if(keep.r[i]!==undefined&&x.value!==keep.r[i]){x.value=keep.r[i];x.dispatchEvent(new Event('input'));}});
 if(st&&cur&&cur.load)cur.load(st);}
/* one pause button for every simulation on the page: time stops, sliders and readouts still work */
const bP=el('button',{id:'bPause'});const pb=()=>{bP.innerHTML=paused?T('▶ Play','▶ Oynat'):T('⏸ Pause','⏸ Duraklat');bP.classList.toggle('on',paused);};bP.onclick=()=>{paused=!paused;pb();};pb();$('.lang').prepend(bP);
$('#bEN').onclick=()=>setLang('en');$('#bTR').onclick=()=>setLang('tr');
/* load the maths fonts for the canvas before the first frames */
if(document.fonts&&document.fonts.load)['14px KaTeX_Main','italic 14px KaTeX_Math','italic 14px KaTeX_Main'].forEach(f=>document.fonts.load(f).catch(()=>{}));
buildNav();open(location.hash.slice(1));requestAnimationFrame(loop);
