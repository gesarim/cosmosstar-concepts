;(()=>{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {PI,sin,cos,sqrt,exp,abs}=Math
function particles(canvas){
 const host=canvas.parentElement,night=host.id==='cta',ctx=canvas.getContext('2d')
 let w,h,scale,n,t=0,last=0,raf=0,on=false,tx=.5,ty=.5,x=.5,y=.5,manual=false,boost=0
 const colors=[[31,108,255],[57,82,255],[69,69,235],[162,66,177],[247,42,79],[255,111,12],[255,190,20],[255,107,25],[250,49,94],[110,74,228],[31,108,255]]
 const palette=Array.from({length:500},(_,j)=>{
  const k=j/50,i=Math.floor(k)
  return 'rgb('+colors[i].map((v,a)=>Math.round(v+(colors[i+1][a]-v)*(k-i))).join(',')+')'
 })
 function draw(){
  ctx.clearRect(0,0,w,h)
  let cx=x*w,cy=y*h
  const gap=scale*(w<740?29:43)
  const radius=Math.min(w*.49,h*.7)
  const size=radius*(.68+.12*sin(t*1.1)+boost*.08)
  const fadeIn=reduced.matches?1:Math.min(1,.24+t*.94)
  for(let i=1;i<n;i++){
   // Equal-area spiral. Each fleck follows its own radial phase around the pointer.
   const theta=i*2.39996323+.056*t+.008*sin(i*.27+t*.4)
   const r=gap*sqrt((i+.35*sin(t+i))/PI)*(1+.009*sin(i*1.32+t*.74))
   const a=theta+.08*sin(r*.009-t*.86)
   const px=cx+cos(a)*r,py=cy+sin(a)*r
   if(px<0||py<0||px>w||py>h)continue
   const d=(r-size*(1+.14*sin(theta*3+t*.84)))/(radius*.38)
   const s=exp(-d*d)*(.72+.28*sin(theta*2-t+i*.05))
   const factor=fadeIn*(.22+s*(1.9+boost*.6))*scale
   const angle=a+.3*sin(theta*4-t*.9)+.5*sin(t*.4)
   const hue=Math.floor(500*(.5+.49*sin(a+.7*sin(t*.32)+r*.002+t*.32)))
   ctx.fillStyle=night?'#dae7ff':palette[hue]
   ctx.globalAlpha=night?.55:.95
   ctx.beginPath()
   ctx.ellipse(px,py,factor*1.46,factor*.72,angle,0,PI*2)
   ctx.fill()
  }
 }
 function update(now){
  raf=0
  if(!on||document.hidden)return
  const dt=Math.max(.001,Math.min(.06,(now-last)/1000))
  last=now
  if(!manual){tx=.5+.16*sin(.62*t);ty=.5+.12*sin(t*.78)}
  if(!reduced.matches){
   t+=dt
   const k=1-exp(-dt*5.2)
   x+=k*(tx-x);y+=k*(ty-y);boost*=exp(-dt*2.75)
  }
  draw()
  if(!reduced.matches)raf=requestAnimationFrame(update)
 }
 const wake=()=>{if(!raf&&on)raf=requestAnimationFrame(update)}
 function resize(){
  w=host.clientWidth;h=host.clientHeight
  const ratio=Math.min(2,devicePixelRatio*1.4)
  canvas.width=w*ratio;canvas.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  scale=Math.max(.77,Math.min(1.42,w/1280))
  n=Math.ceil(PI*(w*w+h*h)/(scale*(w<740?29:43))**2*1.18)
  draw()
 }
 function pointer(e){
  const r=host.getBoundingClientRect()
  let nx=(e.clientX-r.left)/w,ny=(e.clientY-r.top)/h
  boost=Math.min(1,boost+Math.hypot(tx-nx,ty-ny)*1.5)
  tx=nx;ty=ny;manual=true
 }
 host.addEventListener('pointermove',pointer,{passive:true})
 host.addEventListener('pointerdown',e=>{pointer(e);boost=1})
 host.addEventListener('pointerleave',()=>manual=false)
 host.addEventListener('pointercancel',()=>manual=false)
 new ResizeObserver(resize).observe(host)
 new IntersectionObserver(([e])=>{on=e.isIntersecting;wake()}).observe(host)
 document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake)
 resize()
}
all('canvas.dust').forEach(particles)
const scenarios=all('.problem article')
let step=0
function choose(i){
 step=(i+scenarios.length)%scenarios.length
 scenarios.forEach((s,j)=>{
  s.hidden=j!==step
  if(j===step&&!reduced.matches)s.animate([{opacity:.06,transform:'translateY(25px)'},{opacity:1,transform:'none'}],{duration:570,easing:'cubic-bezier(.15,1,.3,1)'})
 })
}
choose(0)
all('.switch button').forEach((el,i)=>el.onclick=()=>choose(step+(i?1:-1)))
let down
$('.problem').addEventListener('touchstart',e=>down=e.touches[0].clientX,{passive:true})
$('.problem').addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-down;if(abs(dx)>58)choose(step-Math.sign(dx))},{passive:true})
const observer=new IntersectionObserver(entries=>{
 for(let item of entries){
  if(!item.isIntersecting)continue
  observer.unobserve(item.target);item.target.classList.add('present')
  if(!reduced.matches)item.target.animate([{opacity:0,translate:'0 36px'},{opacity:1,translate:'0 0'}],{duration:920,easing:'cubic-bezier(.17,1,.28,1)',fill:'backwards'})
 }
},{rootMargin:'0px 0px -5% 0px'})
all('.product-copy,.showcase,main h2,.lead,.team article,.cases article,.numbers div,.questions details,form').forEach(e=>observer.observe(e))
if(!reduced.matches){
 all('h1,.copy img,.actions,.proof').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(18px)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],{duration:800,delay:el.matches('h1')?0:170+i*100,easing:'cubic-bezier(.18,1,.32,1)',fill:'backwards'}))
 const imgs=all('.showcase,.problem,.cases')
 let frame
 function tick(){
  frame=0
  for(let el of imgs){
   let r=el.getBoundingClientRect()
   if(r.bottom<0||r.top>innerHeight)continue
   let y=(r.top+r.height*.5-innerHeight*.5)/innerHeight
   el.style.setProperty('--shift',y*75+'px')
   el.style.setProperty('--angle',y*90+'deg')
  }
 }
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(tick)},{passive:true})
 tick()
}
})()
