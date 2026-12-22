const http=require('node:http'), fs=require('node:fs'), path=require('node:path')
const files=['index.html','style.css','campus.svg','rules.js','app.js','vendor/vue.runtime.min.js']
const types={html:'text/html',css:'text/css',svg:'image/svg+xml',js:'text/javascript'}
const server=http.createServer((req,res)=>{
  const file=req.url==='/'?'index.html':req.url.slice(1)
  if(!files.includes(file)){res.writeHead(404);return res.end()}
  fs.readFile(path.join(__dirname,file),(err,data)=>{
    if(err){res.writeHead(404);return res.end('File missing')}
    res.setHeader('Content-Type',types[file.split('.').pop()]+'; charset=utf-8')
    res.end(data)
  })
})
if(require.main===module)server.listen(5173,'127.0.0.1',()=>console.log('http://127.0.0.1:5173'))
module.exports=server
