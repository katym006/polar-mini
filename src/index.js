import './index.css'
import { setupArticles } from './articles.js'
import { setupDiary } from './diary.js'

document.addEventListener('DOMContentLoaded', () => {
  const tabs = [...document.querySelectorAll('[role="tab"]')]
  const diary = setupDiary(document)
  let started = false

  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(index === i))
      tab.tabIndex = index === i ? 0 : -1
      document.getElementById(tab.getAttribute('aria-controls')).hidden = index !== i
    })
    if (focus) tabs[index].focus()
    if (index === 1 && !started) {
      started = true
      diary.refresh()
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i))
    tab.addEventListener('keydown', (event) => {
      const target = { ArrowLeft: 1 - i, ArrowRight: 1 - i, Home: 0, End: 1 }[event.key]
      if (target === undefined) return
      event.preventDefault()
      select(target, true)
    })
  })
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && started) diary.refresh()
  })
  setupArticles(document)
})
