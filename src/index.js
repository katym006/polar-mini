import './index.css'

import { setupArticles } from './articles.js'
import { setupDiary } from './diary.js'
import sleepCover from './assets/sleep.png'
import episodeCover from './assets/episodes.png'

document.addEventListener('DOMContentLoaded', () => {
  const shell = document.querySelector('.shell')
  const links = [...shell.querySelectorAll('.mini-nav a')]
  const sections = links.map((link) => document.querySelector(link.hash))
  let articlesStarted = false

  function showPage() {
    const active = window.location.hash === '#diary' ? 'diary' : 'articles'
    const previous = shell.dataset.page
    shell.dataset.page = active

    for (const [index, section] of sections.entries()) {
      section.hidden = section.id !== active
      if (section.hidden) links[index].removeAttribute('aria-current')
      else links[index].setAttribute('aria-current', 'page')
    }

    if (active === 'articles' && !articlesStarted) {
      articlesStarted = true
      setupArticles(document, { sleepCover, episodeCover })
    }
    if (previous !== active) window.scrollTo(0, 0)
  }

  setupDiary(document)
  showPage()
  window.addEventListener('hashchange', showPage)

  for (const link of links) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      if (shell.dataset.page === link.hash.slice(1)) return
      window.history.pushState(null, '', link.hash)
      showPage()
    })
  }
})
