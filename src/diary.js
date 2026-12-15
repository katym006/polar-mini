const scalePositions = [38, 111.5, 187, 262.5, 338].map((point) => point / 378)
const storagePrefix = 'polar-mini:diary:v1:'

function localDate() {
  const now = new Date()
  const pad = (part) => String(part).padStart(2, '0')
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
}

function setupScale(field) {
  const scale = field.querySelector('.scale')
  const input = scale.querySelector('input')
  const marks = scalePositions.map((position, index) => {
    const mark = scale.ownerDocument.createElement('span')
    mark.className = 'scale-mark'
    mark.textContent = String(index + 1)
    mark.style.left = `${position * 100}%`
    mark.setAttribute('aria-hidden', 'true')
    return mark
  })
  const track = scale.ownerDocument.createElement('span')
  track.className = 'scale-track'
  track.setAttribute('aria-hidden', 'true')
  scale.append(track, ...marks)

  function render() {
    const index = input.valueAsNumber - 1
    scale.style.setProperty('--scale-position', `${scalePositions[index] * 100}%`)
    marks.forEach((mark, markIndex) => mark.classList.toggle('selected', markIndex === index))
  }

  function updateFromPointer(event) {
    const { left, width } = scale.getBoundingClientRect()
    const proportion = (event.clientX - left) / width
    const index = scalePositions.findIndex((position, index) => (
      index === scalePositions.length - 1 || proportion < (position + scalePositions[index + 1]) / 2
    ))
    input.valueAsNumber = index + 1
    render()
  }

  let pressX = 0
  input.addEventListener('input', render)
  scale.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return
    pressX = event.clientX
    if (event.pointerType === 'mouse') {
      event.preventDefault()
      input.focus({ preventScroll: true })
      updateFromPointer(event)
    }
    scale.setPointerCapture(event.pointerId)
  })
  scale.addEventListener('pointermove', (event) => {
    if (!scale.hasPointerCapture(event.pointerId)) return
    if (event.pointerType === 'mouse' || Math.abs(event.clientX - pressX) > 5) updateFromPointer(event)
  })
  scale.addEventListener('pointerup', (event) => {
    if (scale.hasPointerCapture(event.pointerId)) updateFromPointer(event)
  })
  return render
}

export function setupDiary(document) {
  const form = document.getElementById('entry')
  const date = document.getElementById('entry-date')
  const dateDisplay = document.getElementById('date-display')
  const changeDate = document.getElementById('change-date')
  const sleep = document.getElementById('sleep')
  const sleepDown = document.getElementById('sleep-down')
  const sleepUp = document.getElementById('sleep-up')
  const error = document.getElementById('entry-error')
  const confirmation = document.getElementById('entry-saved')
  const scales = [...form.querySelectorAll('[data-scale]')].map(setupScale)
  const fields = [...form.querySelectorAll('input[name]:not([type="date"]), textarea[name]')]

  function renderSleep() {
    sleepDown.disabled = sleep.valueAsNumber <= Number(sleep.min)
    sleepUp.disabled = sleep.valueAsNumber >= Number(sleep.max)
  }

  function stepSleep(delta) {
    const current = Number.isFinite(sleep.valueAsNumber) ? sleep.valueAsNumber : Number(sleep.defaultValue)
    sleep.valueAsNumber = Math.min(Number(sleep.max), Math.max(Number(sleep.min), current + delta))
    renderSleep()
  }

  function openDatePicker() {
    date.focus()
    if (typeof date.showPicker === 'function') date.showPicker()
  }

  function loadDay() {
    dateDisplay.value = date.value.split('-').reverse().join('.')
    error.hidden = true
    let saved = null
    try {
      saved = JSON.parse(window.localStorage.getItem(storagePrefix + date.value))
    } catch {
      // The form still works when storage is disabled or an old record is unreadable.
    }
    for (const field of fields) field.value = saved?.[field.name] ?? field.defaultValue
    scales.forEach((render) => render())
    renderSleep()
  }

  date.value = localDate()
  loadDay()
  date.addEventListener('change', loadDay)
  changeDate.addEventListener('click', openDatePicker)
  sleep.addEventListener('input', renderSleep)
  sleepDown.addEventListener('click', () => stepSleep(-1))
  sleepUp.addEventListener('click', () => stepSleep(1))

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    error.hidden = true
    const entry = Object.fromEntries(new FormData(form))
    try {
      window.localStorage.setItem(storagePrefix + date.value, JSON.stringify(entry))
    } catch {
      error.textContent = 'Не удалось сохранить запись в этом браузере.'
      error.hidden = false
      return
    }
    confirmation.showModal()
  })
}
