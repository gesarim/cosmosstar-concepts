(() => {
  const en = document.documentElement.lang === 'en'
  const text = (ru, english) => en ? english : ru
  const comment = document.querySelector('#cta textarea')

  function attachNote(note) {
    if (!comment.value.includes(note)) {
      comment.value = [comment.value.trim(), note].filter(Boolean).join('\n\n')
    }
  }
  document.querySelectorAll('[data-topic]').forEach(link => {
    link.addEventListener('click', () => attachNote(link.dataset.topic))
  })

  const controls = [...document.querySelectorAll('[data-inspect]')]
  function inspect(index) {
    controls.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i))
      document.getElementById(button.getAttribute('aria-controls')).hidden = index !== i
    })
  }
  controls.forEach((button, i) => button.addEventListener('click', () => inspect(i)))
  inspect(0)

  const box = document.querySelector('[data-quiz]')
  const kind = box.dataset.quiz
  const content = box.querySelector('.quiz-content')
  const start = box.querySelector('[data-start]')
  const needs = kind === 'digital'
    ? [text('Сайт','Website'), text('Мобильное приложение','Mobile app'), text('Веб-сервис','Web service'), text('Обмен с 1С','1C integration')]
    : [text('Заказ задерживается между отделами','Orders stall between teams'), text('Сайт или приложение теряет клиентов','A site or app loses customers'), text('Нужно ТЗ для разработки','I need a specification'), text('Много ручных операций','Too much manual work')]
  const questions = [
    {label:kind === 'digital' ? text('Какой продукт проверяем?','Which product should we review?') : text('Что хотите изменить?','What needs to change?'), options:needs},
    {label:text('В какой сфере вы работаете?','Which industry are you in?'), options:[text('Торговля','Retail'),text('Услуги','Services'),text('Логистика','Logistics'),text('Производство','Manufacturing'),text('Строительство','Construction'),text('Другая сфера','Another industry')]},
    {label:text('Какой сайт или продукт посмотреть?','Which site or product should we look at?'), type:'url'},
    {label:text('Сколько сотрудников в компании?','How large is your team?'),options:['1–10','11–50','51–200','201+']},
    {label:kind === 'digital' ? text('Какие материалы уже есть?','What information do you already have?') : text('Есть ли описание процесса?','Is the workflow documented?'),options:kind === 'digital' ? [text('Аналитика продукта','Product analytics'),text('Обращения клиентов','Customer feedback'),text('Оба источника','Both'),text('Пока нет','None yet')] : [text('Есть схема','We have a map'),text('Есть инструкции','We have instructions'),text('Пока только в опыте команды','Only in the team’s experience')]},
    {label:text('Какой бюджет планируете?','What budget do you have in mind?'),options:[text('Пока оцениваем','Still estimating'),text('До 50 000 ₽','Under RUB 50,000'),text('50 000–120 000 ₽','RUB 50,000–120,000'),text('Более 120 000 ₽','Over RUB 120,000')]},
    {label:text('Когда нужен результат?','When do you need the result?'),options:[text('В ближайшие две недели','Within two weeks'),text('В течение месяца','Within a month'),text('В следующем квартале','Next quarter'),text('Пока выбираем дату','Still deciding')]}
  ]
  const answers = Array(questions.length).fill('')
  let step = 0

  function element(tag, value, className) {
    const node = document.createElement(tag)
    if (value) node.textContent = value
    if (className) node.className = className
    return node
  }
  function action(label, handler, secondary = false) {
    const button = element('button', label, secondary ? 'btn ghost' : 'btn primary')
    button.type = 'button'
    button.addEventListener('click', handler)
    return button
  }
  function result() {
    const digital = kind === 'digital' || answers[0] === needs[1]
    const spec = !digital && answers[0] === needs[2]
    const title = digital ? text('Начните с аудита продукта','Start with a product audit')
      : spec ? text('Начните с технического задания','Start with a specification') : text('Начните с аудита процесса','Start with a process audit')
    const summary = digital
      ? text('Выберите один клиентский сценарий. Сопоставим действия пользователя с аналитикой и подготовим план проверки. Аудит — от 30 000 ₽.', 'Choose one customer journey. We can match actions to analytics and plan the review. Audits start at RUB 30,000.')
      : spec ? text('Принесите исходные требования. Уточним интеграции и критерии приёмки, затем оценим работу над ТЗ. От 40 000 ₽.', 'Bring your requirements. We will clarify integrations and acceptance criteria, then estimate the specification. From RUB 40,000.')
        : text('Возьмите один реальный заказ. На бесплатном разборе проследим его маршрут и выберем границы исследования. Подробный аудит — от 40 000 ₽.', 'Bring one real order. In the free review, we trace its journey and agree on the scope. A detailed audit starts at RUB 40,000.')
    const heading = element('h3', title)
    heading.tabIndex = -1
    const note = [title,...questions.map((q,i) => q.label + ' ' + answers[i])].join('\n')
    const buttons = element('div', '', 'actions')
    const link = element('a', text('Приложить к заявке','Attach to enquiry'), 'btn primary')
    link.href = '#cta'
    link.addEventListener('click', () => attachNote(note))
    buttons.append(link, action(text('Изменить ответы','Edit answers'), () => {step = 0; render()}, true))
    content.replaceChildren(heading, element('p', summary), buttons)
    heading.focus({preventScroll:true})
  }
  function render() {
    const question = questions[step]
    const count = element('p', text('Вопрос','Question') + ' ' + (step + 1) + ' / ' + questions.length, 'quiz-count')
    const progress = element('progress')
    progress.max = questions.length
    progress.value = step + 1
    progress.setAttribute('aria-label', count.textContent)
    const label = element('label', question.label)
    label.htmlFor = 'quiz-answer'
    const field = element(question.options ? 'select' : 'input')
    field.id = 'quiz-answer'
    field.required = true
    if (question.options) {
      field.add(new Option(text('Выберите ответ','Choose an answer'),''))
      question.options.forEach(value => field.add(new Option(value,value)))
    } else {
      field.type = 'url'
      field.placeholder = 'https://'
      field.inputMode = 'url'
      field.maxLength = 500
    }
    field.value = answers[step]
    const buttons = element('div','','actions')
    if (step > 0) buttons.append(action(text('Назад','Back'), () => {
      answers[step] = field.value
      step--
      render()
    },true))
    const advance = () => {
      if (field.type === 'url' && field.value && !field.value.includes(':')) field.value = 'https://' + field.value.trim()
      if (!field.reportValidity()) return
      answers[step] = field.value
      if (step === questions.length - 1) return result()
      step++
      render()
    }
    buttons.append(action(step === questions.length - 1 ? text('Получить рекомендацию','See recommendation') : text('Далее','Continue'),advance))
    if (field.tagName === 'INPUT') field.addEventListener('keydown', event => {if(event.key === 'Enter'){event.preventDefault();advance()}})
    content.replaceChildren(count,progress,label,field,buttons)
    field.focus({preventScroll:true})
  }
  start.addEventListener('click', () => {start.hidden = true; content.hidden = false; render()})
})();

// Scroll-linked transitions use untransformed parent bounds and preserve native navigation.
;(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const scene = document.querySelector('.hero-atlas,.model-stage,.product-stage')
  const hero = scene.parentElement
  const bands = [...document.querySelectorAll('#choose,.practice-grid,.scope-board,.report-grid,.digital-price,.case-note')]
  let frame = 0
  function updateScene() {
    frame = 0
    if(preference.matches) return
    const bounds = hero.getBoundingClientRect()
    const positions = bands.map(band=>band.getBoundingClientRect().top)
    const progress = Math.max(0, Math.min(1,-bounds.top / bounds.height))
    scene.style.setProperty('--scene-drift', Math.round(progress * 56) + 'px')
    scene.style.setProperty('--depart',progress.toFixed(3))
    bands.forEach((band,i)=>{
      const t = Math.min(1,Math.max(0,(positions[i]/innerHeight-.48)/.49))
      const remaining = (t*t*(3-2*t)).toFixed(3)
      if(band.style.getPropertyValue('--entry')!==remaining) band.style.setProperty('--entry',remaining)
    })
  }
  function queue(){if(!frame && !preference.matches)frame=requestAnimationFrame(updateScene)}
  addEventListener('scroll',queue,{passive:true})
  addEventListener('resize',queue)
  addEventListener('pageshow',queue)
  preference.addEventListener('change',queue)
  new ResizeObserver(queue).observe(document.querySelector('main'))
  updateScene()
})()

// A continuous deck with the original, individually addressable practice links.
;(() => {
  const section = document.querySelector('#practices')
  if (!section) return
  const deck = section.querySelector('.practice-grid')
  const cards = [...deck.children]
  const [back, next] = section.querySelectorAll('button')
  const small = matchMedia('(max-width:760px)')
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
  function show(index) {
    const n = cards.length
    active = (index+n)%n
    cards.forEach((card,i) => {
      const slot = (i-active+n+n/2)%n-n/2
      card.classList.toggle('outside', Math.abs(slot)>2)
      card.inert = Math.abs(slot)>(small.matches ? 0 : 1)
      card.dataset.slot = slot
      card.style.setProperty('--slot',slot)
    })
    deck.setAttribute('aria-label',(active+1)+' / '+n+' · '+cards[active].querySelector('h3').textContent)
  }
  function followHash(){
    const index = cards.findIndex(card=>'#'+card.id===location.hash)
    if(index>=0) show(index)
  }
  section.classList.add('carousel')
  deck.setAttribute('role','group')
  deck.setAttribute('aria-roledescription',english?'carousel':'карусель')
  show(0)
  followHash()
  addEventListener('hashchange',followHash)
  document.querySelectorAll('a[href^="#practice-"]').forEach(a=>a.addEventListener('click',()=>show(cards.findIndex(c=>c.id===a.hash.slice(1)))))
  small.addEventListener('change',()=>show(active))
  back.onclick=()=>show(active-1)
  next.onclick=()=>show(active+1)
  section.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    show(active+(event.key==='ArrowRight'?1:-1))
    if(deck.contains(event.target)) cards[active].querySelector('a').focus({preventScroll:true})
  })
  let drag, swiped = false
  deck.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return
    swiped=false
    drag={x:e.clientX,y:e.clientY}
    e.target.setPointerCapture(e.pointerId)
  })
  deck.addEventListener('pointercancel',()=>{drag=null})
  deck.addEventListener('pointerup',e=>{
    if(!drag) return
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y
    drag=null
    if(Math.abs(dx)<Math.max(32,Math.abs(dy)*1.3)) return
    swiped=true
    show(active+(dx<0?1:-1))
  })
  deck.addEventListener('click',e=>{
    if(!swiped || !e.detail) return
    e.preventDefault()
    e.stopPropagation()
    swiped=false
  },true)
})()

// Animate the illustration only while the hero is on screen.
;(() => {
  const stage = document.querySelector('.hero-atlas,.model-stage,.product-stage')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const {sin,cos,PI} = Math
  let frame = 0, visible = false, previous = 0, time = 0
  let aimX = 0, aimY = 0, x = 0, y = 0
  const scene = stage.querySelector('img.atlas-object')
  const graph = stage.querySelector('.plot')
  const layers = [...stage.querySelectorAll('.layer')]
  const render = scene ? orbit(scene) : graph ? chart(graph) : model(layers)

  function orbit(image) {
    const canvas = document.createElement('canvas')
    canvas.className = 'atlas-object'
    canvas.setAttribute('aria-hidden','true')
    const ctx = canvas.getContext('2d')
    if(!ctx) return ()=>{}
    const color = getComputedStyle(stage).getPropertyValue('--navy')
    const samples = Array.from({length:145},(_,i)=> {
      const a=i*PI/72
      return {c:cos(a),s:sin(a),a}
    })
    function resize(){
      canvas.width = Math.round(stage.clientWidth*1.14*Math.min(devicePixelRatio,2))
      canvas.height = Math.round(canvas.width*260/360)
      ctx.setTransform(canvas.width/360,0,0,canvas.height/260,canvas.width/2,canvas.height/2)
      ctx.strokeStyle=color
      ctx.lineWidth=.65
    }
    new ResizeObserver(resize).observe(stage)
    resize()
    image.after(canvas)
    return t=>{
      ctx.clearRect(-180,-130,360,260)
      const tilt=.57+.13*sin(t*.71)+y*.17
      const turn=-.23+.24*sin(t*.53)+x*.19
      ctx.beginPath()
      for(let j=0;j<52;j++){
        for(const {a,c,s} of samples){
          const wave=2*a+PI*j/26+t*.36
          const radius=106+33*cos(wave)
          const u=radius*c
          const v=radius*s*sin(tilt)-(44*sin(wave)+27*sin(2*a+t*.82))*cos(tilt)
          const px=u*cos(turn)-v*sin(turn), py=u*sin(turn)+v*cos(turn)
          if(a===0) ctx.moveTo(px,py)
          else ctx.lineTo(px,py)
        }
        ctx.closePath()
      }
      ctx.stroke()
    }
  }

  function chart(plot) {
    const path = plot.querySelector('.signal')
    const point = plot.querySelector('circle')
    const line = document.createElementNS(plot.namespaceURI,'path')
    line.setAttribute('class','scan-line')
    plot.insertBefore(line,point)
    const length = path.getTotalLength()
    return t=>{
      const fraction=.5-.47*cos(t*1.15)
      const pos=path.getPointAtLength(length*fraction)
      point.setAttribute('cx',pos.x)
      point.setAttribute('cy',pos.y)
      line.setAttribute('d','M'+pos.x+' 4V95')
      stage.style.setProperty('--tilt',(-10+5*sin(t*.85)+x*7)+'deg')
      stage.style.setProperty('--lift',(2*sin(t*1.15)+y*2)+'%')
    }
  }

  function model(layers){
    const traces = layers.map(layer=>{
      const path=layer.querySelector('.trace')
      const dot=layer.querySelector('circle').cloneNode()
      dot.setAttribute('class','packet')
      layer.append(dot)
      return {path,dot,length:path.getTotalLength()}
    })
    return t=>traces.forEach(({path,dot,length},i)=>{
      const level=i-1
      const dx=level*(17*sin(t*1.06)+18*x)
      const dy=level*(15*cos(t*1.06)+9*y)+4*sin(t*1.06)
      layers[i].setAttribute('transform','translate('+dx+' '+dy+')')
      const phase=(t*.32+i*.25)%1
      const pos=path.getPointAtLength(phase*length)
      dot.setAttribute('cx',pos.x)
      dot.setAttribute('cy',pos.y)
      dot.setAttribute('r',4*sin(PI*phase))
    })
  }
  function tick(now){
    if(previous && now-previous<1000/45){frame=requestAnimationFrame(tick);return}
    time+=Math.min(.06,(now-previous)/1000)
    previous=now
    x+=(aimX-x)*.12
    y+=(aimY-y)*.12
    render(time)
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    const running=visible && !document.hidden && !reduced.matches
    stage.classList.toggle('running',running)
    if(running && !frame) frame=requestAnimationFrame(tick)
    if(!running){cancelAnimationFrame(frame);frame=0;previous=0}
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(stage)
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',sync)
  stage.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse' || reduced.matches)return
    const box=stage.getBoundingClientRect()
    aimX=(event.clientX-box.left)/box.width*2-1
    aimY=(event.clientY-box.top)/box.height*2-1
  })
  stage.addEventListener('pointerleave',()=>{aimX=aimY=0})
})()

// Draw the handoffs as a detour, then straighten both paths for the automated route.
;(() => {
  const panel = document.querySelector('.scope-board')
  if(!panel)return
  const body = panel.querySelector('.map-body')
  const rows = [...body.querySelectorAll('.map-line')]
  const paths = [...body.querySelectorAll('path')]
  const packets = [...body.querySelectorAll('circle')]
  const buttons = panel.querySelectorAll('[data-map]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let start=0,frame=0,visible=false,from=0,position=0,target=0
  let width, height, margin
  function measure(){
    width=body.clientWidth
    height=paths[0].ownerSVGElement.clientHeight
    margin=(width-rows[0].offsetWidth)/2
    draw(position)
  }
  function draw(fraction){
    position=fraction
    rows.forEach((row,i)=>row.style.translate=(i===1?-1:1)*margin*fraction+'px 0')
    paths.forEach((path,i)=>{
      const offset=margin*(1-fraction)*(i===0?1:-1)
      const x=width/2-offset,end=width/2+offset
      path.setAttribute('d','M'+x+' 0 C'+x+' '+height*.86+' '+end+' '+height*.14+' '+end+' '+height)
    })
  }
  function tick(now){
    const time=(now-start)/1000
    const t=Math.max(0,Math.min(time/.72,1))
    if(position!==target)draw(from+(target-from)*t*t*(3-2*t))
    const phase=(time/(target?3.6:6.4))%1
    const active=phase<.26?0:phase<.66?1:2
    rows.forEach((row,i)=>row.classList.toggle('live',i===active))
    paths.forEach((path,i)=>{
      const step=Math.min(1,Math.max(0,(phase-.08-i*.4)/.31))
      const packet=packets[i]
      packet.style.opacity=step>0 && step<1?1:0
      if(step>0 && step<1){
        const point=path.getPointAtLength(step*path.getTotalLength())
        packet.setAttribute('cx',point.x)
        packet.setAttribute('cy',point.y)
      }
    })
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    if(reduced.matches || !visible || document.hidden){
      draw(target)
      packets.forEach(el=>el.style.opacity=0)
      rows.forEach(el=>el.classList.remove('live'))
      return
    }
    start=performance.now()
    from=position
    frame=requestAnimationFrame(tick)
  }
  buttons.forEach(button=>button.addEventListener('click',()=>{
    const version=button.dataset.map
    if(panel.dataset.version===version)return
    panel.dataset.version=version
    target=version==='after'?1:0
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
    panel.querySelectorAll('[data-before]').forEach(label=>label.textContent=label.dataset[version])
    panel.querySelector('[data-map-label]').textContent=target?'TO-BE':'AS-IS'
    sync()
  }))
  new ResizeObserver(measure).observe(body)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(body)
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  measure()
})()
