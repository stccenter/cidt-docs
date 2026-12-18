import fs from 'node:fs'
import MarkdownIt from 'markdown-it'
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const md=new MarkdownIt()
const pages=JSON.parse(read('navigation.json'))
const redirects=JSON.parse(read('redirects.json'))
const ids=new Set(pages.map(p=>p.id))
if(ids.size!==pages.length)throw Error('Duplicate ID')
for(const p of pages){
 const raw=read('docs/'+p.id+'.md')
 if(!raw.startsWith('# '))throw Error(p.id)
 p.html=md.render(raw).replace(/src="(assets\/[^"]+\.(png|jpg|jpeg))"/g,(_,file,ext)=> 'class="poster" tabindex="0" role="button" aria-label="Enlarge image" src="data:image/'+(ext==='jpg'?'jpeg':ext)+';base64,'+fs.readFileSync('docs/'+file).toString('base64')+'"').replace(/href="([^"#]+)\.md(?:#([^"]+))?"/g,(_,id,anchor)=>{
 if(!ids.has(id))throw Error(id)
 return 'href="#'+id+(anchor?'/'+anchor:'')+'"'
 }).replace(/<table>[\s\S]*?<\/table>/g,t=>'<div class="scroll">'+t+'</div>')
 .replace(/<p><strong>Machines<\/strong>.*?Omniverse<\/p>/,'<div class="flow">'+['Machines|OS metrics','Prometheus|Two sources','Independent writers|5 min batches','PostgreSQL|Stored history','Omniverse|Scene update'].map(x=>'<div><b>'+x.split('|')[0]+'</b>'+x.split('|')[1]+'</div>').join('')+'</div>')
 p.text=raw.replace(/[#*|]/g,'').replace(/\s+/g,' ')
}
// Match the heading IDs assigned by the browser.
const routes=new Set(ids)
for(const p of pages){
 const seen=new Map()
 for(const [,title] of p.html.matchAll(/<h[2-6]>(.*?)<\/h[2-6]>/g)){
  const base=title.replace(/<[^>]+>/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')
  const n=seen.get(base)||0
  seen.set(base,n+1)
  routes.add(p.id+'/'+base+(n?'-'+(n+1):''))
 }
}
for(const [from,to] of Object.entries(redirects)){
 if(!routes.has(to)||routes.has(from))throw Error('Invalid redirect '+from+' -> '+to)
}
for(const p of pages){
 for(const [,route] of p.html.matchAll(/href="#([^"]+)"/g)){
  if(!routes.has(route))throw Error(p.id+' links to missing section '+route)
 }
}
const fonts = [['inter','Inter','100 900'],['manrope','Manrope','200 800'],['source-code-pro','Source Code Pro','200 900']].map(([id,family,weight])=>{
 const file = fs.readFileSync('node_modules/@fontsource-variable/'+id+'/files/'+id+'-latin-wght-normal.woff2')
 return `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${file.toString('base64')}) format('woff2')}`
}).join('\n')
const assetData=name=>'data:image/'+(name.endsWith('.svg')?'svg+xml':'png')+';base64,'+fs.readFileSync('docs/assets/'+name).toString('base64')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',read('template.html').replace('/*ICON_SVG*/',assetData('cidt-icon.svg')).replace('/*ICON_PNG*/',assetData('cidt-icon.png')).replace('/*LOGO_SVG*/',assetData('cidt-logo.svg')).replace('/*LOGO_PNG*/',assetData('cidt-logo.png')).replace('/*LOCAL_FONTS*/',fonts).replace('/*REDIRECTS*/',()=>JSON.stringify(redirects)).replace('/*PAGES*/',()=>JSON.stringify(pages).replace(/</g,'\\u003c')))
console.log('Validated and built',pages.length,'pages')
