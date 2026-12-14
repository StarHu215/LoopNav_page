const modal=document.querySelector('dialog'),photo=modal.querySelector('img');
document.querySelectorAll('.zoom').forEach(btn=>btn.onclick=()=>{
 photo.src=btn.firstChild.src;photo.alt=btn.firstChild.alt;photo.className='';
 modal.showModal();modal.scrollTo(0,0);
});
modal.onclick=e=>e.target===photo?photo.classList.toggle('large'):modal.close();
const links=[...document.querySelectorAll('.links a')];
function position(){
 document.querySelector('.progress').style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')';
 const current=window.innerHeight+scrollY>=document.documentElement.scrollHeight-3?links.at(-1):links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<150).pop();
 links.forEach(a=>a.classList.toggle('active',a===current));
}
function measure(){document.querySelectorAll('.scroll').forEach(el=>el.classList.toggle('wide',el.scrollWidth>el.clientWidth))}
window.addEventListener('resize',measure);window.addEventListener('scroll',position);measure();position();
const menuButton=document.querySelector('#menu');
menuButton.onclick=()=>menuButton.setAttribute('aria-expanded',menuButton.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(e.target!==menuButton)menuButton.setAttribute('aria-expanded','false')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuButton.setAttribute('aria-expanded','false')});

function play(player){player.play().catch(()=>{player.controls=true})}
document.querySelectorAll('video').forEach(video=>{
 video.addEventListener('play',()=>{
  document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause()});
 });
});
function selectClip(selector,attr,player,description){
 const options=document.querySelectorAll(selector);
 options.forEach(button=>button.onclick=()=>{
  const name=button.dataset[attr];
  if(button.getAttribute('aria-pressed')!=='true'){
   options.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   player.pause();player.poster='media/'+name+'.jpg';player.src='media/'+name+'.mp4';
   player.setAttribute('aria-label',button.innerText);
   description.textContent=button.dataset.note;
  }
  play(player);
 });
}
selectClip('[data-view]','view',document.querySelector('.views video'),document.querySelector('#viewnote'));


function buildChart(id,render){
 const article=document.getElementById(id),panel=article.querySelector('.chart');
 const data=JSON.parse(panel.dataset.rows);
 panel.hidden=false;
 render(panel,data);
}
buildChart('accuracy',(panel,[head,...rows])=>{
 panel.innerHTML='<div class="legend"></div><svg role="img" aria-label="Spatial accuracy by subtask, from 60 to 100 percent"></svg>';
 panel.firstChild.innerHTML=rows.map((row,i)=>'<span class="series'+i+'">'+row[0]+' · '+row.at(-1)+'% avg.</span>').reverse().join('');
 const svg=panel.lastChild;
 function draw(){
  const width=Math.max(260,panel.clientWidth-2*parseFloat(getComputedStyle(panel).paddingLeft)),height=width<500?245:280;
  const x=i=>51+(width-76)*i/6,y=v=>25+(100-v)*(height-70)/40;
  svg.setAttribute('viewBox','0 0 '+width+' '+height);
  let out='';
  for(let n=60;n<=100;n+=10)out+='<path d="M35 '+y(n)+' H'+(width-10)+'" stroke="#dbe3ef"/><text x="14" y="'+(y(n)+4)+'">'+n+'%</text>';
  rows.forEach((row,j)=>{
   const nums=row.slice(1,-1);
   out+='<g class="series'+j+'"><polyline fill="none" stroke="currentColor" stroke-width="3" points="'+nums.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>';
   nums.forEach((v,i)=>{
    out+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4.5" fill="currentColor" stroke="white" stroke-width="1.5"/><text class="val" x="'+x(i)+'" y="'+(y(v)+(j?-12:20))+'">'+v+'</text>';
    if(!j)out+='<text x="'+x(i)+'" y="'+(height-6)+'">T'+(i+1)+'</text>';
   });
   out+='</g>';
  });
  svg.innerHTML=out;
 }
 draw();new ResizeObserver(draw).observe(panel);
});
buildChart('history',(panel,[head,row])=>{
 panel.innerHTML='<div class="charthead">Success rate (%)<span>History length K</span></div><div class="columns">'+row.slice(1).map((v,i)=>'<div class="'+(+v===Math.max(...row.slice(1))?'highlight':'')+'"><div class="column" style="height:'+v+'%"><b>'+v+'</b></div><span>K = '+head[i+1]+'</span></div>').join('')+'</div>';
});
buildChart('components',(panel,[head,...rows])=>{
 const metrics=['Success rate (%) ↑','SPL (%) ↑','Distance to goal (m) ↓'];
 panel.innerHTML='<div class="metrics">'+metrics.map(m=>'<button>'+m+'</button>').join('')+'</div><div class="bands" aria-live="polite"></div>';
 const buttons=panel.querySelectorAll('button');
 function show(i){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  panel.lastChild.innerHTML=rows.map((r,j)=>'<div class="band '+(j===0?'highlight':'')+'"><span>'+r[0]+'</span><div><i style="width:'+r[i+1]*(i===2?100:1)+'%"></i></div><b>'+r[i+1]+(i===2?' m':'%')+'</b></div>').join('');
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i));show(0);
});
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('entered');observer.unobserve(e.target)}}));
 document.querySelectorAll('section>h2,.chart,figure,.stats').forEach(el=>observer.observe(el));
}