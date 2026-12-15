const audienceLabels = {
  patient: 'Для себя',
  relative: 'Для близких',
  both: 'Для всех'
}
const batchSize = 2
const featuredTags = ['О\u00a0диагнозе', 'Жизнь с\u00a0БАР', 'Для\u00a0близких']
const featured = [
  {
    titles: ['Почему сон очень важен и как его правильно наладить', 'Почему важен режим сна'],
    title: 'Почему сон\u00a0очень важен\nи\u00a0как\u00a0его правильно наладить',
    summary: 'Расскажем, какие методы наиболее эффективны чтобы\u00a0наладить режим и\u00a0поддерживать его,\nбез\u00a0банальных советов.',
    cover: 'sleepCover'
  },
  {
    titles: ['Как заметить приближение нового эпизода'],
    title: 'Как\u00a0заметить приближение нового эпизода',
    summary: 'Как\u00a0научиться замечать изменения своего состояния, распознавать индивидуальные триггеры и\u00a0вовремя обращаться за\u00a0помощью.',
    cover: 'episodeCover'
  }
]

function articleCard(document, { article, feature }, covers) {
  const card = document.createElement('li')
  card.className = 'article-card'
  const cover = covers[feature?.cover]
  if (cover) {
    const image = document.createElement('img')
    image.className = 'article-cover'
    image.src = cover
    image.alt = ''
    card.append(image)
  }

  const tags = document.createElement('ul')
  tags.className = 'article-tags'
  tags.setAttribute('aria-label', 'Темы публикации')
  for (const tag of feature ? featuredTags : [audienceLabels[article.audience] || 'Polar']) {
    const label = document.createElement('li')
    label.textContent = tag
    tags.append(label)
  }

  const content = document.createElement('div')
  content.className = 'article-content'
  const copy = document.createElement('div')
  copy.className = 'article-copy'
  const title = document.createElement('h2')
  title.textContent = feature?.title ?? article.title
  title.tabIndex = -1
  copy.append(title)
  const summary = feature?.summary ?? article.summary
  if (typeof summary === 'string' && summary.length) {
    const description = document.createElement('p')
    description.textContent = summary
    copy.append(description)
  }
  const read = document.createElement('button')
  read.className = 'button button-secondary article-read'
  read.type = 'button'
  read.disabled = true
  read.textContent = 'Читать'
  read.setAttribute('aria-label', `Читать: ${title.textContent.replace(/\s+/gu, ' ')}`)
  content.append(copy, read)
  card.append(tags, content)
  return { card, title }
}

export function setupArticles(document, covers = {}) {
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
    const entries = batch.map((article) => articleCard(document, article, covers))
    list.append(...entries.map(({ card }) => card))
    shown += entries.length
    if (focusNew) {
      entries[0].title.focus()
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
      const published = data.filter((article) => {
        if (typeof article?.title !== 'string' || typeof article.path !== 'string' ||
          !/^\/articles\/\d+$/.test(article.path) || seen.has(article.path)) return false
        seen.add(article.path)
        return true
      })
      const matches = featured.map((feature) => {
        const article = published.find(({ title }) => feature.titles.includes(title.replace(/\s+/gu, ' ').trim()))
        return { article, feature }
      })
      const lead = matches.some(({ article }) => article) ? matches : []
      const leadPaths = new Set(lead.map(({ article }) => article?.path))
      articles = [...lead, ...published.filter(({ path }) => !leadPaths.has(path)).map((article) => ({ article }))]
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
