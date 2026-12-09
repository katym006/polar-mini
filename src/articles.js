const audienceLabels = {
  patient: 'Для себя',
  relative: 'Для близких',
  both: 'Для всех'
}

export function setupArticles(document) {
  const list = document.getElementById('articles-list')
  const status = document.getElementById('articles-status')
  const retry = document.getElementById('articles-retry')

  async function loadArticles() {
    retry.hidden = true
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
      const cards = data.filter((article) =>
        typeof article?.title === 'string' && /^\/articles\/\d+$/.test(article.path))
      for (const article of cards) {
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
        list.append(card)
      }
      status.textContent = cards.length ? '' : 'Пока нет опубликованных статей.'
    } catch {
      status.textContent = 'Не удалось загрузить статьи. Проверьте, что Polar запущен на порту 3000.'
      retry.hidden = false
    } finally {
      list.removeAttribute('aria-busy')
    }
  }

  retry.addEventListener('click', loadArticles)
  return loadArticles()
}
