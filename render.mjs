import {json,validate} from './catalog.mjs'
import {writeFileSync} from 'node:fs'
export function render(products){
 const approved=json('approved.json'),archive=json('history.json')
 if(products.map(p=>p.name).join(',')!==approved.join(','))throw Error('Sync approved products first')
 let log='# Meld release history\n\n',profile='',latest={}
 for(const p of products){
  const n=p.name,repo='https://github.com/AshishBytes/'+n
  validate(p,n)
  const rows=archive[n],current=rows.find(r=>r.available)
  const link=r=>repo+'/releases/tag/'+encodeURIComponent(r.tag)
  const label=r=>(r.preview?'Preview ':'Stable ')+r.tag+' · '+r.date
  latest[n]=current?'['+label(current)+']('+link(current)+')':'[Setup guide]('+repo+'#readme)'
  profile+='- ['+n+']('+repo+') — '+p.summary+' '+latest[n]+'\n'
  log+='## '+n+'\n\n'
  if(!rows.length)log+='No published releases yet.\n\n'
  for(const r of rows){
   log+='### '+label(r)+'\n\n'
   if(!r.available){log+='Archived record. This release is no longer listed.\n\n';continue}
   log+='[Release notes]('+link(r)+')\n\n'
   for(const f of r.files)log+='- ['+f.replace(/[^a-zA-Z0-9_.+ -]/g,'_')+']('+repo+'/releases/download/'+encodeURIComponent(r.tag)+'/'+encodeURIComponent(f)+')\n'
   log+='\n'
  }
 }
 writeFileSync('CHANGELOG.md',log)
 writeFileSync('profile.md',profile)
 return latest
}
