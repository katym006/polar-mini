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
    focus() { this.focused = true },
    addEventListener(_name, listener) { this.retry = listener }
  }
}

function page() {
  const list = { ...element(), dataset: { url: '/api/v1/articles' } }
  const status = element()
  const retry = element()
  const more = element()
  const elements = { 'articles-list': list, 'articles-status': status, 'articles-retry': retry, 'articles-more': more }
  const document = { getElementById: (id) => elements[id], createElement: element }
  return { document, list, status, retry, more }
}

test('renders public article links and treats titles as text', async (t) => {
  const { document, list, status, retry, more } = page()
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
  const [tags, heading, summary, link] = list.children[0].children
  assert.equal(tags.children[0].textContent, 'Для близких')
  assert.equal(heading.textContent, '<script>text only</script>')
  assert.equal(link.href, '/articles/9')
  assert.equal(summary.textContent, 'Article summary')
  assert.equal(status.textContent, '')
  assert.equal(retry.hidden, true)
  assert.equal(more.hidden, true)
})

test('shows a retry on failure then an empty state for an empty feed', async (t) => {
  const { document, list, status, retry, more } = page()
  const stub = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))

  await setupArticles(document)
  assert.match(status.textContent, /Не удалось/)
  assert.equal(retry.hidden, false)
  assert.equal(more.hidden, true)

  stub.mock.mockImplementation(async () => Response.json([]))
  await retry.retry()
  assert.match(status.textContent, /Пока нет/)
  assert.equal(list.children.length, 0)
  assert.equal(retry.hidden, true)
  assert.equal(more.hidden, true)
})


test('reveals cards in groups of two until exhausted without fetching again', async (t) => {
  const { document, list, status, more } = page()
  const feed = Array.from({ length: 8 }, (_, i) => ({
    title: `Article ${i + 1}`,
    path: `/articles/${i + 1}`
  }))
  const stub = t.mock.method(globalThis, 'fetch', async () => Response.json([
    ...feed.slice(0, 3), feed[0], ...feed.slice(3)
  ]))
  const links = () => list.children.map((card) => card.children.at(-1))

  await setupArticles(document)
  assert.deepEqual(links().map((link) => link.href), ['/articles/1', '/articles/2'])
  assert.equal(more.hidden, false)
  assert.equal(links().some((link) => link.focused), false)

  more.retry()
  assert.equal(links().length, 4)
  assert.equal(more.hidden, false)
  assert.equal(links()[2].focused, true)
  assert.equal(status.textContent, '')

  more.retry()
  assert.equal(links().length, 6)
  more.retry()
  assert.deepEqual(links().map((link) => link.href), feed.map((article) => article.path))
  assert.equal(more.hidden, true)
  assert.equal(links()[6].focused, true)

  more.retry()
  assert.equal(links().length, 8)
  assert.equal(stub.mock.callCount(), 1)
})
