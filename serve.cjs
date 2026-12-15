const fs=require('fs')
require('http').createServer((req,res)=>{
 let f=req.url.split('?')[0].split('/').pop()||'index.html'
 if(!fs.readdirSync('dist').includes(f)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'})[f.split('.').pop()])
 res.end(fs.readFileSync('dist/'+f))
}).listen(4178,'127.0.0.1')