import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import assert from 'node:assert/strict'
const source = await readFile(new URL('../src/diary.js', import.meta.url), 'utf8')
const { calendarDays, shiftCalendarMonth, fetchDiary, setupDiary } = await import('data:text/javascript,' + encodeURIComponent(source))

test('calendar starts on Monday and handles leap days', () => {
  assert.deepEqual(calendarDays(2026, 11).slice(0, 3), [null, 1, 2])
  assert.equal(calendarDays(2024, 1).at(-1), 29)
  assert.equal(calendarDays(2025, 1).at(-1), 28)
})

test('loads only the private GET feed, including older pages', async () => {
  const calls = []
  const result = await fetchDiary(async (url, options) => {
    calls.push({url, options})
    assert.equal(options.method, 'GET')
    assert.equal(options.credentials, 'same-origin')
    assert.equal(options.cache, 'no-store')
    const first = calls.length === 1
    return Response.json({
      display_name: 'Тест',
      entries: [{ entry_date: first ? '2026-12-07' : '2026-11-29' }],
      next_page: first ? 2 : null
    })
  })
  assert.deepEqual(calls.map(x => x.url), ['/api/v1/mood_entries?page=1', '/api/v1/mood_entries?page=2'])
  assert.deepEqual([...result.entries.keys()], ['2026-12-07', '2026-11-29'])
})

test('does not return previously fetched data after session expires', async () => {
  let page = 0
  assert.equal(await fetchDiary(async () => ++page === 1
    ? Response.json({ entries: [{ entry_date: '2026-12-07' }], next_page: 2 })
    : new Response(null, { status: 401 })), null)
})

test('mini exposes no sign-in or diary creation form', async () => {
  const html = await readFile(new URL('../src/index.html', import.meta.url), 'utf8')
  assert.doesNotMatch(html, /<form|sign_in|Сохранить запись|Войти/i)
})

test('month navigation keeps the selected day or uses the final day of a shorter month', () => {
  assert.equal(shiftCalendarMonth('2026-12-21', 1), '2027-01-21')
  assert.equal(shiftCalendarMonth('2026-03-31', -1), '2026-02-28')
  assert.equal(shiftCalendarMonth('2024-01-31', 1), '2024-02-29')
})

test('the date grid precedes the read-only entry panel', async () => {
  const html = await readFile(new URL('../src/index.html', import.meta.url), 'utf8')
  assert.ok(html.indexOf('id="calendar-days"') < html.indexOf('id="diary-entry"'))
})

test('selecting calendar days updates the date and entry without a write', async (t) => {
  function element(tag) {
    const attrs = new Map()
    return {
      tag, attrs, children: [], classList: { toggle(_name, enabled) { this.marked = enabled } },
      append(...children) { this.children.push(...children) },
      replaceChildren() { this.children = [] },
      setAttribute(key, value) { attrs.set(key, value) },
      removeAttribute(key) { attrs.delete(key) },
      querySelector() { return this.children.find(child => child.attrs.get('aria-current') === 'date') },
      addEventListener(_type, listener) { this.click = listener }
    }
  }
  const ids = ['diary', 'diary-title', 'diary-status', 'diary-entry', 'diary-calendar',
    'calendar-days', 'calendar-month', 'month-prev', 'month-next']
  const nodes = Object.fromEntries(ids.map(id => [id, element('div')]))
  const doc = { getElementById: id => nodes[id], createElement: element }
  const fetcher = t.mock.method(globalThis, 'fetch', async () => Response.json({
    entries: [{ entry_date: '2026-12-07', note: 'Example only' }]
  }))
  const diary = setupDiary(doc)
  await diary.refresh()
  assert.equal(nodes['diary-calendar'].hidden, false)
  const days = nodes['calendar-days']
  const entry = nodes['diary-entry']
  assert.equal(days.querySelector().textContent, '7')
  assert.equal(days.querySelector().classList.marked, true)
  assert.equal(entry.children[0].textContent, '07.12.2026')
  assert.equal(entry.children[1].children.at(-1).textContent, 'Example only')
  days.children.find(day => day.tag === 'button' && day.textContent === '8').click()
  assert.equal(days.querySelector().textContent, '8')
  assert.equal(entry.children[0].textContent, '08.12.2026')
  assert.equal(entry.children[1].className, 'diary-empty')
  nodes['month-next'].click()
  assert.equal(entry.children[0].textContent, '08.01.2027')
  assert.equal(fetcher.mock.callCount(), 1)
})
