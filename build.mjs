import fs from 'node:fs'
import MarkdownIt from 'markdown-it'
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const md=new MarkdownIt()
const pages=JSON.parse(read('navigation.json'))
const ids=new Set(pages.map(p=>p.id))
if(ids.size!==pages.length)throw Error('Duplicate ID')
for(const p of pages){
 const raw=read('docs/'+p.id+'.md')
 if(!raw.startsWith('# '))throw Error(p.id)
 p.html=md.render(raw).replace(/href="([^"]+)\.md"/g,(_,id)=>{
 if(!ids.has(id))throw Error(id)
 return 'href="#'+id+'"'
 }).replace(/<table>[\s\S]*?<\/table>/g,t=>'<div class="scroll">'+t+'</div>')
 .replace(/<p><strong>Machines<\/strong>.*?Omniverse<\/p>/,'<div class="flow">'+['Machines|OS metrics','Prometheus|10 s scrapes','Python ETL|5 min batches','PostgreSQL|Stored history','Omniverse|Scene update'].map(x=>'<div><b>'+x.split('|')[0]+'</b>'+x.split('|')[1]+'</div>').join('')+'</div>')
 p.text=raw.replace(/[#*|]/g,'').replace(/\s+/g,' ')
}
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',read('template.html').replace('/*PAGES*/',()=>JSON.stringify(pages).replace(/</g,'\\u003c')))
console.log('Validated and built',pages.length,'pages')
