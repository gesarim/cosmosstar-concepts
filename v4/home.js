(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const en=document.documentElement.lang==='en', motion=matchMedia('(prefers-reduced-motion:reduce)')
// Smooth mouse wheels only. Keep native touch, focus, history and fragment navigation.
let wheel
function setupWheel(){
  wheel?.destroy()
  wheel = null
  if(!motion.matches && window.Lenis) {
    wheel = new Lenis({
      autoRaf:true, lerp:.125,
      prevent:node=>node.matches?.('dialog,textarea,select,header.open nav')
    })
  }
}
setupWheel()
motion.addEventListener('change',setupWheel)
document.addEventListener('click',event=>{
  if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
  const link=event.target.closest('a[href^="#"]')
  const target=link && document.getElementById(link.hash.slice(1))
  if(!target || target.matches('#services .tile'))return
  event.preventDefault()
  if(location.hash!==link.hash)history.pushState(null,'',link.hash)
  if(!wheel){
    target.scrollIntoView({behavior:'instant'})
    if(target.id==='services')scrollBy({top:82,behavior:'instant'})
    return
  }
  followDestination(target)
  wheel.scrollTo(target,{offset:target.id==='services'?82:0,duration:1.04,easing:t=>1-(1-t)**4,onComplete:()=>{
    releaseDestination()
    target.setAttribute('tabindex','-1');target.focus({preventScroll:true})
  }})
})
// Reserve one scroll interval per item. Buttons and gestures move the same timeline.
function pinSteps(section,stage,count,select){
  let start=0, step=0, frame=0
  function update(){
    frame=0
    if(innerHeight<=620)return
    const distance=-section.getBoundingClientRect().top-start
    select(Math.max(0,Math.min(count-1,Math.round(distance/step))))
  }
  function measure(){
    const available=innerHeight-stage.offsetHeight
    const pin=Math.round(Math.max(66,Math.min((available+72)/2,available-14)))
    step=Math.round(Math.max(260,Math.min(560,innerHeight*.46)))
    start=Math.max(0,82-pin)
    section.style.setProperty('--pin',pin+'px')
    section.style.setProperty('--travel',step*(count-1)+'px')
    update()
  }
  measure()
  new ResizeObserver(()=>requestAnimationFrame(measure)).observe(stage)
  addEventListener('resize',measure)
  addEventListener('pageshow',measure)
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update)},{passive:true})
  return index=>{
    if(innerHeight<=620){select(index);stage.scrollIntoView({block:'start',behavior:'instant'});return}
    const top=scrollY+section.getBoundingClientRect().top+start+index*step
    if(wheel)wheel.scrollTo(top,{immediate:true})
    else scrollTo({top,behavior:'instant'})
    select(index)
  }
}
const header=$('header'),menu=$('#menu')
function toggle(on){header.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>{toggle(!header.classList.contains('open'));if(header.classList.contains('open'))nav.querySelector('a').focus({preventScroll:true})}
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape' && header.classList.contains('open')){toggle(false);menu.focus()}})
all('[data-profile]').forEach(button => {
  const profile = document.getElementById(button.dataset.profile)
  button.addEventListener('click', () => {
    profile.showModal()
    reveal(profile)
  })
})
all('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target.closest('.close, a')) return dialog.close()
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
})
const ease='cubic-bezier(.16,1,.3,1)'
function reveal(el,delay=0,dist=8){
 if(!motion.matches)el.animate([{opacity:0,transform:'translateY('+dist+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,delay,easing:ease,fill:'backwards'})
}
const nav = header.querySelector('nav')
const links = [...nav.children]
const currentLabel = header.querySelector('.current-section')
const compact = matchMedia('(max-width:1150px)')
const contact = header.querySelector('.btn')
const mobileContact = contact.cloneNode(true)
mobileContact.className = 'mobile-cta'
nav.append(mobileContact)
// The development link targets a tile inside the services section.
const websiteLink = links.find(link=>link.hash==='#websites')
const stops=links.filter(link=>link!==websiteLink).map(link=>[document.getElementById(link.hash.slice(1)),link]).filter(([section])=>section&&!section.hidden)
let current, pending=0, destination=null, releaseTimer
function placeIndicator(){
  if(!current||compact.matches)return
  nav.style.setProperty('--left',current.offsetLeft+'px')
  nav.style.setProperty('--width',current.offsetWidth+'px')
}
function releaseDestination(){
  clearTimeout(releaseTimer)
  destination=null
  requestSync()
}
function followDestination(target){
  destination=target
  clearTimeout(releaseTimer)
  releaseTimer=setTimeout(releaseDestination,1300)
  requestSync()
}
for(const type of ['wheel','touchstart','keydown','pointerdown']){
  addEventListener(type,()=>{if(destination)releaseDestination()},{passive:true})
}
function syncHeader(){
  pending=0
  const line=Math.max(110,Math.min(330,innerHeight*.33))
  let active=null
  for(const [section,link] of stops){
    if(destination){
      if(section===destination)active=link
    }else{
      const threshold=line+(link===current?10:-10)
      if(section.getBoundingClientRect().top>threshold)break
      active=link
    }
  }
  if(!destination && active?.hash==='#partners' && $('#award').getBoundingClientRect().top<=line)active=$('nav a[href="#method"]')
  if(active?.hash==='#services' && $('#websites').parentElement.classList.contains('selected'))active=websiteLink
  header.classList.toggle('scrolled',scrollY>36)
  if(current===active)return
  current?.removeAttribute('aria-current')
  current=active
  current?.setAttribute('aria-current','location')
  currentLabel.textContent=current?.textContent||''
  nav.classList.toggle('tracking',!!current)
  placeIndicator()
}
function requestSync(){
  if(!pending) pending = requestAnimationFrame(syncHeader)
}
addEventListener('scroll',requestSync,{passive:true})
addEventListener('pageshow',requestSync)
new ResizeObserver(requestSync).observe($('main'))
new ResizeObserver(placeIndicator).observe(nav)
compact.addEventListener('change',()=>toggle(false))
document.fonts.ready.then(placeIndicator)
syncHeader()

// A continuous deck with the original, individually addressable practice links.
;(() => {
  const section = document.querySelector('#practices,#services')
  if (!section) return
  const home=section.id==='services'
  const deck = section.querySelector('.practice-grid')
  const cards = [...deck.children]
  const [back, next] = section.querySelectorAll('button')
  const small = matchMedia('(max-width:980px)')
  const english = document.documentElement.lang === 'en'
  let active = 0

  // Each wire drawing is a different family of rotated ellipses or rounded rectangles.
  cards.forEach((card, index) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','-100 -100 200 200')
    svg.setAttribute('aria-hidden','true')
    svg.setAttribute('fill','none')
    svg.setAttribute('stroke','currentColor')
    svg.setAttribute('stroke-width','1')
    const [rx,ry,offset,round,count] = [
      [85,50,12,0,52],[68,58,0,9,52],[86,27,6,0,32],[77,42,9,21,32],
      [62,62,18,7,30],[54,23,37,0,45],[55,38,27,12,24],[89,15,0,0,24]
    ][index]
    for (let i=0;i<count;i++) {
      const curve = document.createElementNS(svg.namespaceURI, round ? 'rect' : 'ellipse')
      const a = i / count
      const attrs = round ? {x:-rx,y:-ry,width:rx*2,height:ry*2,rx:round} : {rx,ry}
      for (const [key,value] of Object.entries(attrs)) curve.setAttribute(key,value)
      const angle = round ? a * 95 : a * (offset ? 360 : 180)
      const scale = round ? 1 - a * .78 : 1
      curve.setAttribute('transform','rotate('+angle+') translate(0 '+offset+') scale('+scale+')')
      svg.append(curve)
    }
    card.querySelector('.practice-art').replaceChildren(svg)
    card.querySelector('a').draggable = false
  })
  function select(index) {
    const n = cards.length
    active = ((index%n)+n)%n
    cards.forEach((card,i) => {
      const slot = (i-active+n+1)%n-1
      card.inert = slot<0 || slot>3
      card.classList.toggle('outside',card.inert)
      card.dataset.slot = slot
      card.style.setProperty('--slot',slot)
    })
    highlight(active)
  }
  function highlight(index){
    cards.forEach((card,i)=>card.classList.toggle('selected',i===index))
    deck.setAttribute('aria-label',(index+1)+' / '+cards.length+' · '+cards[index].querySelector('h3').textContent)
    requestSync()
  }
  // Keep the offset fractional until the gesture ends, including across the last-to-first seam.
  let pan, settleTimer
  let jump
  function show(index) {
    releaseDestination()
    clearTimeout(settleTimer)
    pan = null
    deck.classList.remove('panning')
    deck.style.removeProperty('--pan')
    const target=(index%cards.length+cards.length)%cards.length
    if(jump)jump(target)
    if(active!==target || !cards[target].classList.contains('selected'))select(target)
  }
  function moveBy(pixels) {
    if(!pan) {
      pan = {start:active, pixels:0, stride:cards[active].offsetWidth*(home?1.02:1.06)}
      deck.classList.add('panning')
    }
    pan.pixels += pixels
    const offset = pan.pixels / pan.stride
    const step = Math.round(offset)
    const index = pan.start + step
    if((index-active)%cards.length) select(index)
    deck.style.setProperty('--pan',offset-step)
  }
  function settle() {
    if(!pan)return
    const {start,pixels,stride} = pan
    const steps = Math.round(Math.abs(pixels)/stride)
    show(start + Math.sign(pixels) * (steps || (Math.abs(pixels)>=32 ? 1 : 0)))
  }
  section.classList.add('carousel')
  deck.setAttribute('role','group')
  deck.setAttribute('aria-roledescription',english?'carousel':'карусель')
  select(0)
  if(home){
    jump=pinSteps(section,section.querySelector('.service-stage'),cards.length,index=>{
      if(!pan && index!==active)select(index)
    })
  }
  const targets=cards.map(card=>home?card.querySelector('a').id:card.id)
  function showTarget(index){
    // A direct link highlights the requested tile without hiding the other main services.
    show(index<4 ? 0 : index)
    highlight(index)
  }
  function followHash(){
    const index=targets.indexOf(location.hash.slice(1))
    if(index>=0)showTarget(index)
  }
  // Fragment links to an offscreen card must move its scroll position as well.
  document.addEventListener('click',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return
    const link=e.target.closest('a[href^="#"]')
    if(!link)return
    if(link.hash==='#services'){
      if(innerHeight<=620)select(0)
      else highlight(0)
    }
    const index=targets.indexOf(link.hash.slice(1))
    if(index<0)return
    if(home){
      e.preventDefault()
      if(location.hash!==link.hash)history.pushState(null,'',link.hash)
    }
    showTarget(index)
  })
  addEventListener('hashchange',followHash)
  // WebKit can apply its initial anchor scroll after load, once fonts affect the grid.
  if(location.hash) addEventListener('pageshow',()=>{
    document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(followHash)))
  },{once:true})
  small.addEventListener('change',settle)
  const selectedIndex=()=>cards.findIndex(card=>card.classList.contains('selected'))
  back.onclick=()=>show(selectedIndex()-1)
  next.onclick=()=>show(selectedIndex()+1)
  section.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    show(selectedIndex()+(event.key==='ArrowRight'?1:-1))
    if(deck.contains(event.target)) cards[active].querySelector('a').focus({preventScroll:true})
  })
  let drag, swiped = false
  section.addEventListener('wheel',e=>{
    if(drag || e.ctrlKey || e.metaKey || e.defaultPrevented)return
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
    if(!dx || (!e.shiftKey && Math.abs(dx)<=Math.abs(e.deltaY)))return
    // Keep vertical scrolling native to the page and horizontal momentum local to the deck.
    e.preventDefault()
    e.stopPropagation()
    const unit = e.deltaMode===1 ? 16 : e.deltaMode===2 ? cards[active].offsetWidth : 1
    moveBy(dx*unit)
    clearTimeout(settleTimer)
    settleTimer = setTimeout(settle,135)
  },{passive:false})
  deck.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return
    settle()
    swiped=false
    e.target.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX}
  })
  deck.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    if(!swiped){
      const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y)
      if(dx<Math.max(7,dy*1.3))return
      deck.setPointerCapture(e.pointerId)
      swiped=true
    }
    moveBy(drag.last-e.clientX)
    drag.last=e.clientX
  })
  function endDrag(e) {
    if(drag?.id!==e.pointerId)return
    drag=null
    settle()
  }
  deck.addEventListener('pointerup',endDrag)
  deck.addEventListener('pointercancel',endDrag)
  deck.addEventListener('lostpointercapture',e=>{if(e.target===deck)endDrag(e)})
  deck.addEventListener('click',e=>{
    if(!swiped || !e.detail) return
    e.preventDefault()
    e.stopPropagation()
    swiped=false
  },true)
})()

// Reveal content once, staggering siblings that enter together. Content stays visible without JS.
if(!motion.matches && 'IntersectionObserver' in window){
  const observer = new IntersectionObserver(entries=>{
    const groups = new Map()
    for(const entry of entries){
      if(!entry.isIntersecting) continue
      const el = entry.target
      observer.unobserve(el)
      el.classList.add('present')
      if(motion.matches || el.matches('.integration-copy,:focus-within')) continue
      const parent = el.closest('section,footer')
      const order = groups.get(parent) || 0
      groups.set(parent,order+1)
      const title = el.matches('h1,h2')
      // A button must stay under the pointer even if the user clicks as the section enters.
      const fixed = el.matches('button,a.btn,.practice-controls,.practice-grid,.quiz-box,.actions,.price-row,.choice,form')
      const animation = el.animate(fixed ? [{opacity:0},{opacity:1}] : title ? [
        {opacity:0,transform:'translateY(42px) rotateX(-15deg)',filter:'blur(8px)'},
        {opacity:1,transform:'none',filter:'blur(0px)'}
      ] : [
        {opacity:0,translate:'0 28px'},
        {opacity:1,translate:'0 0'}
      ],{duration:title?1060:800,delay:Math.min(order,3)*65,easing:ease,fill:'backwards'})
      const finish = ()=>animation.finish()
      el.addEventListener('focusin',finish,{once:true})
      animation.onfinish = ()=>el.removeEventListener('focusin',finish)
    }
  },{rootMargin:'0px 0px -24px 0px'})
  all([
    '.hero-copy p','.network','.offers article','.demo','.articles button','.medal','#partners .ctas','.opening > *','main h2:not(#integration-title)', '.integration-copy',
    '#issues article','.press a','.case-card','.manager','.price','.diagram',
    '.phases article','.lead','section > .btn','section > .wide',
    '.member','section details','.split p','form',
    '.band > p','.choice','.practice-controls','.practice-grid','.practice-footer',
    '.steps-strip article','.audit-reasons article','.symptoms article','.process-list li',
    '.scope-board .map-body','.deliverable-list article','.specimen','.price-row','.diagnostic-choices button',
    '.inspection-stack','.report-grid article','.product-price','.case-metric','.case-note p',
    '.case-note a','.intake p','.quiz-box','.contact-telegram','footer > *'
  ].join(',')).forEach(el=>observer.observe(el))
}

})()
;(()=>{
 const panel=document.querySelector('.diagram')
 if (!panel) return
 const svg=panel.querySelector('svg')
 const buttons=[...document.querySelectorAll('.phases button')]
 const rows=buttons.map(b=>b.closest('article'))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const {cos,sin,PI}=Math
 // Four cubic curves with a common winding allow continuous transitions between the five forms.
 function contour(stage,t){
   let a=t*PI,rx=90,ry=39,x=0,y=0,k=.552285,sy=1
   if(stage===1){a=t*PI*.54;rx=ry=16+51*t;k=.965}
   if(stage===2){x=108*t-54;y=33*cos(t*PI);rx=26+34*t;ry=42;a=t*PI*.68}
   if(stage===3){a=PI/4;rx=ry=56;k=.99;sy=.53;y=94*t-47}
   if(stage===4){a=2*t*PI;rx=55;ry=28;x=37*cos(a);y=37*sin(a)}
   // Start at the diagonal for the stacked planes and squared spiral.
   const corner=stage===1||stage===3
   const pts=corner?[[1,1],[1-2*k,1],[-1+2*k,1],[-1,1],[-1,1-2*k],[-1,-1+2*k],[-1,-1],[-1+2*k,-1],[1-2*k,-1],[1,-1],[1,-1+2*k],[1,1-2*k],[1,1]]:
   [[1,0],[1,k],[k,1],[0,1],[-k,1],[-1,k],[-1,0],[-1,-k],[-k,-1],[0,-1],[k,-1],[1,-k],[1,0]]
   return pts.flatMap(([u,v])=>[x+rx*u*cos(a)-ry*v*sin(a),y+sy*(rx*u*sin(a)+ry*v*cos(a))])
 }
 const paths=Array.from({length:44},()=>svg.appendChild(document.createElementNS(svg.namespaceURI,'path')))
 const shapes=buttons.map((_,i)=>paths.map((_,j)=>contour(i,j/(i===0||i===4?44:43))))
 let current=shapes[0],active=-1,animation=0
 function paint(points){
  current=points
  paths.forEach((path,i)=>{
   let coords=points[i].map(n=>n.toFixed(2))
   path.setAttribute('d','M'+coords.slice(0,2).join(' ')+' C'+coords.slice(2).join(' ')+'Z')
  })
 }
 function select(index){
  if(index===active)return
  const initial=active===-1
  active=index
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  cancelAnimationFrame(animation)
  const from=current,to=shapes[index],start=performance.now()
  if(initial||reduced.matches)return paint(to)
  function tick(now){
   let t=Math.max(0,(now-start)/620)
   if(t>=1)return paint(to)
   paint(from.map((line,i)=>{
    const u=Math.max(0,Math.min(1,(t-.22*i/43)/.78))
    const f=u*u*(3-2*u)
    return line.map((v,j)=>v+(to[i][j]-v)*f)
   }))
   animation=requestAnimationFrame(tick)
  }
  animation=requestAnimationFrame(tick)
 }
 function focusLine(){
  const center=(innerHeight+72)/2
  return getComputedStyle(panel.parentNode).display==='block'?center+panel.offsetHeight/2:center
 }
 const middle=row=>{let r=row.getBoundingClientRect();return r.top+r.height/2}
 let raf=0
 function sync(){
  raf=0
  const y=focusLine()
  const distances=rows.map(r=>Math.abs(middle(r)-y))
  select(distances.indexOf(Math.min(...distances)))
 }
 function queue(){if(!raf)raf=requestAnimationFrame(sync)}
 rows.forEach((row,i)=>row.addEventListener('click',()=>{
   window.scrollBy({top:middle(rows[i])-focusLine(),behavior:reduced.matches?'instant':'smooth'})
 }))
 addEventListener('scroll',queue,{passive:true})
 addEventListener('resize',queue)
 addEventListener('pageshow',queue)
 new ResizeObserver(queue).observe(panel.parentNode)
 sync()
})()

;(() => {
  const film = document.querySelector('.film')
  const preview = film.querySelector('video')
  const dialog = document.querySelector('#film-view')
  const player = dialog.querySelector('video')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const play = video => video.play().catch(()=>{}) // Native controls remain usable if autoplay is blocked.
  function sync(){
    if(innerWidth<=760 || film.hidden || film.matches('.away,.clear-controls') || document.hidden || motion.matches || navigator.connection?.saveData ||
        document.querySelector('dialog[open],header.open,form:focus-within,.quiz-box:focus-within')){
      preview.pause()
      return
    }
    preview.muted = true
    if(!preview.hasAttribute('src'))preview.src=preview.dataset.src
    play(preview)
  }
  // Don't cover controls or document previews as they cross the floating player.
  const protectedAreas=document.querySelectorAll('.practice-controls,.practice-grid,.demo,.offers .btn,.articles button,.station,#more,#faq summary,.ctas,#registry,.award-photo')
  let nearPlayer
  function guardControls(){
    nearPlayer?.disconnect()
    nearPlayer=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('near-player',entry.isIntersecting)
      film.classList.toggle('clear-controls',!!document.querySelector('.near-player'))
      sync()
    },{rootMargin:'-'+Math.max(0,innerHeight-115)+'px 0px 0px 0px'})
    protectedAreas.forEach(el=>nearPlayer.observe(el))
  }
  guardControls()
  addEventListener('resize',guardControls)
  // Keep the form and footer clear, including the last CTA on short mobile screens.
  const ending = new IntersectionObserver(()=>{
    film.classList.toggle('away',document.querySelector('#cta').getBoundingClientRect().top < innerHeight)
    sync()
  })
  ending.observe(document.querySelector('#cta'))
  ending.observe(document.querySelector('footer'))
  film.querySelector('.film-open').onclick=()=>{
    preview.pause()
    dialog.showModal()
    if(!motion.matches) dialog.animate([{opacity:0,scale:.94},{opacity:1,scale:1}],{duration:380,easing:'cubic-bezier(.16,1,.3,1)'})
    player.currentTime=0
    play(player)
  }
  document.querySelector('.watch').onclick=film.querySelector('.film-open').onclick
  film.querySelector('.film-hide').onclick=()=>{film.hidden=true;sync()}
  dialog.addEventListener('close',()=>{player.pause();sync()})
  const observer = new MutationObserver(sync)
  document.querySelectorAll('dialog,header').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['open','class']}))
  document.addEventListener('focusin',sync)
  document.addEventListener('focusout',()=>requestAnimationFrame(sync))
  document.addEventListener('visibilitychange',sync)
  motion.addEventListener('change',sync)
  sync()
})()
;(()=>{
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
// Architecture
const stations=all('.station'), paths=all('.trace'), explanations=all('#explain>div')
stations.forEach((button,index)=>button.onclick=()=>{
  const progress = [0,0,0,1,1,1,2,2,3,4][index]
  all('.order-path li').forEach((item,i)=>{
    item.classList.toggle('passed',i<progress)
    if(i===progress)item.setAttribute('aria-current','step')
    else item.removeAttribute('aria-current')
  })
  stations.forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===index)
    paths[i].classList.toggle('on',i===index)
    explanations[i].hidden=i!==index
  })
})
stations[0].click()
// BPMN viewer
const pan=$('.pan'), pool=$('.pool'), nodes=all('.pool button'), picks=all('.nodepick button'), info=all('.node-info')
let scale=1,selected=0
function centerNode(){
 const el=nodes[selected]
 pan.scrollTo({left:el.offsetLeft-pan.clientWidth/2,top:el.offsetTop-pan.clientHeight/2,behavior:reduce.matches?'instant':'smooth'})
}
function zoom(value){
 scale=Math.min(2,Math.max(.7,value))
 pool.style.width='max('+scale*100+'%, '+scale*860+'px)'
 $('#reset').textContent=Math.round(scale*100)+'%'
 $('#minus').disabled=scale<=.7
 $('#plus').disabled=scale>=2
 centerNode()
}
$('#minus').onclick=()=>zoom(scale-.25)
$('#plus').onclick=()=>zoom(scale+.25)
$('#reset').onclick=()=>zoom(1)
$('[data-profile=bpmn]').addEventListener('click',()=>zoom(scale))
nodes.forEach((node,i)=>{
 node.onclick=picks[i].onclick=()=>{
   selected=i
   info.forEach((item,k)=>{
     item.hidden=k!==i
     for(const btn of [nodes[k],picks[k]])btn.setAttribute('aria-pressed',i===k)
   })
   centerNode()
 }
})
const more=$('#more'), extra=all('.articles button').slice(3)
more.hidden=!extra.length
more.onclick=()=>{
 const open=more.getAttribute('aria-expanded')!=='true'
 more.setAttribute('aria-expanded',open)
 more.querySelector('span').textContent=open?'Свернуть список':'Все публикации'
 extra.forEach(item=>item.hidden=!open)
 if(open)extra[0].focus()
 else more.scrollIntoView({block:'center'})
}
// No contact is submitted to a server in the preview.
const form=$('#request'), out=form.querySelector('output'), contact=form.elements.contact
document.addEventListener('click',event=>{
 const choice=event.target.closest('[data-topic]')
 if(!choice||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return
 form.elements.direction.value=choice.dataset.topic
 out.replaceChildren()
})
form.oninput=()=>{
 out.replaceChildren()
 const v=contact.value.trim()
 contact.setCustomValidity(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)||(/^\+?[\d\s()–-]+$/.test(v)&&/^\d{7,15}$/.test(v.replace(/\D/g,'')))?'':'Укажите телефон с кодом или адрес электронной почты.')
}
form.onsubmit=event=>{
 event.preventDefault()
 form.oninput()
 if(!form.reportValidity())return
 const data=new FormData(form), topic=data.get('direction')
 const text=['Первичная диагностика',topic,data.get('name'),data.get('contact'),data.get('details'),'Согласие на обработку персональных данных дано.'].join('\n')
 const link=document.createElement('a')
 link.href='mailto:marketing@cosmosstar.ru?subject='+encodeURIComponent('Диагностика — '+topic)+'&body='+encodeURIComponent(text)
 link.textContent='Открыть черновик повторно'
 out.replaceChildren('Отправьте письмо из почтового приложения. ',link)
 link.click()
}
if(location.protocol==='file:')document.querySelector('a[href="../v3/solutions/audit/"]').href='../v3/solutions/audit/index.html'
})()
