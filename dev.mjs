import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
createServer((req,res)=>{
  if (!['/','/index.html'].includes(req.url.split('?')[0])) return res.writeHead(404).end()
  try {
    execFileSync(process.execPath,['build.mjs'])
    const html=readFileSync('dist/index.html')
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html)
  } catch(e) {
    console.error(e)
    res.writeHead(500).end('Documentation build failed. Check the terminal.')
  }
}).listen(4173,'127.0.0.1',()=>console.log('CIDT docs at http://localhost:4173'))
