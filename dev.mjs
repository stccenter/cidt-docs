import {createServer} from 'node:http'
import {readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const types={js:'text/javascript',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2'}
createServer((req,res)=>{
 const path=req.url.split('?')[0]
 try {
   if(/^\/assets\/[a-f0-9]{20}-[a-zA-Z0-9_-]+\.(js|png|webp|jpg|jpeg|svg|woff2)$/.test(path)&&existsSync('dist'+path)){
     const body=readFileSync('dist'+path)
     res.writeHead(200,{'Content-Type':types[path.split('.').pop()],'Cache-Control':'public, max-age=31536000, immutable'})
     return res.end(body)
   }
   if (!['/','/index.html'].includes(path)) return res.writeHead(404).end()
   execFileSync(process.execPath,['build.mjs'])
   const html=readFileSync('dist/index.html')
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html)
 } catch(e) {
   console.error(e)
   res.writeHead(500).end('Documentation build failed. Check the terminal.')
 }
}).listen(4173,'127.0.0.1',()=>console.log('CIDT docs at http://localhost:4173'))
