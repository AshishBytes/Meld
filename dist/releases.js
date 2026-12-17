function published(rows) {
  if (!Array.isArray(rows)) throw Error('Invalid release list')
  return rows
    .filter(r => !r.draft && typeof r.tag_name === 'string' && r.tag_name.length > 0 && Number.isFinite(Date.parse(r.published_at)))
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
    .slice(0, 3)
    .map(r => ({
      tag: r.tag_name,
      date: r.published_at.slice(0, 10),
      preview: !!r.prerelease,
      assets: r.assets?.filter(a => a.state === 'uploaded').length || 0
    }))
}

function renderRows(el, items, cached) {
  el.textContent = ''
  if (!items.length) {
    const empty = document.createElement('p')
    empty.className = 'release-empty'
    empty.textContent = 'No published releases yet.'
    el.append(empty)
    return
  }
  if (cached) {
    const note = document.createElement('p')
    note.className = 'release-empty'
    note.textContent = 'Saved release history'
    el.append(note)
  }
  for (const r of items) {
    const row = document.createElement('div')
    row.className = 'release-row'
    const link = document.createElement('a')
    link.href = 'https://github.com/AshishBytes/' + el.dataset.product + '/releases/tag/' + encodeURIComponent(r.tag)
    link.textContent = r.tag
    const meta = document.createElement('span')
    meta.className = 'release-meta'
    meta.textContent = (r.preview ? 'Preview' : 'Stable') + ' · ' + r.date + ' · ' + r.assets + ' files'
    row.append(link, meta)
    el.append(row)
  }
}

async function refresh(el) {
  const name = el.dataset.product
  const key = 'meld-v1-' + name
  let data
  try {
    data = JSON.parse(localStorage.getItem(key))
  } catch {}
  let fromCache = false
  if (!Array.isArray(data?.items) || !(data.time > Date.now() - 3600000)) {
    try {
      const response = await fetch('https://api.github.com/repos/AshishBytes/' + name + '/releases?per_page=25', {
        signal: AbortSignal.timeout(7000),
        credentials: 'omit'
      })
      if (!response.ok) throw Error('GitHub unavailable')
      data = { time: Date.now(), items: published(await response.json()) }
      try {
        localStorage.setItem(key, JSON.stringify(data))
      } catch {}
    } catch {
      if (!Array.isArray(data?.items)) {
        el.textContent = ''
        const empty = document.createElement('p')
        empty.className = 'release-empty'
        empty.textContent = 'Release list unavailable offline.'
        el.append(empty)
        return
      }
      fromCache = true
    }
  }
  renderRows(el, data.items, fromCache)
}

function initWorkbench() {
  const tabs = Array.from(document.querySelectorAll('[data-wb-tab]'))
  if (!tabs.length) return
  const activate = tab => {
    const target = tab.dataset.wbTab
    for (const t of tabs) {
      const active = t === tab
      t.classList.toggle('is-active', active)
      t.setAttribute('aria-selected', active ? 'true' : 'false')
    }
    for (const panel of document.querySelectorAll('.wb-panel')) {
      const show = panel.id === 'wb-' + target
      panel.classList.toggle('is-active', show)
      panel.hidden = !show
    }
  }
  for (const tab of tabs) {
    tab.addEventListener('click', () => activate(tab))
    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      const idx = tabs.indexOf(tab)
      const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]
      next.focus()
      activate(next)
    })
  }
}

function initMotion() {
  for (const card of document.querySelectorAll('.spotlight')) {
    card.addEventListener('pointermove', e => {
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', e.clientX - rect.left + 'px')
      card.style.setProperty('--my', e.clientY - rect.top + 'px')
    })
  }

  const sections = document.querySelectorAll('[data-reveal]')
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduced || !('IntersectionObserver' in window)) {
    sections.forEach(s => s.classList.add('is-visible'))
    return
  }
  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    },
    { threshold: 0.12 }
  )
  sections.forEach(s => observer.observe(s))
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-product]').forEach(refresh)
  initWorkbench()
  initMotion()
}

if (typeof module !== 'undefined') module.exports = { published }
