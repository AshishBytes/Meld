import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import releases from './dist/releases.js'
test('drafts, previews, asset counts and sorting',()=>{
 const r={published_at:'2026-01-02T00:00:00Z',tag_name:'v1',assets:[{state:'uploaded'},{state:'new'}]}
 const rows=releases.published([r,{...r,draft:true},{...r,published_at:null},{...r,tag_name:'v2-beta',prerelease:true,published_at:'2026-02-01T00:00:00Z'}])
 assert.equal(rows.length,2)
 assert.equal(rows[0].preview,true)
 assert.equal(rows[1].assets,1)
 assert.throws(()=>releases.published({}))
})
test('registry, links and navigation',()=>{
 const html=read('dist/index.html','utf8')
 const products=JSON.parse(read('dist/registry.json'))
 assert.ok(products.length>=2)
 for(const {name} of products){
   assert.ok(html.includes('github.com/AshishBytes/'+name+'/releases'))
   assert.ok(html.includes('id="'+name.toLowerCase()+'"'))
 }
 for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+id+'"'))
 assert.ok(!html.includes('{{'))
})
test('publish workflow enables GitHub Pages during setup',()=>{
 const workflow=read('.github/workflows/pages.yml','utf8')
 assert.match(workflow,/uses: actions\/configure-pages@v5\s+with:\s+enablement: true/)
})
