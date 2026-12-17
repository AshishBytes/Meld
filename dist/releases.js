function published(rows){
 if(!Array.isArray(rows))throw Error('Invalid release list')
 return rows.filter(r=>!r.draft && typeof r.tag_name==='string' && r.tag_name.length>0 && Number.isFinite(Date.parse(r.published_at)))
  .sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at)).slice(0,3)
  .map(r=>({tag:r.tag_name,date:r.published_at.slice(0,10),preview:!!r.prerelease,assets:r.assets?.filter(a=>a.state==='uploaded').length||0}))
}
async function refresh(el){
 const name=el.dataset.product,key='meld-v1-'+name
 let data
 try{data=JSON.parse(localStorage.getItem(key))}catch{}
 if(!Array.isArray(data?.items)||!(data.time>Date.now()-3600000)){
  try{
   const response=await fetch('https://api.github.com/repos/AshishBytes/'+name+'/releases?per_page=25',{signal:AbortSignal.timeout(7000),credentials:'omit'})
   if(!response.ok)throw Error('GitHub unavailable')
   data={time:Date.now(),items:published(await response.json())}
   try{localStorage.setItem(key,JSON.stringify(data))}catch{}
  }catch{
   if(!Array.isArray(data?.items))return
   el.append('Saved release history')
  }
 }
 if(!data.items.length)el.append('No published releases yet. ')
 for(const r of data.items){
  const line=document.createElement('p'),link=document.createElement('a')
  link.href='https://github.com/AshishBytes/'+name+'/releases/tag/'+encodeURIComponent(r.tag)
  link.textContent=r.tag
  line.append(link,' · '+(r.preview?'Preview':'Stable')+' · '+r.date+' · '+r.assets+' files')
  el.append(line)
 }
}
if(typeof document!=='undefined')document.querySelectorAll('[data-product]').forEach(refresh)
if(typeof module!=='undefined')module.exports={published}
