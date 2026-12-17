import test from 'node:test'
import assert from 'node:assert/strict'
import {validate,json,collect} from './catalog.mjs'
test('reject unapproved identities and unsafe fields',()=>{
 const p=json('products.json')[0]
 assert.throws(()=>validate(p,'MeldFake'))
 for(const extra of [{summary:'<script>'},{steps:[]},{path:'//example.com'}])assert.throws(()=>validate({...p,...extra},p.name))
})
test('keep history without dead downloads or duplicate releases',()=>{
 const r={id:1,published_at:'2026-12-01',tag_name:'v1-beta',prerelease:true,assets:[{state:'uploaded',name:'app.zip'}]}
 const rows=collect([],[r,{...r,id:2,draft:true}])
 assert.equal(rows.length,1)
 assert.ok(rows[0].preview)
 assert.deepEqual(collect(rows,[r]),rows)
 assert.equal(collect(rows,[])[0].available,false)
 assert.throws(()=>collect(rows,null))
})
