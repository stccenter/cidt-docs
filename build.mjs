import {createHash} from 'node:crypto'
import {imageSize} from 'image-size'
import fs from 'node:fs'
import MarkdownIt from 'markdown-it'
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const md=new MarkdownIt()
const pages=JSON.parse(read('navigation.json'))
const redirects=JSON.parse(read('redirects.json'))
const ids=new Set(pages.map(p=>p.id))
if(ids.size!==pages.length)throw Error('Duplicate ID')
// Recreate generated output so removed assets cannot survive a local build.
fs.rmSync('dist',{recursive:true,force:true})
// Publish only assets referenced by the public documentation.
fs.mkdirSync('dist/assets',{recursive:true})
function publish(name,bytes){
 const hash=createHash('sha256').update(bytes).digest('hex').slice(0,20)
 const url='assets/'+hash+'-'+name
 fs.writeFileSync('dist/'+url,bytes)
 return url
}
let overviewImage
function poster(file,page){
 const bytes=fs.readFileSync('docs/'+file)
 const {width,height}=imageSize(bytes)
 const url=publish(file.slice('assets/'.length),bytes)
 if(page==='overview')overviewImage=url
 const priority=page==='overview'?'fetchpriority="high"':'loading="lazy"'
 return `class="poster" tabindex="0" role="button" aria-label="Enlarge image" width="${width}" height="${height}" ${priority} src="${url}"`
}
for(const p of pages){
 const raw=read('docs/'+p.id+'.md')
 if(!raw.startsWith('# '))throw Error(p.id)
 p.html=md.render(raw).replace(/src="(assets\/[^"]+\.(png|svg|webp|jpg|jpeg))"/g,(_,file)=>poster(file,p.id)).replace(/href="([\w-]+)\.md(?:#([^"]+))?"/g,(_,id,anchor)=>{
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
const preloads=[]
const fonts = [['inter','Inter','100 900'],['manrope','Manrope','200 800'],['source-code-pro','Source Code Pro','200 900']].map(([id,family,weight])=>{
 const file = fs.readFileSync('node_modules/@fontsource-variable/'+id+'/files/'+id+'-latin-wght-normal.woff2')
 const url=publish(id+'.woff2',file)
 preloads.push(`<link rel="preload" href="${url}" as="font" type="font/woff2" crossorigin>`)
 return `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(${url}) format('woff2')}`
}).join('\n')
const brand=name=>publish(name,fs.readFileSync('docs/assets/'+name))
// Keep the overview and navigation available before the other articles download.
const initial=pages.map(p=>p.id==='overview'?p:{id:p.id,title:p.title,group:p.group})
const articles=pages.filter(p=>p.id!=='overview')
const bundle=publish('articles.js',Buffer.from('installArticles('+JSON.stringify(articles)+')'))
fs.writeFileSync('dist/index.html',read('template.html').replace('/*ARTICLES*/',bundle).replace('/*PRELOADS*/',preloads.join('\n')).replace('/*OVERVIEW_IMAGE*/',overviewImage||'').replace('/*ICON_SVG*/',brand('cidt-icon.svg')).replace('/*LOGO_SVG*/',brand('cidt-logo.svg')).replace('/*LOGO_PNG*/',brand('cidt-logo.png')).replace('/*LOCAL_FONTS*/',fonts).replace('/*REDIRECTS*/',()=>JSON.stringify(redirects)).replace('/*PAGES*/',()=>JSON.stringify(initial).replace(/</g,'\\u003c')))
console.log('Validated and built',pages.length,'pages')
