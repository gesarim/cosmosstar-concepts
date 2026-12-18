(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const en=document.documentElement.lang==='en', motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
const header=$('header'),menu=$('#menu'),dlg=$('dialog')
function toggle(on){header.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggle(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
all('.tile[data-info]').forEach(tile=>{
 if(!tile.dataset.info)return
 function show(){dlg.querySelector('h2').textContent=tile.querySelector('h3').textContent;dlg.querySelector('p').textContent=tile.dataset.info;dlg.showModal();reveal(dlg)}
 tile.onclick=e=>{e.preventDefault();show()}
 all('a[href="#'+tile.id+'"]').forEach(a=>a.onclick=e=>{e.preventDefault();show()})
})
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('a,button'))dlg.close()}
const ease='cubic-bezier(.16,1,.3,1)'
function reveal(el,delay=0,dist=48){
 if(motion)el.animate([{opacity:0,transform:'translateY('+dist+'px)',filter:'blur(6px)'},{opacity:1,transform:'translateY(0)',filter:'blur(0px)'}],{duration:940,delay,easing:ease,fill:'backwards'})
}
function lines(){
 let h=$('h1')
 h.innerHTML=h.innerHTML.split('<br>').map((l,i)=>'<span style="display:inline-block">'+l+'</span>').join('<br>')
 all('h1 span').forEach((el,i)=>reveal(el,i*75,36))
 reveal($('.copy p'),170,20)
}
lines()
const watch=new IntersectionObserver(items=>items.forEach(item=>{
 if(!item.isIntersecting)return
 let el=item.target
 reveal(el,el.dataset.delay||0)
 watch.unobserve(el)
}),{rootMargin:'0px 0px -4% 0px'})
all('section:not(#home) h2,.grid>*,.lead,form,#faq details').forEach(el=>{
 if(el.parentElement.matches('.grid')&&innerWidth>760)el.dataset.delay=String([...el.parentElement.children].indexOf(el)%3*90)
 watch.observe(el)
})
const intro=$('.intro'),visual=$('.visual'),paper=all('.paper'),art=all('.art')
let ticking=false
function scroll(){
 ticking=false
 header.classList.toggle('scrolled',scrollY>35)
 if(!motion)return
 const vh=innerHeight,vw=innerWidth
 if(scrollY<vh*1.6){
 let t=Math.min(1,scrollY/vh)
 visual.style.translate='0 '+t*vh*.39+'px'
 visual.style.opacity=Math.max(0,1-t*t)
 intro.style.transform='translateY('+t*vh*.16+'px)'
 }
 for(let el of paper){
 let t=Math.max(0,Math.min(1,el.getBoundingClientRect().top/vh))
 let inset=t*t*4
 el.style.clipPath='inset(0 '+inset+'% round '+(inset+2)+'vw)'
 }
 for(let el of art){
 let y=el.getBoundingClientRect().top/vh
 if(y>-.5&&y<1.2)el.style.rotate=(y-.48)*53+'deg'
 }
}
scroll();addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(scroll);ticking=true}},{passive:true})
all('form').forEach(f=>{
 f.querySelectorAll('[placeholder]').forEach(el=>el.setAttribute('aria-label',el.placeholder))
 f.onsubmit=async e=>{
 e.preventDefault()
 let data=new FormData(f),out=f.querySelector('output'),btn=f.querySelector('button')
 const draft=()=>{
 let text=['CosmosStar — '+data.get('kind'),...['name','phone','email','comment'].map(k=>data.get(k)||'')].join('\n')
 out.textContent=en?'CRM unavailable. ':'CRM недоступна. '
 let a=document.createElement('a');a.textContent=en?'Open an email draft ↗':'Открыть заявку в почте ↗';a.href='mailto:marketing@cosmosstar.ru?subject=CosmosStar&body='+encodeURIComponent(text);out.append(a)
 }
 if(!window.crm)return draft()
 btn.disabled=true;out.textContent=en?'Sending…':'Отправляем…'
 try{
 data.append('action','cosmos_lead');data.append('token',crm.token)
 let response=await fetch(crm.url,{method:'POST',body:data})
 let result=await response.json()
 if(!result.success)draft()
 else{out.textContent=result.data==='queued'?(en?'Queued for delivery':'Заявка в очереди на отправку'):(en?'Thank you. Request received.':'Спасибо! Заявка принята.');f.reset()}
 }catch{draft()}finally{btn.disabled=false}
 }
})
})()
{
 const link=document.createElement('a')
 link.className='mobile-cta';link.href='#cta'
 link.textContent=document.documentElement.lang==='ru'?'Обсудить проект ↗':'Let’s talk ↗'
 document.querySelector('nav').append(link)
}
;(()=>{
 const panel=document.querySelector('.diagram'),svg=panel.querySelector('svg')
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
   let t=Math.max(0,(now-start)/820)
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
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{
   window.scrollBy({top:middle(rows[i])-focusLine(),behavior:reduced.matches?'instant':'smooth'})
 }))
 addEventListener('scroll',queue,{passive:true})
 addEventListener('resize',queue)
 addEventListener('pageshow',queue)
 new ResizeObserver(queue).observe(panel.parentNode)
 sync()
})()
