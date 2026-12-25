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
