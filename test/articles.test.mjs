import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const source = await readFile(new URL('../src/articles.js', import.meta.url), 'utf8')
const { setupArticles } = await import('data:text/javascript,' + encodeURIComponent(source))

function element() {
  return {
    children: [],
    textContent: '',
    append(...items) { this.children.push(...items) },
    replaceChildren() { this.children.length = 0 },
    setAttribute() {},
    removeAttribute() {},
    addEventListener(_name, listener) { this.retry = listener }
  }
}

function page() {
  const list = { ...element(), dataset: { url: '/api/v1/articles' } }
  const status = element()
  const retry = element()
  const elements = { 'articles-list': list, 'articles-status': status, 'articles-retry': retry }
  const document = { getElementById: (id) => elements[id], createElement: element }
  return { document, list, status, retry }
}

test('renders public article links and treats titles as text', async (t) => {
  const { document, list, status, retry } = page()
  const feed = [
    { title: '<script>text only</script>', summary: 'Article summary', audience: 'relative', path: '/articles/9' },
    { title: 'Bad link', path: 'javascript:alert(1)' }
  ]
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(path, '/api/v1/articles')
    assert.equal(options.credentials, 'omit')
    return Response.json(feed)
  })

  await setupArticles(document)

  assert.equal(list.children.length, 1)
  const [label, heading, summary] = list.children[0].children
  assert.equal(label.textContent, 'Для близких')
  assert.equal(heading.children[0].textContent, '<script>text only</script>')
  assert.equal(heading.children[0].href, '/articles/9')
  assert.equal(summary.textContent, 'Article summary')
  assert.equal(status.textContent, '')
  assert.equal(retry.hidden, true)
})

test('shows a retry on failure then an empty state for an empty feed', async (t) => {
  const { document, list, status, retry } = page()
  const stub = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))

  await setupArticles(document)
  assert.match(status.textContent, /Не удалось/)
  assert.equal(retry.hidden, false)

  stub.mock.mockImplementation(async () => Response.json([]))
  await retry.retry()
  assert.match(status.textContent, /Пока нет/)
  assert.equal(list.children.length, 0)
  assert.equal(retry.hidden, true)
})
