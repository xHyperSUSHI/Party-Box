// kleiner WebDriver-Helfer für echtes WebKit
const {spawn}=require('child_process'),fs=require('fs');
module.exports=async(port,dsp,w,h)=>{const x=spawn('Xvfb',[':'+dsp,'-screen','0','2600x1800x24'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
const d=spawn('WebKitWebDriver',['--port='+port],{env:{...process.env,DISPLAY:':'+dsp,LIBGL_ALWAYS_SOFTWARE:'1',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS:'1',WEBKIT_DISABLE_DMABUF_RENDERER:'1'},stdio:['ignore','ignore','inherit']});await new Promise(r=>setTimeout(r,900));
const c=async(m,p,b)=>{const r=await fetch(`http://127.0.0.1:${port}${p}`,{method:m,body:b?JSON.stringify(b):undefined});const j=await r.json();if(j.value&&j.value.error)throw Error(j.value.error+': '+j.value.message);return j.value};
const s=await c('POST','/session',{capabilities:{alwaysMatch:{'webkitgtk:browserOptions':{binary:'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',args:['--automation']}}}});const P='/session/'+s.sessionId;
const o={go:u=>c('POST',P+'/url',{url:u}),js:(f,...a)=>c('POST',P+'/execute/sync',{script:`return (${f})(...arguments)`,args:a}),shot:async f=>fs.writeFileSync(f,Buffer.from(await c('GET',P+'/screenshot'),'base64')),
size:async(w,h)=>{await c('POST',P+'/window/rect',{width:w,height:h});await new Promise(r=>setTimeout(r,300));const[iw,ih]=await o.js(()=>[innerWidth,innerHeight]);await c('POST',P+'/window/rect',{width:w+w-iw,height:h+h-ih});await new Promise(r=>setTimeout(r,300))},end:async()=>{try{await c('DELETE',P)}catch(e){}d.kill();x.kill()},ua:s.capabilities};
await o.size(w,h);return o};
