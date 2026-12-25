;(()=>{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {PI,sin,cos,sqrt,exp}=Math
function particles(canvas){
 const host=canvas.parentElement,ctx=canvas.getContext('2d')
 if(!ctx)return
 let w,h,scale,n,t=0,last=0,raf=0,on=false,tx=.5,ty=.5,x=.5,y=.5,manual=false,boost=0
 function draw(){
  ctx.clearRect(0,0,w,h)
  let cx=x*w,cy=y*h
  const gap=scale*(w<740?29:43)
  if(!w||!h)return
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

   ctx.fillStyle='#d5f7ff'
   ctx.globalAlpha=.55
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
const track = $('#scenario-track')
const cards = all('.scenario')
const [previous, next] = all('.switch button')
const status = $('.scenario-status')
let selected = 0

function positionOf(card) {
  const offset = card.offsetLeft - cards[0].offsetLeft
  return Math.min(offset, track.scrollWidth - track.clientWidth)
}
function markSelected(index) {
  selected = index
  previous.setAttribute('aria-disabled', String(index === 0))
  next.setAttribute('aria-disabled', String(index === cards.length - 1))
  const label = String(index + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0')
  if (status.textContent !== label) status.textContent = label
}
function goTo(index, smooth = true) {
  if (index < 0 || index >= cards.length) return
  markSelected(index)
  track.scrollTo({left: positionOf(cards[index]), behavior: smooth && !reduced.matches ? 'smooth' : 'instant'})
}
function readPosition() {
  const distances = cards.map(card => Math.abs(positionOf(card) - track.scrollLeft))
  markSelected(distances.indexOf(Math.min(...distances)))
}
previous.addEventListener('click', () => goTo(selected - 1))
next.addEventListener('click', () => goTo(selected + 1))
track.addEventListener('keydown', event => {
  const target = {ArrowLeft:selected - 1, ArrowRight:selected + 1, Home:0, End:cards.length - 1}
  if (!(event.key in target)) return
  event.preventDefault()
  goTo(target[event.key])
})
let settled
track.addEventListener('scroll', () => {
  clearTimeout(settled)
  settled = setTimeout(readPosition, 140)
}, {passive:true})
track.addEventListener('scrollend', readPosition)
new ResizeObserver(() => goTo(selected, false)).observe(track)
markSelected(0)

const observer=new IntersectionObserver(entries=>{
 for(let item of entries){
  if(!item.isIntersecting)continue
  observer.unobserve(item.target);item.target.classList.add('present')
  if(!reduced.matches && !item.target.classList.contains('integration-copy'))item.target.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:470,easing:'cubic-bezier(.17,1,.28,1)',fill:'backwards'})
 }
},{rootMargin:'0px 0px -5% 0px'})
all('.product-copy,.showcase,main h2:not(#integration-title),.integration-copy,.lead,.team article,.cases article,.numbers div,.questions details,form').forEach(e=>observer.observe(e))
if(!reduced.matches){
 $('h1').animate([{opacity:0,transform:'translateY(18px)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],{duration:800,easing:'cubic-bezier(.18,1,.32,1)',fill:'backwards'})
 const imgs=all('.showcase,.cases')
 let frame
 function tick(){
  frame=0
  for(let el of imgs){
   let r=el.getBoundingClientRect()
   if(reduced.matches){el.style.removeProperty('--shift');el.style.removeProperty('--angle');continue}
   if(r.bottom<0||r.top>innerHeight)continue
   let y=(r.top+r.height*.5-innerHeight*.5)/innerHeight
   el.style.setProperty('--shift',y*75+'px')
   el.style.setProperty('--angle',y*90+'deg')
  }
 }
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(tick)},{passive:true})
 reduced.addEventListener('change',tick)
 tick()
}
})()
