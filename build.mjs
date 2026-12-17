import {readFileSync as read,writeFileSync as write,copyFileSync} from 'node:fs'
const products=JSON.parse(read('products.json'))
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const gh='https://github.com/AshishBytes/'
let cards='',updates='',history='',list=''
const ids=new Set()
for(const p of products){
 const {name,accent}=p,id=name.toLowerCase(),url=gh+name
 if(ids.has(id)||!/^Meld[A-Za-z0-9]+$/.test(name)||!/^#[a-f0-9]{6}$/i.test(accent)||!/^[/#][a-z-]+$/.test(p.path)||!p.steps.length)throw Error('Invalid product')
 ids.add(id)
 const icon=name==='MeldHop'?'M3 12h20m-6-6 6 6-6 6M29 20H9m6-6-6 6 6 6':'M5 7h22v18H5z M13 12l7 4-7 4z M5 3h22 M5 29h22'
 cards+='<article id="'+id+'" style="--accent:'+accent+'"><div class="iconrow"><svg viewBox="0 0 32 32" aria-hidden="true" stroke="white" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+icon+'"/></svg><small>'+escape(p.platform)+'</small></div><h3>'+name+'</h3><p>'+escape(p.summary)+'</p><div class="actions"><a class="pill" href="'+url+p.path+'">'+escape(p.action)+' ↗</a><a href="'+url+'">Source ↗</a></div><details><summary>Getting started</summary><ol>'+p.steps.map(s=>'<li>'+escape(s)+'</li>').join('')+'</ol><a href="'+url+'/issues">Get help ↗</a></details></article>'
 updates+='<div><h3>'+name+'</h3><div data-product="'+name+'"></div><a href="'+url+'/releases">All releases and notes ↗</a></div>'
 history+='<p>'+escape(p.old)+' → <a href="#'+id+'">'+name+'</a></p>'
 list+='- ['+name+']('+url+') — '+p.summary+' [Releases]('+url+'/releases)\n'
}
let wave='<svg viewBox="0 0 680 480" fill="none" stroke-width="1.7">'
for(let i=0;i<92;i++){
 const t=i/91
 wave+='<path stroke="hsl('+Math.round(216+54*t)+' 88% 60%)" d="M'+Math.round(35+110*t)+' '+Math.round(303-170*t)+' C240 '+Math.round(460-530*t)+' 255 '+Math.round(-245+790*t)+' 430 '+Math.round(170+145*t)+' S'+Math.round(715-190*t)+' '+Math.round(405-530*t)+' '+Math.round(625-135*t)+' '+Math.round(150-110*t)+'"/>'
}
wave+='</svg>'
let html=read('template.html','utf8')
for(const [key,value] of Object.entries({cards,history,updates,wave}))html=html.replace('{{'+key+'}}',()=>value)
write('dist/index.html',html)
copyFileSync('brand/mark.svg','dist/mark.svg')
copyFileSync('products.json','dist/registry.json')
write('README.md','# Meld by AshishBytes\n\nIndependent, local-first tools by Ashish Singh. Each project owns its code, releases, permissions and license.\n\n'+list+'\n[History and roadmap](docs/history.md) · [Developer guide](docs/guide.md) · [Brand](brand/README.md)\n\nBuild with Node 22 or newer using `node build.mjs` and check with `node --test test.mjs`. Serve dist/ as a static directory. No package installation required.\n')
