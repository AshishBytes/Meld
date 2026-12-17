import {readFileSync,writeFileSync,appendFileSync} from 'node:fs'
const products=JSON.parse(readFileSync('products.json'))
const urls=new Set(['https://ashishbytes.github.io/Meld/'])
const report=['# Meld health · '+new Date().toISOString(),'']
for(const p of products){
 const base='https://github.com/AshishBytes/'+p.name
 urls.add(base)
 if(process.env.WEEKLY==='true'){
  urls.add(base+'/releases')
  urls.add(base+'/issues')
  urls.add(base+p.path)
  urls.add('https://raw.githubusercontent.com/AshishBytes/'+p.name+'/HEAD/meld.json')
 }
}
if(process.env.WEEKLY==='true'){
 for(const [,url] of readFileSync('dist/index.html','utf8').matchAll(/href="(https:\/\/github.com\/AshishBytes\/Meld[^"]*)"/g))urls.add(url)
}
for(const url of urls){
 let status
 for(let i=0;i<2;i++){
  try{
   const res=await fetch(url,{signal:AbortSignal.timeout(12000)})
   status=res.status
   if(res.ok){
    if(url.includes('github.io')&&!(await res.text()).includes('MeldHop'))status='Unexpected page'
    else {if(!res.bodyUsed)await res.body?.cancel();break}
   }
  }catch{status='Unavailable'}
 }
 report.push('- '+status+' · '+url)
 if(!(status>=200&&status<300))process.exitCode=1
}
const result=report.join('\n')+'\n'
writeFileSync('health.md',result)
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,result)
console.log(result)
