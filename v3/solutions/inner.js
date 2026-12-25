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

  const mapButtons = document.querySelectorAll('[data-map]')
  mapButtons.forEach(button => button.addEventListener('click', () => {
    const state = button.dataset.map
    mapButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)))
    document.querySelectorAll('[data-before]').forEach(item => { item.textContent = item.dataset[state] })
    document.querySelector('[data-map-label]').textContent = state === 'after' ? 'TO-BE' : 'AS-IS'
    const map = document.querySelector('.map-body')
    map.classList.remove('changed')
    requestAnimationFrame(() => requestAnimationFrame(() => map.classList.add('changed')))
  }))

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

// Let each section introduce its content as it enters the viewport.
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      observer.unobserve(entry.target)
      if (!preference.matches) entry.target.animate([
        {opacity:.25, transform:'translateY(18px)'},
        {opacity:1, transform:'translateY(0)'}
      ], {duration:520, easing:'cubic-bezier(.16,1,.3,1)'})
    }
  }, {threshold:.08})
  document.querySelectorAll('.band>h2,.practice-grid article,.report-grid article,.process-list li,.device,.case-metric').forEach(node => observer.observe(node))
  const scene = document.querySelector('.hero-atlas,.model-stage,.product-stage')
  const hero = scene.parentElement
  let frame = 0
  function updateScene() {
    frame = 0
    const bounds = hero.getBoundingClientRect()
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return
    const progress = Math.max(0, -bounds.top / bounds.height)
    scene.style.setProperty('--scene-drift', Math.round(progress * 48) + 'px')
  }
  window.addEventListener('scroll', () => {
    if (!frame && !preference.matches && innerWidth > 760) frame = requestAnimationFrame(updateScene)
  }, {passive:true})
})()
