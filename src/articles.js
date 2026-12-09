const audienceLabels = {
  patient: 'Для себя',
  relative: 'Для близких',
  both: 'Для всех'
}
const batchSize = 3

function articleCard(document, article) {
  const card = document.createElement('li')
  const label = document.createElement('span')
  label.className = 'kicker'
  label.textContent = audienceLabels[article.audience] || 'Polar'
  const link = document.createElement('a')
  link.href = article.path
  link.textContent = article.title
  const title = document.createElement('h2')
  title.append(link)
  card.append(label, title)
  if (typeof article.summary === 'string' && article.summary.length) {
    const summary = document.createElement('p')
    summary.textContent = article.summary
    card.append(summary)
  }
  return { card, link }
}

export function setupArticles(document) {
  const list = document.getElementById('articles-list')
  const status = document.getElementById('articles-status')
  const retry = document.getElementById('articles-retry')
  const more = document.getElementById('articles-more')
  let articles = []
  let shown = 0
  let loading = false

  function appendBatch(focusNew) {
    const batch = articles.slice(shown, shown + batchSize)
    if (!batch.length) return
    const entries = batch.map((article) => articleCard(document, article))
    list.append(...entries.map(({ card }) => card))
    shown += entries.length
    if (focusNew) {
      entries[0].link.focus()
      status.textContent = `Показано статей: ${shown} из ${articles.length}.`
    }
    more.hidden = shown >= articles.length
  }

  async function loadArticles() {
    if (loading) return
    loading = true
    retry.hidden = true
    more.hidden = true
    articles = []
    shown = 0
    list.replaceChildren()
    list.setAttribute('aria-busy', 'true')
    status.textContent = 'Загружаем статьи…'
    try {
      const response = await fetch(list.dataset.url, {
        headers: { Accept: 'application/json' },
        credentials: 'omit'
      })
      if (!response.ok) throw new Error('Articles API unavailable')
      const data = await response.json()
      if (!Array.isArray(data)) throw new Error('Expected article cards')
      const seen = new Set()
      articles = data.filter((article) => {
        if (typeof article?.title !== 'string' || typeof article.path !== 'string' ||
          !/^\/articles\/\d+$/.test(article.path) || seen.has(article.path)) return false
        seen.add(article.path)
        return true
      })
      appendBatch(false)
      status.textContent = articles.length ? '' : 'Пока нет опубликованных статей.'
    } catch {
      status.textContent = 'Не удалось загрузить статьи. Проверьте, что Polar запущен на порту 3000.'
      retry.hidden = false
    } finally {
      loading = false
      list.removeAttribute('aria-busy')
    }
  }

  retry.addEventListener('click', loadArticles)
  more.addEventListener('click', () => appendBatch(true))
  return loadArticles()
}
