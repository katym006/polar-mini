export async function readDiarySession() {
  const response = await fetch('/api/v1/mini_session', {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  })
  if (!response.ok) return { status: response.status }
  const { csrf_token: token } = await response.json()
  return { status: response.status, token }
}

const signInPath = '/users/sign_in'

function parseSignInToken(html) {
  const page = new DOMParser().parseFromString(html, 'text/html')
  return page.querySelector('form[action="/users/sign_in"] input[name="authenticity_token"]')?.value
}

export async function postDiarySignIn(email, password, parseToken = parseSignInToken) {
  const page = await fetch(signInPath, {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Accept: 'text/html' }
  })
  if (!page.ok) throw new Error('Rails sign-in page unavailable')
  const token = parseToken(await page.text())
  if (!token) throw new Error('Missing Rails form token')

  return fetch(signInPath, {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'manual',
    headers: { Accept: 'text/html' },
    body: new URLSearchParams({
      authenticity_token: token,
      'user[email]': email.trim(),
      'user[password]': password
    })
  })
}

export function setupDiaryAccess(document) {
  const form = document.getElementById('entry')
  const intro = document.getElementById('diary-intro')
  const panel = document.getElementById('diary-access')
  const status = document.getElementById('diary-access-status')
  const signIn = document.getElementById('diary-sign-in')
  const retry = document.getElementById('diary-session-retry')
  const login = document.getElementById('diary-login')
  const email = document.getElementById('diary-email')
  const password = document.getElementById('diary-password')
  const loginStatus = document.getElementById('diary-login-status')
  const loginSubmit = login.querySelector('button[type="submit"]')
  let loginExpanded = false
  const submit = form.querySelector('button[type="submit"]')
  let revision = 0

  function show(state) {
    const signedIn = state === 'signed-in'
    form.hidden = !signedIn
    submit.disabled = !signedIn || form.getAttribute('aria-busy') === 'true'
    intro.hidden = !signedIn
    panel.hidden = signedIn
    signIn.hidden = state !== 'guest' || loginExpanded
    login.hidden = state !== 'guest' || !loginExpanded
    retry.hidden = state !== 'error'
    status.textContent = {
      loading: 'Проверяем вход в Polar…',
      guest: 'Войдите, чтобы сделать отметку.',
      error: 'Не удалось проверить вход. Проверьте, что Rails запущен, и попробуйте ещё раз.',
      'signed-in': ''
    }[state]
    return state
  }

  function requireSignIn({ focus = false } = {}) {
    revision += 1
    loginExpanded = false
    loginStatus.textContent = ''
    show('guest')
    if (focus) signIn.focus()
  }

  async function refresh({ showLoading = true } = {}) {
    const current = ++revision
    if (showLoading) show('loading')
    try {
      const session = await readDiarySession()
      if (current !== revision) return
      if (session.status === 401) return show('guest')
      return show(session.token ? 'signed-in' : 'error')
    } catch {
      if (current === revision) return show('error')
    }
  }

  signIn.addEventListener('click', () => {
    loginExpanded = true
    loginStatus.textContent = ''
    show('guest')
    email.focus()
  })

  login.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (loginSubmit.disabled) return

    loginSubmit.disabled = true
    loginStatus.textContent = 'Входим в Polar…'
    try {
      const response = await postDiarySignIn(email.value, password.value)
      if (response.status === 429) {
        loginStatus.textContent = 'Слишком много попыток. Попробуйте чуть позже.'
        return
      }
      if (response.status >= 500) throw new Error('Rails login unavailable')

      // Only a confirmed server session unlocks the diary.
      const state = await refresh({ showLoading: false })
      if (state === 'guest') {
        loginStatus.textContent = 'Не удалось войти. Проверьте почту и пароль.'
        password.focus()
      } else if (state === 'signed-in') {
        loginExpanded = false
        login.reset()
        loginStatus.textContent = ''
        document.getElementById('entry-date').focus()
      }
    } catch {
      loginStatus.textContent = 'Не удалось связаться с Polar. Попробуйте ещё раз.'
    } finally {
      password.value = ''
      loginSubmit.disabled = false
    }
  })

  retry.addEventListener('click', () => refresh())
  return { refresh, requireSignIn, ready: refresh() }
}
