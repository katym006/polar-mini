const featured = ['/articles/sleep-and-bipolar', '/articles/early-signs']
const batchSize = 2
const articlePath = /^\/articles\/[a-z0-9][a-z0-9_-]*$/i
const coverPath = /^\/(?:assets|uploads)\/(?!.*(?:\.\.|\\))[-a-z0-9_./%]+\.(?:avif|gif|jpe?g|png|webp)$/i
const audienceLabels = { patient: 'Для себя', relative: 'Для близких', both: 'Для всех' }

function articleCard(document, article) {
  const element = (tag, cls, label) => {
    const node = document.createElement(tag)
    node.className = cls
    if (label !== undefined) node.textContent = label
    return node
  }
  const card = element('li', 'article-card')
  if (typeof article.cover_url === 'string' && coverPath.test(article.cover_url)) {
    const cover = element('img', 'article-card__cover')
    cover.src = article.cover_url
    cover.alt = ''
    cover.loading = 'lazy'
    card.append(cover)
  }
  const tags = Array.isArray(article.tags)
    ? article.tags.filter(tag => typeof tag === 'string' && tag.trim())
    : [audienceLabels[article.audience]].filter(Boolean)
  if (tags.length) {
    const row = element('div', 'article-card__tags')
    row.append(...tags.map(tag => element('span', 'article-card__tag', tag)))
    card.append(row)
  }
  const title = element('h2', 'article-card__title', article.title)
  card.append(title)
  if (typeof article.summary === 'string' && article.summary.length) {
    card.append(element('p', 'article-card__summary', article.summary))
  }
  const link = element('a', 'button button--secondary', 'Читать')
  link.href = article.path
  link.setAttribute('aria-label', 'Читать: ' + article.title)
  card.append(link)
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
    const entries = articles.slice(shown, shown + batchSize).map((article) => articleCard(document, article))
    if (!entries.length) return
    list.append(...entries.map(({ card }) => card))
    shown += entries.length
    if (focusNew) entries[0].link.focus()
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
          !articlePath.test(article.path) || seen.has(article.path)) return false
        seen.add(article.path)
        return true
      })
      const priority = (article) => {
        const rank = featured.indexOf(article.path)
        return rank === -1 ? featured.length : rank
      }
      articles.sort((a, b) => priority(a) - priority(b))
      appendBatch(false)
      status.textContent = articles.length ? '' : 'Пока нет опубликованных статей.'
    } catch {
      status.textContent = 'Не удалось загрузить статьи.'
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
