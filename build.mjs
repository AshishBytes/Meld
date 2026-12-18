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
      ? '<svg viewBox="0 0 128 128" aria-hidden="true" fill="none"><path d="M64 78L103 37V94" stroke="rgba(255,255,255,0.65)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 94V37L64 78" stroke="white" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="78" r="5" fill="white"/></svg>'
      : '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none"><path d="M13 48V14H21L32 30.5L43 14H51V24.5L43 30V25.5L32 42L21 25.5V48H13Z" fill="white"/><path d="M43 35L51 29.5V48H43V35Z" fill="rgba(255,255,255,0.75)"/><rect x="13" y="52" width="38" height="3.5" rx="1.75" fill="rgba(255,255,255,0.75)"/></svg>'

  cards +=
    `<article class="card spotlight" id="${id}" style="--accent:${accent}">` +
      `<div class="card-head">` +
        `<span class="app-icon">${icon}</span>` +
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
write('README.md', `<div align="center">

<img src="brand/mark.svg" alt="" width="72">

# Meld by AshishBytes

**Move a recording from your phone to your PC. Turn it into a captioned short.**

[Visit Meld](https://ashishbytes.github.io/Meld/) · [Release history](CHANGELOG.md) · [Roadmap](docs/history.md)

</div>

## Choose a tool

${list}
Each app has its own installation, permissions, releases and license. You can use either on its own.

## From phone to finished clip

1. Connect Android and Windows to the same Wi-Fi network or hotspot. Pair them in MeldHop.
2. Share a recording to MeldHop on Android. Wait for **Delivered**, then open the saved folder on Windows.
3. Select the recording in MeldCut, review the cuts and captions, and play the exported video before publishing.

Already have the file on your PC? Start with [MeldCut setup](https://github.com/AshishBytes/MeldCut#windows-quick-start).

## Maintain the catalogue

This repository builds the [Meld website](dist/) and the project list on [Ashish’s GitHub profile](https://github.com/AshishBytes). The app repositories host their own downloads.

Use Node.js 22 or newer. The build reads the checked-in catalogue and needs no package installation.

\`\`\`sh
node build.mjs
node --test test.mjs automation.test.mjs
\`\`\`

Edit [the generator](build.mjs) to change this README. The next build replaces direct edits.

[Developer guide](docs/guide.md) · [Catalogue automation](docs/automation.md) · [Brand assets](brand/README.md)
`)
