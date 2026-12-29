;(()=>{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
// Keep the line breaks and spaces of the original copy when animating each word.
function prepareIntegrationText() {
  let delay = 0
  for (const line of all('#integration-title > span, .integration-copy p')) {
    const interval = line.matches('p') ? 24 : 70
    const parts = line.textContent.split(/(\s+)/).map(part => {
      if (!part.trim()) return part
      const word = document.createElement('span')
      word.className = 'reveal-word'
      word.textContent = part
      word.style.setProperty('--word-delay', delay + 'ms')
      delay += interval
      return word
    })
    line.replaceChildren(...parts)
  }
}
if (!reduced.matches) prepareIntegrationText()

if(!reduced.matches){
 $('h1').animate([{opacity:0,transform:'translateY(18px)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],{duration:800,easing:'cubic-bezier(.18,1,.32,1)',fill:'backwards'})

}
})()

// v2: the industry cards unfold in perspective, the figures count up once.
;(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cases = document.querySelector('.cases')
  const cards = [...cases.children]
  const trust = document.querySelector('#award')

  const clamp = value => Math.max(0,Math.min(1,value))
  const progress = (top,from,to) => clamp((from-top/innerHeight)/(from-to))
  let frame=0
  function layout(){
    frame=0
    if(reduced.matches){
      trust.style.removeProperty('--turn')
      for(const card of cards){
        card.style.removeProperty('opacity')
        card.style.removeProperty('transform')
      }
      return
    }
    const bounds=cases.getBoundingClientRect()
    const top=trust.getBoundingClientRect().top
    const mobile=innerWidth<=760
    const positions=mobile?cards.map(el=>el.offsetTop+bounds.top):[]
    const open=progress(bounds.top,.93,.36)
    const fold=1-open
    trust.style.setProperty('--turn',progress(top,1,-1)*60+'deg')
    cards.forEach((card,i)=>{
      const side=i-1
      card.style.transform=mobile
        ? 'translateY('+(1-progress(positions[i],.99,.6))*55+'px)'
        : 'translate3d('+(-side*fold*78)+'%,'+((i===1?-1:1)*fold*9)+'vw,'+(-Math.abs(side)*fold*360)+'px) rotateY('+side*fold*68+'deg) rotateZ('+side*fold*14+'deg)'
      card.style.opacity=mobile ? progress(positions[i],1,.67) : clamp(open*2.7)
    })
  }
  function queue(){if(!frame) frame=requestAnimationFrame(layout)}
  addEventListener('resize',queue)
  addEventListener('scroll',queue,{passive:true})
  addEventListener('pageshow',queue)
  reduced.addEventListener('change',queue)
  new ResizeObserver(queue).observe(document.body)
  layout()
  if(reduced.matches)return
})()

// Bend every strand of the original rosette with continuous travelling waves.
;(() => {
  const ring = document.querySelector('.medal')
  const drawing = ring.querySelector('svg')
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const {sin, cos, PI} = Math
  const tau = 2*PI
  const samples = 112
  const strands = drawing.querySelectorAll('ellipse').length
  const geometry = new Float32Array(samples*strands*8)
  // Store the polar wave phases once. Adjacent loops share the same displacement field.
  let k=0
  for(let i=0;i<strands;i++){
    const a=tau*i/strands
    for(let j=0;j<samples;j++){
      const u=tau*j/samples
      const x=53*cos(u), y=50+134*sin(u)
      const r=Math.hypot(x,y), angle=Math.atan2(y,x)+a
      const first=3*angle-r*.011, second=2*angle+r*.015, twist=4*angle-r*.021
      geometry[k++]=x*cos(a)-y*sin(a)
      geometry[k++]=x*sin(a)+y*cos(a)
      geometry[k++]=sin(first)
      geometry[k++]=cos(first)
      geometry[k++]=sin(second)
      geometry[k++]=cos(second)
      geometry[k++]=sin(twist)
      geometry[k++]=cos(twist)
    }
  }
  canvas.hidden=true
  ring.append(canvas)
  let frame=0, visible=false, t=0, last=0
  function paint(){
    const a=.092*cos(1.48*t), b=-.092*sin(1.48*t)
    const c=.053*cos(.94*t), d=.053*sin(.94*t)
    const e=.055*cos(1.16*t), f=-.055*sin(1.16*t)
    ctx.clearRect(-215,-215,430,430)
    ctx.strokeStyle='#fff'
    ctx.lineWidth=.85
    ctx.lineJoin='round'
    let n=0
    ctx.beginPath()
    for(let i=0;i<strands;i++){
      for(let j=0;j<samples;j++){
        const x=geometry[n++], y=geometry[n++]
        const scale=1+a*geometry[n++]+b*geometry[n++]+c*geometry[n++]+d*geometry[n++]
        const skew=e*geometry[n++]+f*geometry[n++]
        const px=x*scale-y*skew, py=y*scale+x*skew
        if(j===0)ctx.moveTo(px,py)
        else ctx.lineTo(px,py)
      }
      ctx.closePath()
    }
    ctx.stroke()
  }
  function resize(){
    const size=Math.round(ring.clientWidth*Math.min(devicePixelRatio,2.5))
    if(!size||size===canvas.width&&size===canvas.height)return
    canvas.width=canvas.height=size
    ctx.setTransform(size/430,0,0,size/430,size/2,size/2)
    paint()
  }
  function tick(now){
    if(last)t+=Math.min(now-last,60)/1000
    last=now
    paint()
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=0
    drawing.style.display=reduce.matches?'':'none'
    canvas.hidden=reduce.matches
    if(visible&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  new ResizeObserver(()=>requestAnimationFrame(resize)).observe(ring)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(ring)
  reduce.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  resize()
  sync()
})()

// A three-dimensional torus above the system diagram. Two families of helical
// curves share the same rotating surface. Facing and depth control reflection.
;(() => {
  const box=document.querySelector('.core')
  const canvas=box.querySelector('canvas'), ctx=canvas.getContext('2d')
  if(!ctx)return
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const {sin,cos,PI}=Math
  const tau=PI*2, rings=68, steps=60
  const coords=new Float32Array(rings*steps*2*6)
  let k=0
  for(const twist of [-1,1]){
    for(let i=0;i<rings;i++){
      for(let j=0;j<steps;j++){
        const v=tau*j/steps, u=tau*i/rings+twist*v
        const tube=31+2.7*sin(3*u+v)
        const r=72+tube*cos(v)
        coords[k++]=r*cos(u)
        coords[k++]=r*sin(u)
        coords[k++]=tube*sin(v)+4*sin(3*u)
        coords[k++]=cos(u)*cos(v)
        coords[k++]=sin(u)*cos(v)
        coords[k++]=sin(v)
      }
    }
  }
  let t=0,last=0,frame=0,visible=false
  const colors=['#0060da24','#006bff50','#0752c79c','#004de5cd','#0069fd','#008bff','#39bbff','#90e0ff']
  function paint(){
    const spin=.56*t, yaw=.87*sin(t*.71+.5), pitch=.35+.26*cos(.89*t)
    const a=cos(spin),b=sin(spin),c=cos(yaw),d=sin(yaw),e=cos(pitch),f=sin(pitch)
    const xx=a*c,xy=-b*c,xz=d, yx=b*e+a*d*f, yy=a*e-b*d*f,yz=-c*f
    const zx=b*f-a*d*e,zy=a*f+b*d*e,zz=c*e
    const lightX=.42*cos(.95*t),lightY=-.52+.16*sin(.68*t)
    const layers=colors.map(()=>new Path2D())
    let n=0
    ctx.clearRect(-128,-128,256,256)
    for(let i=0;i<rings*2;i++){
      let prevX,prevY,firstX,firstY,layer
      for(let j=0;j<steps;j++){
        const x=coords[n++],y=coords[n++],z=coords[n++]
        const nx=coords[n++],ny=coords[n++],nz=coords[n++]
        const depth=zx*x+zy*y+zz*z, p=480/(480-depth)
        const X=(xx*x+xy*y+xz*z)*p, Y=(yx*x+yy*y+yz*z)*p+5*sin(1.35*t)
        const facing=zx*nx+zy*ny+zz*nz
        const spec=lightX*(xx*nx+xy*ny+xz*nz)+lightY*(yx*nx+yy*ny+yz*nz)+.78*facing
        const value=facing<-.16?(depth<0?0:1):Math.min(7,Math.max(2,Math.floor(3.65+depth*.012+Math.pow(Math.max(0,spec),7)*4)))
        layer=layers[value]
        if(j){layer.moveTo(prevX,prevY);layer.lineTo(X,Y)}
        else{firstX=X;firstY=Y}
        prevX=X;prevY=Y
      }
      layer.moveTo(prevX,prevY);layer.lineTo(firstX,firstY)
    }
    ctx.lineCap='round'
    layers.forEach((path,i)=>{
      ctx.lineWidth=i<2?.78:1.04
      ctx.strokeStyle=colors[i]
      ctx.stroke(path)
    })
  }
  function resize(){
    const size=Math.round(box.clientWidth*Math.min(devicePixelRatio,3))
    if(!size||size===canvas.width&&size===canvas.height)return
    canvas.width=canvas.height=size
    ctx.setTransform(size/256,0,0,size/256,size/2,size/2)
    paint()
  }
  function tick(now){
    if(last)t+=Math.min(now-last,60)/1000
    last=now
    paint()
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=0
    box.parentElement.classList.toggle('rotating',!reduce.matches)
    if(visible&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  new ResizeObserver(()=>requestAnimationFrame(resize)).observe(box)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(box)
  reduce.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  resize()
  sync()
})()
