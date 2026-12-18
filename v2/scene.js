(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=x=>Math.min(1,Math.max(0,x))
const {sin,cos,pow,abs,PI}=Math
function field(canvas){
 const c=canvas.getContext('2d'),host=canvas.parentElement,reverse=host.id==='store'
 let w,h,X=.5,Y=.5,x=.5,y=.5,time=0,last=0,frame=0,visible=false
 let seed=3187
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const particles=Array.from({length:460},()=>[random(),random(),random(),random()])
 function size(){
  w=host.clientWidth;h=host.clientHeight
  const dpr=Math.min(devicePixelRatio*1.25,2,2900/w)
  canvas.width=w*dpr;canvas.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0)
  draw()
 }
 function draw(){
  const m=w<=760, t=time,shift=(x-.5)*.25
  const p=reverse?0:clamp(scrollY/h)
  c.clearRect(0,0,w,h)
  const n=m?74:112
  const palette=reverse?['#ffffff','#92dfff','#9dc6ff']:['#0530ff','#146bff','#527dff']
  function height(u,j,band){
   let a=u*2-1,b=j-.5,e=pow(abs(a),2.65)
   let wave=sin(7.5*u+t*.48+shift*5)*.049+cos(14*u-t*.38)*.022
   let main=.835-.295*e+wave
   let twist=sin(10.2*u-t*.37+1.6*band+shift)*(.134+.34*e)
   let v=main+b*twist+.028*sin(14*u+b*5+t*.53)+.075*band*cos(9*u+t*.45)
   v+=e*(y-.5)*.27+.055*sin(18*u+t)*band
   if(!reverse)v=Math.max(v,.692-1.6*e+.012*j);if(m)v=.83+(v-.82)*.48
   if(reverse)v=.83+(v-.82)*1.48
   return h*(v*(1-p)+p*(.73+.04*sin(8*u+t)+.008*b))
  }
  for(let band=1;band>=0;band--){
   const count=band?Math.ceil(n*.44):n
   for(let i=0;i<count;i++){
    let j=i/count
    c.strokeStyle=palette[band?2:i%2]
    c.globalAlpha=(band?.29:.56)*(.6+.4*sin(j*PI))*(reverse?.7:1)
    c.lineWidth=band?.62:.87
    c.beginPath()
    for(let k=0;k<=100;k++){
     let u=k/100
     c.lineTo(u*w,height(u,j,band))
    }
    c.stroke()
   }
  }
  for(let [a,b,d,f] of particles){
   let u=(a+t*(.016+.042*d))%1
   let yy=height(u,b,f>.68?1:0)+(f<.7?0:(d-.5)*h*(m?.15:.34)*(1-p))
   c.globalAlpha=(.42+.5*b)*(.7+.3*sin(t*2+a*77))
   c.fillStyle=f<.42?'#fff':palette[0]
   c.beginPath();c.arc(u*w,yy,.6+pow(b,6)*2.1,0,PI*2);c.fill()
  }
  c.globalAlpha=1
 }
 function run(now){
  frame=0
  if(!visible||document.hidden)return
  let dt=now-last
  if(dt>21||reduce.matches){
   last=now;time+=Math.min(.06,dt/1000);x+=(X-x)*.065;y+=(Y-y)*.065;draw()
  }
  if(!reduce.matches)frame=requestAnimationFrame(run)
 }
 function play(){if(!frame&&visible)frame=requestAnimationFrame(run)}
 host.addEventListener('pointermove',e=>{X=e.clientX/w;Y=e.clientY/h})
 new ResizeObserver(size).observe(host)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()}).observe(host)
 document.addEventListener('visibilitychange',play);reduce.addEventListener('change',play)
 size()
}
document.querySelectorAll('.fibres').forEach(field)
})()
;(()=>{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),flat=matchMedia('(max-height:650px), (prefers-reduced-motion:reduce)')
const clamp=t=>Math.max(0,Math.min(1,t)),ease='cubic-bezier(.16,1,.3,1)'
const services=$('#services'),stage=$('.stage'),deck=$('.deck'),tiles=all('.tile'),cases=all('.cases article')
const lead=$('#issues .lead'),words=lead.textContent.split(' ').map(text=>{let s=document.createElement('span');s.textContent=text+' ';return s})
lead.replaceChildren(...words)
let selected=0,pending=0,previous=-1
function goto(i){
 i=Math.min(4,Math.max(0,i))
 if(flat.matches){
  deck.scrollTo({left:tiles[i].offsetLeft+(tiles[i].offsetWidth-deck.clientWidth)/2,behavior:reduce.matches?'instant':'smooth'})
 }else scrollTo({top:services.getBoundingClientRect().top+scrollY+(services.offsetHeight-stage.offsetHeight)*i/4,behavior:'smooth'})
}
const arrows=all('.switch button')
arrows.forEach((b,i)=>b.onclick=()=>goto((selected+(i?1:4))%5))
tiles.forEach((tile,i)=>tile.addEventListener('focus',()=>{if(tile.matches(':focus-visible'))goto(i)}))
let startX=0,startY=0
deck.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true})
deck.addEventListener('touchend',e=>{
 let dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY
 if(!flat.matches&&Math.abs(dx)>Math.max(40,Math.abs(dy)*1.6))goto(selected-Math.sign(dx))
},{passive:true})
deck.addEventListener('scroll',()=>{if(flat.matches)selected=Math.round(4*deck.scrollLeft/Math.max(1,deck.scrollWidth-deck.clientWidth))})
function layout(){
 pending=0
 const H=innerHeight,W=innerWidth,mobile=W<=760
 const rect=services.getBoundingClientRect()
 if(flat.matches){
  if(previous!==1)tiles.forEach(el=>{el.style.transform='';el.style.opacity='';el.querySelector('.art').style.transform=''})
  previous=1
 }else if(rect.bottom>0&&rect.top<H*1.1){
  if(previous===1)deck.scrollLeft=0
  previous=0
  const p=clamp(-rect.top/(rect.height-stage.offsetHeight))*4
  selected=Math.round(p)
  const entrance=clamp((rect.top-H*.03)/(.65*H)),exit=clamp((H-rect.bottom)/(.65*H))
  const width=tiles[0].offsetWidth
  tiles.forEach((el,i)=>{
   const a=(i-p+7.5)%5-2.5,s=Math.sign(a),d=Math.abs(a),k=entrance**2,fold=k+exit**2
   const x=a*width*(mobile?1.06:1.04)*(1-fold*.74)
   const z=-d*d*width*.115-370*fold
   const y=d*d*width*.042+fold*(i%2?170:-140)
   const yaw=-a*12+s*fold*65,roll=a*3+(i%2?-1:1)*fold*(25+i*6)
   el.style.transform='translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+yaw+'deg) rotateZ('+roll+'deg)'
   el.style.opacity=String((1-.8*fold)*clamp((2.5-d)*2))
   el.querySelector('.art').style.transform='rotate('+(-a*22)+'deg)'
  })
 }
 if(reduce.matches){words.forEach(w=>w.classList.add('lit'));return}
 const progress=(el,a=.88,b=.35)=>clamp((a*H-el.getBoundingClientRect().top)/((a-b)*H))
 const home=clamp(scrollY/H)
 $('.intro').style.transform='translateY('+home*H*.24+'px) scale('+(1-.15*home)+')'
 $('.intro').style.opacity=String(clamp(1-home*2))
 let t=progress(lead,.9,.42)
 words.forEach((w,i)=>w.classList.toggle('lit',i<t*words.length))
 $('#issues').style.setProperty('--open',progress($('#issues .grid'),.94,.52))
 $('#trust').style.setProperty('--turn',progress($('#trust'),1,-1)*60+'deg')
 const cards=progress($('.cases'),.93,.36)
 cases.forEach((el,i)=>{
  const d=i-1,u=1-cards
  el.style.transform=mobile?'translateY('+(1-progress(el,.99,.6))*55+'px)':'translate3d('+(-d*u*78)+'%,'+((i===1?-1:1)*u*9)+'vw,'+(-Math.abs(d)*u*360)+'px) rotateY('+d*u*68+'deg) rotateZ('+d*u*14+'deg)'
  el.style.opacity=String(mobile?progress(el,1,.67):clamp(cards*2.7))
 })
 const footer=progress($('footer'),1,.25)
 $('.word').style.translate='0 '+(1-footer)*44+'%'
}
const queue=()=>{if(!pending)pending=requestAnimationFrame(layout)}
addEventListener('resize',queue);addEventListener('scroll',queue,{passive:true});addEventListener('pageshow',queue)
new ResizeObserver(queue).observe(document.body)
layout()
if(reduce.matches)return
const show=(el,delay=0)=>el.animate([{opacity:0,transform:'translateY(42px) rotateX(-15deg)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],{duration:1060,delay,easing:ease,fill:'backwards'})
const h=$('h1')
h.innerHTML=h.innerHTML.split('<br>').map(s=>'<span style="display:block">'+s+'</span>').join('')
all('h1 span,.copy p').forEach((el,i)=>show(el,i*90))
const observer=new IntersectionObserver(items=>items.forEach(item=>{
 if(!item.isIntersecting)return
 observer.unobserve(item.target)
 const el=item.target
 if(el.matches('.numbers')){
  const start=performance.now(),digits=all('.numbers strong'),end=digits.map(el=>parseInt(el.textContent))
  function count(now){
   let p=clamp((now-start)/1350)
   digits.forEach((el,i)=>el.textContent=Math.round(end[i]*(1-(1-p)**3))+(i===1?'+':''))
   if(p<1)requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
 }else show(el,el.matches('article')?[...el.parentElement.children].indexOf(el)*55:0)
}),{rootMargin:'0px 0px -6% 0px'})
all('section h2,#issues article,.numbers,.team article,.questions details,form').forEach(el=>observer.observe(el))
})()
