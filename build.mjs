import {render} from './render.mjs'
import { readFileSync as read, writeFileSync as write, copyFileSync } from 'node:fs'

const products = JSON.parse(read('products.json', 'utf8'))
const latest = render(products)
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const gh = 'https://github.com/AshishBytes/'

let cards = ''
let updates = ''
let history = ''
let list = ''
const ids = new Set()

for (const p of products) {
  const { name, accent } = p
  const id = name.toLowerCase()
  const url = gh + name
  if (
    ids.has(id) ||
    !/^Meld[A-Za-z0-9]+$/.test(name) ||
    !/^#[a-f0-9]{6}$/i.test(accent) ||
    !/^[/#][a-z-]+$/.test(p.path) ||
    !p.steps.length
  ) {
    throw Error('Invalid product')
  }
  ids.add(id)

  const icon =
    name === 'MeldHop'
      ? 'M3 12h20m-6-6 6 6-6 6M29 20H9m6-6-6 6 6 6'
      : 'M5 7h22v18H5z M13 12l7 4-7 4z M5 3h22 M5 29h22'

  cards +=
    `<article class="card spotlight" id="${id}" style="--accent:${accent}">` +
      `<div class="card-head">` +
        `<span class="app-icon"><svg viewBox="0 0 32 32" aria-hidden="true" stroke="white" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${icon}"/></svg></span>` +
        `<span class="platform">${escape(p.platform)}</span>` +
      `</div>` +
      `<h3>${name}</h3>` +
      `<p class="card-summary">${escape(p.summary)}</p>` +
      `<div class="actions">` +
        `<a class="btn-accent" href="${url + p.path}">${escape(p.action)} <span aria-hidden="true">↗</span></a>` +
        `<a class="btn-link" href="${url}">Source <span aria-hidden="true">↗</span></a>` +
      `</div>` +
      `<details class="card-steps">` +
        `<summary>Getting started</summary>` +
        `<ol>${p.steps.map(s => `<li>${escape(s)}</li>`).join('')}</ol>` +
        `<a class="help-link" href="${url}/issues">Get help <span aria-hidden="true">↗</span></a>` +
      `</details>` +
    `</article>`

  updates +=
    `<div class="release-card spotlight" style="--accent:${accent}">` +
      `<div class="release-head"><h3>${name}</h3><span class="release-tag">GitHub Releases</span></div>` +
      `<div class="release-list" data-product="${name}"><p class="release-empty">Checking published releases…</p></div>` +
      `<a class="help-link" href="${url}/releases">All releases and notes <span aria-hidden="true">↗</span></a>` +
    `</div>`

  history += `<p class="history-item"><span>${escape(p.old)}</span><span aria-hidden="true">→</span><a href="#${id}">${name}</a></p>`
  list += `- [${name}](${url}) — ${p.summary} ${latest[name]}\n`
}

let html = read('template.html', 'utf8')
for (const [key, value] of Object.entries({ cards, history, updates })) {
  html = html.replace('{{' + key + '}}', () => value)
}

write('dist/index.html', html)
copyFileSync('brand/mark.svg', 'dist/mark.svg')
copyFileSync('products.json', 'dist/registry.json')
write(
  'README.md',
  '# Meld by AshishBytes\n\nIndependent, local-first tools by Ashish Singh. Each project owns its code, releases, permissions and license.\n\n' +
    list +
    '\n[Changelog](CHANGELOG.md) · [Automation](docs/automation.md) · [History and roadmap](docs/history.md) · [Developer guide](docs/guide.md) · [Brand](brand/README.md)\n\nBuild with Node 22 or newer using `node build.mjs` and check with `node --test test.mjs`. Serve dist/ as a static directory. No package installation required.\n'
)
