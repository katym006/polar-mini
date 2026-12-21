const format = (options) => new Intl.DateTimeFormat('ru-RU', options)
const monthName = format({ month: 'long' })
const shortDate = format({ day: '2-digit', month: '2-digit', year: 'numeric' })
const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const fullDate = format({ dateStyle: 'full' })
const number = new Intl.NumberFormat('ru-RU')

export function calendarDays(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return Array.from({ length: offset + days }, (_, i) => i < offset ? null : i - offset + 1)
}

const localDate = (key) => new Date(key + 'T12:00:00')
const dateKey = (year, month, day) => [year, month + 1, day].map(x => String(x).padStart(2, '0')).join('-')
const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(+localDate(value))

export function shiftCalendarMonth(key, offset) {
  const current = localDate(key)
  const target = new Date(current.getFullYear(), current.getMonth() + offset, 1, 12)
  const year = target.getFullYear(), month = target.getMonth()
  const lastDay = calendarDays(year, month).at(-1)
  return dateKey(year, month, Math.min(current.getDate(), lastDay))
}

export async function fetchDiary(fetcher = fetch) {
  const entries = new Map()
  let displayName = ''
  for (let page = 1; page <= 100; page++) {
    const response = await fetcher('/api/v1/mood_entries?page=' + page, {
      method: 'GET', headers: { Accept: 'application/json' },
      credentials: 'same-origin', cache: 'no-store'
    })
    if (response.status === 401 || response.status === 403) return null
    if (!response.ok) throw new Error('Diary unavailable')
    const data = await response.json()
    if (!Array.isArray(data.entries)) throw new Error('Invalid diary response')
    if (page === 1 && typeof data.display_name === 'string') displayName = data.display_name.trim()
    for (const entry of data.entries) {
      if (isDate(entry?.entry_date) && !entries.has(entry.entry_date)) entries.set(entry.entry_date, entry)
    }
    if (data.next_page !== page + 1) break
  }
  return { entries, displayName }
}

export function setupDiary(document) {
  const byId = (id) => document.getElementById(id)
  const panel = byId('diary')
  const title = byId('diary-title')
  const status = byId('diary-status')
  const body = byId('diary-entry')
  const calendar = byId('diary-calendar')
  const days = byId('calendar-days')
  const monthLabel = byId('calendar-month')
  let entries = new Map()
  let date = new Date()
  let selected
  let request = 0

  function element(tag, label, className) {
    const el = document.createElement(tag)
    if (label !== undefined) el.textContent = label
    if (className) el.className = className
    return el
  }

  function showEntry() {
    body.replaceChildren()
    const when = localDate(selected)
    body.append(element('h3', shortDate.format(when), 'entry-date'))
    const entry = entries.get(selected)
    if (!entry) {
      body.append(element('p', 'За этот день пока нет записи.', 'diary-empty'))
      return
    }

    const card = element('article', undefined, 'calendar-entry-card')
    const metrics = element('dl', undefined, 'metrics')
    const scale = entry.scale_max === 5 ? 5 : 10
    const score = (value) => value == null ? '—' : value + '/' + scale
    const hours = entry.sleep_hours == null ? '—' : number.format(entry.sleep_hours) + ' ч'
    for (const [label, value] of [
      ['Настроение', score(entry.mood_level)], ['Энергия', score(entry.energy_level)],
      ['Тревога', score(entry.anxiety_level)], ['Сон', hours]
    ]) {
      const pair = element('div')
      pair.append(element('dt', label), element('dd', value))
      metrics.append(pair)
    }
    body.append(card)
    card.append(metrics)
    if (typeof entry.note === 'string' && entry.note.trim()) card.append(element('p', entry.note, 'entry-note'))
  }

  function renderCalendar() {
    const year = date.getFullYear(), month = date.getMonth()
    const name = monthName.format(date)
    monthLabel.textContent = name[0].toUpperCase() + name.slice(1) + ' ' + year
    days.replaceChildren()
    for (const weekday of weekdays) {
      const label = element('span', weekday)
      label.setAttribute('aria-hidden', 'true')
      days.append(label)
    }
    for (const day of calendarDays(year, month)) {
      if (day === null) {
        days.append(element('span'))
        continue
      }
      const key = dateKey(year, month, day)
      const button = element('button', String(day))
      button.type = 'button'
      button.setAttribute('aria-label', fullDate.format(localDate(key)) + (entries.has(key) ? ', есть запись' : ''))
      if (key === selected) button.setAttribute('aria-current', 'date')
      button.classList.toggle('has-entry', entries.has(key))
      button.addEventListener('click', () => {
        selected = key
        date = localDate(selected)
        days.querySelector('[aria-current="date"]')?.removeAttribute('aria-current')
        button.setAttribute('aria-current', 'date')
        showEntry()
      })
      days.append(button)
    }
  }

  function moveMonth(offset) {
    selected = shiftCalendarMonth(selected, offset)
    date = localDate(selected)
    showEntry()
    renderCalendar()
  }

  byId('month-prev').addEventListener('click', () => moveMonth(-1))
  byId('month-next').addEventListener('click', () => moveMonth(1))

  async function refresh() {
    const stamp = ++request
    entries = new Map()
    body.replaceChildren()
    days.replaceChildren()
    title.textContent = 'Дневник'
    calendar.hidden = true
    panel.setAttribute('aria-busy', 'true')
    status.textContent = 'Загружаем записи…'
    try {
      const data = await fetchDiary()
      if (stamp !== request) return
      if (!data) {
        status.textContent = 'Записи доступны только в вашей активной сессии Polar.'
        return
      }
      entries = data.entries
      if (data.displayName) title.replaceChildren(document.createTextNode('Добрый день,'), document.createElement('br'), document.createTextNode(data.displayName + '!'))
      selected = [...entries.keys()].sort().at(-1)
      date = selected ? localDate(selected) : new Date()
      selected ??= dateKey(date.getFullYear(), date.getMonth(), date.getDate())
      status.textContent = ''
      showEntry()
      renderCalendar()
      calendar.hidden = false
    } catch {
      if (stamp === request) status.textContent = 'Не удалось загрузить записи. Обновите страницу, чтобы повторить.'
    } finally {
      if (stamp === request) panel.removeAttribute('aria-busy')
    }
  }

  return { refresh }
}
