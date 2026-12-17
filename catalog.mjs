import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {pathToFileURL} from 'node:url'
export const json=p=>JSON.parse(read(p,'utf8'))
const save=(path,data)=>write(path,JSON.stringify(data,null,2)+'\n')
export function validate(p,name){
 if(!/^Meld[A-Za-z0-9]+$/.test(name)||p.name!==name||!/^#[a-f0-9]{6}$/i.test(p.accent)||!/^[/#][a-z-]+$/.test(p.path))throw Error('Invalid product '+name)
 if(!Array.isArray(p.steps)||!p.steps.length)throw Error('Missing steps')
 for(const s of [p.category,p.platform,p.summary,p.action,p.old,...p.steps]){
  if(typeof s!=='string'||!s.trim()||s.length>600||/[<>\r\n\[\]]/.test(s))throw Error('Invalid metadata for '+name)
 }
 return p
}
export function collect(previous,rows){
 if(!Array.isArray(rows))throw Error('Invalid release data')
 const all=new Map(previous.map(r=>[r.id,{...r,available:false}]))
 for(const r of rows){
  if(r.draft||!r.published_at)continue
  if(!Number.isSafeInteger(r.id)||!/^[-a-zA-Z0-9._+]+$/.test(r.tag_name)||!Array.isArray(r.assets))throw Error('Invalid release')
  const files=r.assets.filter(a=>a.state==='uploaded').map(a=>a.name)
  all.set(r.id,{id:r.id,tag:r.tag_name,date:new Date(r.published_at).toISOString().slice(0,10),preview:!!r.prerelease,files,available:true})
 }
 return [...all.values()].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id)
}
async function api(path){
 const res=await fetch('https://api.github.com/repos/AshishBytes/'+path,{signal:AbortSignal.timeout(20000),redirect:'error',headers:process.env.GITHUB_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_TOKEN}:{}})
 if(!res.ok)throw Error(path+' returned '+res.status)
 return res.json()
}
export async function sync(local=false){
 const names=json('approved.json'),products=[],archive=json('history.json')
 if(!names.length||new Set(names.map(n=>n.toLowerCase())).size!==names.length)throw Error('Check approved.json')
 for(const n of names){
  if(!/^Meld[A-Za-z0-9]+$/.test(n))throw Error('Invalid repository')
  const p=local?json('../'+n+'/meld.json'):JSON.parse(Buffer.from((await api(n+'/contents/meld.json')).content,'base64'))
  products.push(validate(p,n))
  let rows=[]
  if(local)rows=json('../'+n+'.json')
  else for(let page=1;;page++){
   const batch=await api(n+'/releases?per_page=100&page='+page)
   if(!Array.isArray(batch))throw Error('Incomplete results')
   rows.push(...batch)
   if(batch.length<100)break
  }
  archive[n]=collect(archive[n]||[],rows)
 }
 save('products.json',products)
 save('history.json',archive)
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)await sync(process.argv.includes('--local'))
