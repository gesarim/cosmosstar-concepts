;(()=>{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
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
function nearestCard() {
  const distances = cards.map(card => Math.abs(positionOf(card) - track.scrollLeft))
  return distances.indexOf(Math.min(...distances))
}
function readPosition() {
  markSelected(nearestCard())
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
  const current = nearestCard()
  cards.forEach((card, i) => card.classList.toggle('is-current', i === current))
  clearTimeout(settled)
  settled = setTimeout(readPosition, 140)
}, {passive:true})
track.addEventListener('scrollend', readPosition)
new ResizeObserver(() => goTo(selected, false)).observe(track)
markSelected(0)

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
 const imgs=all('.showcase')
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

// v2: the industry cards unfold in perspective, the figures count up once.
;(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cases = document.querySelector('.cases')
  const cards = [...cases.children]
  const trust = document.querySelector('#trust')
  const stats = trust.querySelector('.numbers')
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
  const digits=[...stats.querySelectorAll('strong')].map(el=>{
    const label=el.textContent
    return {el,label,end:parseInt(label,10)}
  })
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    observer.disconnect()
    const start=performance.now()
    function count(now){
      const p=reduced.matches?1:clamp((now-start)/1350)
      for(const {el,label,end} of digits){
        const value=label.replace(/\d+/,Math.round(end*(1-(1-p)**3)))
        if(el.textContent!==value)el.textContent=value
      }
      if(p<1)requestAnimationFrame(count)
    }
    requestAnimationFrame(count)
  },{rootMargin:'0px 0px -6% 0px'})
  observer.observe(stats)
})()
