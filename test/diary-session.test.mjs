import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const source = await readFile(new URL('../src/diary-session.js', import.meta.url), 'utf8')
const { postDiarySignIn, setupDiaryAccess } = await import('data:text/javascript,' + encodeURIComponent(source))

function page() {
  const elements = Object.fromEntries([
    'entry', 'diary-intro', 'diary-access', 'diary-access-status', 'diary-sign-in', 'diary-session-retry',
    'diary-login', 'diary-email', 'diary-password', 'diary-login-status', 'entry-date'
  ].map(id => [id, {
    hidden: true,
    value: '',
    focused: false,
    focus() { this.focused = true },
    addEventListener(_type, listener) { this.click = listener }
  }]))
  const submit = { disabled: true }
  elements.entry.querySelector = () => submit
  elements.entry.getAttribute = () => null
  const loginSubmit = { disabled: false }
  elements['diary-login'].querySelector = () => loginSubmit
  elements['diary-login'].reset = () => {}
  return { document: { getElementById: (id) => elements[id] }, elements, submit }
}

test('guests see the sign-in prompt and the diary fields remain hidden', async (t) => {
  const { document, elements, submit } = page()
  t.mock.method(globalThis, 'fetch', async (path, opts) => {
    assert.equal(path, '/api/v1/mini_session')
    assert.equal(opts.credentials, 'same-origin')
    assert.equal(opts.cache, 'no-store')
    return Response.json({ error: 'authentication_required' }, { status: 401 })
  })

  const diary = setupDiaryAccess(document)
  assert.equal(elements.entry.hidden, true)
  assert.equal(elements['diary-sign-in'].hidden, true)
  await diary.ready

  assert.equal(elements.entry.hidden, true)
  assert.equal(submit.disabled, true)
  assert.equal(elements['diary-sign-in'].hidden, false)
  assert.equal(elements['diary-access-status'].textContent, 'Войдите, чтобы сделать отметку.')
  elements['diary-sign-in'].click()
  assert.equal(elements['diary-login'].hidden, false)
  assert.equal(elements['diary-email'].focused, true)
  assert.equal(elements.entry.hidden, true)
})

test('an active session unlocks the form and an expired session restores the prompt', async (t) => {
  const { document, elements, submit } = page()
  t.mock.method(globalThis, 'fetch', async () => Response.json({ csrf_token: 'test-token' }))
  const diary = setupDiaryAccess(document)
  await diary.ready

  assert.equal(elements.entry.hidden, false)
  assert.equal(submit.disabled, false)
  assert.equal(elements['diary-intro'].hidden, false)
  assert.equal(elements['diary-access'].hidden, true)

  diary.requireSignIn({ focus: true })
  assert.equal(elements.entry.hidden, true)
  assert.equal(elements['diary-sign-in'].hidden, false)
  assert.equal(elements['diary-sign-in'].focused, true)
})

test('a failed session check keeps the diary hidden and offers retry', async (t) => {
  const { document, elements } = page()
  const response = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))
  const diary = setupDiaryAccess(document)
  await diary.ready

  assert.equal(elements.entry.hidden, true)
  assert.equal(elements['diary-sign-in'].hidden, true)
  assert.equal(elements['diary-session-retry'].hidden, false)

  response.mock.mockImplementation(async () => Response.json({ csrf_token: 'test-token' }))
  await elements['diary-session-retry'].click()
  assert.equal(elements.entry.hidden, false)
})

test('posts the in-app credentials only to the same-origin Rails Devise endpoint', async (t) => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    calls.push([path, options])
    return calls.length === 1 ? new Response('<form>local login</form>') : new Response(null, { status: 303 })
  })

  const response = await postDiarySignIn(' demo@example.test ', 'local-test-password', (html) => {
    assert.match(html, /local login/)
    return 'server-form-token'
  })

  assert.equal(response.status, 303)
  assert.equal(calls.length, 2)
  assert.equal(calls[0][0], '/users/sign_in')
  assert.equal(calls[1][0], '/users/sign_in')
  assert.equal(calls[1][1].method, 'POST')
  assert.equal(calls[1][1].credentials, 'same-origin')
  assert.equal(calls[1][1].redirect, 'manual')
  assert.equal(calls[1][1].body.get('authenticity_token'), 'server-form-token')
  assert.equal(calls[1][1].body.get('user[email]'), 'demo@example.test')
  assert.equal(calls[1][1].body.get('user[password]'), 'local-test-password')
})

test('does not send credentials when Rails did not deliver a form token', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('<html>no form</html>'))

  await assert.rejects(postDiarySignIn('demo@example.test', 'local-test-password', () => null), /Missing Rails form token/)
  assert.equal(fetchMock.mock.callCount(), 1)
})

test('the in-app form keeps the diary hidden for a rejected login, then shows it after success', async (t) => {
  const { document, elements } = page()
  const originalParser = globalThis.DOMParser
  globalThis.DOMParser = class {
    parseFromString() {
      return { querySelector: () => ({ value: 'server-form-token' }) }
    }
  }
  t.after(() => { globalThis.DOMParser = originalParser })
  let authorized = false
  t.mock.method(globalThis, 'fetch', async (path, opts) => {
    if (path === '/api/v1/mini_session') {
      return authorized ? Response.json({ csrf_token: 'authorized-token' }) : new Response(null, { status: 401 })
    }
    assert.equal(path, '/users/sign_in')
    if (opts.method !== 'POST') return new Response('login form')
    authorized = opts.body.get('user[password]') === 'correct-local-password'
    return new Response(null, { status: authorized ? 303 : 422 })
  })
  const diary = setupDiaryAccess(document)
  await diary.ready
  elements['diary-sign-in'].click()

  elements['diary-email'].value = 'demo@example.test'
  elements['diary-password'].value = 'wrong-local-password'
  const event = { preventDefault() {} }
  await elements['diary-login'].click(event)
  assert.equal(elements.entry.hidden, true)
  assert.equal(elements['diary-login'].hidden, false)
  assert.match(elements['diary-login-status'].textContent, /Не удалось войти/)
  assert.equal(elements['diary-password'].value, '')

  elements['diary-password'].value = 'correct-local-password'
  await elements['diary-login'].click(event)
  assert.equal(elements.entry.hidden, false)
  assert.equal(elements['diary-login'].hidden, true)
  assert.equal(elements['entry-date'].focused, true)
})
