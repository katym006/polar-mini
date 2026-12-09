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

export function setupDiaryAccess(document) {
  const form = document.getElementById('entry')
  const intro = document.getElementById('diary-intro')
  const panel = document.getElementById('diary-access')
  const status = document.getElementById('diary-access-status')
  const signIn = document.getElementById('diary-sign-in')
  const retry = document.getElementById('diary-session-retry')
  const submit = form.querySelector('button[type="submit"]')
  let revision = 0

  function show(state) {
    const signedIn = state === 'signed-in'
    form.hidden = !signedIn
    submit.disabled = !signedIn || form.getAttribute('aria-busy') === 'true'
    intro.hidden = !signedIn
    panel.hidden = signedIn
    signIn.hidden = state !== 'guest'
    retry.hidden = state !== 'error'
    status.textContent = {
      loading: 'Проверяем вход в Polar…',
      guest: 'Войдите, чтобы сделать отметку.',
      error: 'Не удалось проверить вход. Проверьте, что Rails запущен, и попробуйте ещё раз.',
      'signed-in': ''
    }[state]
  }

  function requireSignIn({ focus = false } = {}) {
    revision += 1
    show('guest')
    if (focus) signIn.focus()
  }

  async function refresh() {
    const current = ++revision
    show('loading')
    try {
      const session = await readDiarySession()
      if (current !== revision) return
      if (session.status === 401) show('guest')
      else show(session.token ? 'signed-in' : 'error')
    } catch {
      if (current === revision) show('error')
    }
  }

  retry.addEventListener('click', refresh)
  return { refresh, requireSignIn, ready: refresh() }
}
