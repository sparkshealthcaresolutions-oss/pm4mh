const menu = document.querySelector('.menu');
function toggle(open) {
 menu.setAttribute('aria-expanded',open);
 menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')==='false');
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}
});
document.querySelector('footer time').textContent=new Date().getFullYear();
const stage=document.querySelector('.stage');
document.body.insertAdjacentHTML('afterbegin',`<aside hidden class="picker" aria-label="Site design preview">
<div role="group" aria-label="Switch site layout">
<span>Switch layout</span>
<button data-option="dna"><i></i>DNA light</button>
<button data-option="dark-light-nav"><i></i>DNA dark</button>
<button data-option="tree"><i></i>Tree light</button>
<button data-option="tree-dark-light-nav"><i></i>Tree dark</button>
</div>
</aside>`);
const picker=document.querySelector('.picker');
const options=picker.querySelectorAll('button');
const key='pm4mh-layout';
const oakImages={sage:'oak-sage.png',original:'09-luminous-growth.png'};
let oak=new URL(location.href).searchParams.get('oak');
try { oak ||= localStorage.getItem('pm4mh-oak'); } catch {}
if(!Object.hasOwn(oakImages,oak)) oak='sage';
if(stage){
 picker.insertAdjacentHTML('beforeend',`<section class="oak-picker" role="group" aria-label="Split oak artwork">
 <strong>Split oak</strong>
 <button data-oak="sage">Soft sage</button>
 <button data-oak="original">Original</button>
 </section>`);
 picker.querySelectorAll('[data-oak]').forEach(button=>button.onclick=()=>{
   oak=button.dataset.oak;
   try { localStorage.setItem('pm4mh-oak',oak); } catch {}
   const url=new URL(location.href);
   url.searchParams.set('oak',oak);
   history.replaceState(null,'',url);
   renderLayout('tree-dark-light-nav');
 });
}
// The public site uses DNA dark regardless of older preview links or preferences.
function chosenLayout(){
 return 'dark-light-nav';
}
function updateChoice(layout){
 try { localStorage.setItem(key,layout); } catch {}
 options.forEach(b=>b.setAttribute('aria-pressed',b.dataset.option===layout));
 document.querySelectorAll('a[href]').forEach(a=>{
   const href=a.getAttribute('href');
   if(!/^(index|about|philanthropy|privacy)\.html([?#]|$)/.test(href))return;
   const url=new URL(href,location.href);
   url.searchParams.set('hero',layout);
   a.setAttribute('href',href.split(/[?#]/)[0]+url.search+url.hash);
 });
}
function sizeHero(){
 const topBars=picker.getBoundingClientRect().height+document.querySelector('header').getBoundingClientRect().height;
 stage.style.setProperty('--top-bars',topBars+'px');
}
function positionScene(){
 const art=stage.querySelector('.hero-art');
 const bounds=stage.getBoundingClientRect();
 art.style.setProperty('--scene-height',bounds.height+'px');
 art.style.setProperty('--scene-top',bounds.top-art.getBoundingClientRect().top+'px');
}
function renderLayout(layout){
 updateChoice(layout);
 const lightNav=layout.endsWith('-light-nav');
 layout=layout.replace(/-light-nav$/, '');
 document.body.dataset.nav=lightNav?'light':'dark';
 const treeDark=layout==='tree-dark';
 document.body.dataset.preview=treeDark?'dark':layout;
 document.body.dataset.variant=layout;
 document.querySelector('header img').src=!lightNav?'pm4mh-logo-horizontal-reversed.svg':'pm4mh-logo-horizontal.svg';
 const spotlight=document.querySelector('.spotlight');
 const dark=document.body.dataset.preview==='dark';
 if(spotlight) spotlight.dataset.layout=dark?'dark':'light';
 if(!stage)return;
 stage.dataset.layout=document.body.dataset.preview;
 sizeHero();
 if(stage.querySelector('.molecular-scene'))return;
 const photo=stage.querySelector('img');
 const splitOak=treeDark && lightNav;
 stage.dataset.oak=splitOak?oak:'original';
 picker.querySelectorAll('[data-oak]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.oak===oak));
 photo.src=treeDark?oakImages[stage.dataset.oak]:layout==='tree'?'08-rooted-in-science.png':'dna-omics.png';
 // Two aligned, softly masked halves share the same image file.
 stage.querySelectorAll('.oak-right,.oak-roots').forEach(layer=>layer.remove());
 if(splitOak && oak!=='original'){
   const right=photo.cloneNode();
   right.className='oak-right';
   right.alt='';
   const roots=right.cloneNode();
   roots.className='oak-roots';
   photo.after(right,roots);
 }
 photo.alt=splitOak?'Two interwoven branches of one oak represent physical and mental health':treeDark?'Luminous tree with molecular branches and glowing roots':layout==='tree'?'A tree with molecular branches and fine branching roots':'A continuous DNA double helix with RNA, a folded protein and two small molecules';
 positionScene();
}
options.forEach(button=>button.onclick=()=>{
 const layout=button.dataset.option;
 toggle(false);
 renderLayout(layout);
 const url=new URL(location.href);
 url.searchParams.set('hero',layout);
 try{history.replaceState(null,'',url)}catch{}
});
renderLayout(chosenLayout());
if(stage){
 const bars=new ResizeObserver(sizeHero);
 bars.observe(picker);
 bars.observe(document.querySelector('header'));
 const art=stage.querySelector('.hero-art');
 if(art){
   const resize=new ResizeObserver(positionScene);
   resize.observe(stage);
   resize.observe(art);
 }
}
window.addEventListener('pageshow',e=>{if(e.persisted)renderLayout(chosenLayout())});

// Read the first baseline directly so the angle follows the rendered font.
const alignAccents = new ResizeObserver(entries => {
 for(const {target} of entries){
   const box=target.getBoundingClientRect();
   const baseline=target.querySelector('.baseline-marker').getBoundingClientRect().top-box.top;
   target.style.setProperty('--accent-top','calc('+baseline+'px - 1cap)');
   target.classList.toggle('accent-wrap',box.height>1.5*parseFloat(getComputedStyle(target).lineHeight));
 }
});
document.querySelectorAll('.hero p,h2,.lead,.split h1+strong').forEach(target=>{
 const marker=document.createElement('span');
 marker.className='baseline-marker';
 marker.setAttribute('aria-hidden','true');
 target.prepend(marker);
 alignAccents.observe(target);
});

// Let the browser handle mailto first. Offer alternatives if the visitor stays here.
const emailHelp=document.createElement('aside');
emailHelp.hidden=true;
emailHelp.className='email-help';
emailHelp.setAttribute('aria-label','Email options');
emailHelp.innerHTML=`<button type="button" aria-label="Close email options">×</button>
  <div role="status">Email app didn’t open?</div>
  <span></span><a target="_blank" rel="noopener noreferrer">Open in Gmail ↗</a>`;
document.body.append(emailHelp);
let helpTimer;
function hideEmailHelp(){
 clearTimeout(helpTimer);
 emailHelp.hidden=true;
}
emailHelp.querySelector('button').onclick=hideEmailHelp;
document.addEventListener('keydown',event=>{
 if(event.key==='Escape')hideEmailHelp();
});
window.addEventListener('blur',hideEmailHelp);
document.addEventListener('visibilitychange',hideEmailHelp);
document.querySelectorAll('a[href^="mailto:"]').forEach(link=>{
 link.addEventListener('click',()=>{
   hideEmailHelp();
   if(menu.getAttribute('aria-expanded')==='true')toggle(false);
   const mail=new URL(link.href);
   const gmail=new URL('https://mail.google.com/mail/');
   gmail.search=new URLSearchParams({view:'cm',fs:'1',to:mail.pathname,su:mail.searchParams.get('subject')});
   emailHelp.querySelector('span').textContent=mail.pathname;
   emailHelp.querySelector('a').href=gmail.href;
   helpTimer=setTimeout(()=>{if(!document.hidden)emailHelp.hidden=false},1200);
 });
});

const scanControl=document.querySelector('.scan-control');
if(scanControl){
 scanControl.hidden=false;
 scanControl.addEventListener('click',()=>{
  const paused=stage.classList.toggle('scan-paused');
  scanControl.title=paused?'Resume lens movement':'Pause lens movement';
  scanControl.setAttribute('aria-label',scanControl.title);
 });
}
