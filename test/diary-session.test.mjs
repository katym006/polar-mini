import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const source = await readFile(new URL('../src/diary-session.js', import.meta.url), 'utf8')
const { setupDiaryAccess } = await import('data:text/javascript,' + encodeURIComponent(source))

function page() {
  const elements = Object.fromEntries([
    'entry', 'diary-intro', 'diary-access', 'diary-access-status', 'diary-sign-in', 'diary-session-retry'
  ].map(id => [id, {
    hidden: true,
    focused: false,
    focus() { this.focused = true },
    addEventListener(_type, listener) { this.click = listener }
  }]))
  const submit = { disabled: true }
  elements.entry.querySelector = () => submit
  elements.entry.getAttribute = () => null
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
