import './index.css'

const endpoint = '/api/v1/mood_entries'
const fieldLabels = {
  entry_date: 'дата',
  mood_level: 'настроение',
  energy_level: 'энергия',
  sleep_hours: 'сон'
}

function localDate() {
  const now = new Date()
  const pad = (part) => String(part).padStart(2, '0')
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
}

async function csrfToken() {
  const response = await fetch('/', { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) throw new Error('Rails page unavailable')
  const document = new DOMParser().parseFromString(await response.text(), 'text/html')
  const token = document.querySelector('meta[name="csrf-token"]')?.content
  if (!token) throw new Error('Rails CSRF token unavailable')
  return token
}

async function sendEntry(fields) {
  const response = await fetch(endpoint, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-CSRF-Token': await csrfToken()
    },
    body: JSON.stringify({
      mood_entry: {
        entry_date: fields.get('entry_date'),
        mood_level: Number(fields.get('mood_level')),
        energy_level: Number(fields.get('energy_level')),
        sleep_hours: Number(fields.get('sleep_hours')),
        note: fields.get('note').trim()
      }
    })
  })
  const json = await response.json().catch(() => null)
  return [response.status, json]
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('entry')
  const button = form.querySelector('button')
  const feedback = document.getElementById('feedback')
  const date = document.getElementById('entry-date')
  const signin = document.querySelector('.signin')

  function show(message, state, code) {
    feedback.replaceChildren()
    const line = document.createElement('p')
    line.className = state
    line.textContent = message
    feedback.append(line)
    if (code) {
      const detail = document.createElement('small')
      detail.textContent = `Ответ Rails API: ${code}`
      feedback.append(detail)
    }
  }

  date.value = localDate()
  button.disabled = false
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (button.disabled) return

    button.disabled = true
    button.textContent = 'Сохраняем…'
    form.setAttribute('aria-busy', 'true')
    show('Отправляем запись в Polar…', 'pending')

    try {
      const [code, data] = await sendEntry(new FormData(form))
      if (code === 201 && data?.id) {
        form.reset()
        date.value = localDate()
        show('Запись сохранена. Её уже можно открыть в истории.', 'success', code)
      } else if (code === 401) {
        show('Сначала войдите в Polar, затем вернитесь к трекеру.', 'error', code)
        signin.focus()
      } else if (code === 409) {
        show('Запись за эту дату уже есть. Для демонстрации выберите другую дату.', 'error', code)
      } else if (code === 422) {
        const labels = (data?.fields || []).map((name) => fieldLabels[name]).filter(Boolean)
        show(labels.length ? `Проверьте поля: ${labels.join(', ')}.` : 'Проверьте поля формы.', 'error', code)
      } else if (code === 404) {
        show('Rails не нашёл маршрут записи. Проверьте, что установлен патч Polar-preview.', 'error', code)
      } else if (code === 403) {
        show('Не удалось подтвердить сессию. Обновите страницу и попробуйте ещё раз.', 'error', code)
      } else {
        show('Polar не смог сохранить запись. Проверьте, запущен ли Rails, и попробуйте ещё раз.', 'error', code)
      }
    } catch {
      show('Не удалось связаться с Polar. Откройте страницу через localhost:3000 и проверьте, что Rails запущен.', 'error')
    } finally {
      button.disabled = false
      button.textContent = 'Сохранить запись'
      form.removeAttribute('aria-busy')
    }
  })
})
