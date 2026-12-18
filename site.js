const menu = document.querySelector('.menu');
function toggle(open) {
 menu.setAttribute('aria-expanded',open);
 menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')==='false');
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}
});
document.querySelector('form')?.addEventListener('submit',async e=>{
 e.preventDefault();
 const output=document.querySelector('output'), message=document.querySelector('textarea');
 try {
 await navigator.clipboard.writeText(document.querySelector('select').value+'\n\n'+message.value);
 output.textContent='Inquiry copied. No message was sent.';
 } catch { message.select();output.textContent='Select Copy from your device’s menu to copy the message.' }
});

const stage=document.querySelector('.stage');
document.body.insertAdjacentHTML('afterbegin',`<aside class="picker" aria-label="Site design preview">
<div role="group" aria-label="Switch site layout">
<span>Switch layout</span>
<button data-option="dna"><i></i>DNA light</button>
<button data-option="dark"><i></i>DNA dark</button>
<button data-option="dark-light-nav"><i></i>DNA dark <small>Light nav</small></button>
<button data-option="tree"><i></i>Tree light</button>
<button data-option="tree-dark"><i></i>Tree dark</button>
<button data-option="tree-dark-light-nav"><i></i>Tree dark <small>Light nav</small></button>
</div>
</aside>`);
const picker=document.querySelector('.picker');
const options=picker.querySelectorAll('button');
const key='pm4mh-layout';
function chosenLayout(){
 let choice=new URL(location.href).searchParams.get('hero');
 try { choice ||= localStorage.getItem(key); } catch {}
 return Array.from(options).some(b=>b.dataset.option===choice)?choice:'dna';
}
function updateChoice(layout){
 try { localStorage.setItem(key,layout); } catch {}
 options.forEach(b=>b.setAttribute('aria-pressed',b.dataset.option===layout));
 document.querySelectorAll('a[href]').forEach(a=>{
   const href=a.getAttribute('href');
   if(!/^(index|about|philanthropy|contact)\.html([?#]|$)/.test(href))return;
   const url=new URL(href,location.href);
   url.searchParams.set('hero',layout);
   a.setAttribute('href',href.split(/[?#]/)[0]+url.search+url.hash);
 });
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
 const founder=document.querySelector('.founder');
 if(founder){
   const career=document.getElementById('career');
   if(dark) founder.nextElementSibling.prepend(career);
   else founder.querySelector('.split > div').append(career);
 }
 if(!stage)return;
 stage.dataset.layout=document.body.dataset.preview;
 const photo=stage.querySelector('img');
 photo.src=treeDark?'09-luminous-growth.png':layout==='tree'?'08-rooted-in-science.png':'05-genetic-blueprint.png';
 photo.alt=treeDark?'Luminous tree with molecular branches and glowing roots':layout==='tree'?'A tree with molecular branches and fine branching roots':'DNA double helix with molecular bonds';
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
 const resize=new ResizeObserver(positionScene);
 resize.observe(stage);
 resize.observe(stage.querySelector('.hero-art'));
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
