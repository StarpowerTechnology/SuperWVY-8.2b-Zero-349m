// puts the model inside a copy of the WVY chat page. node src/ui.js
const fs=require('fs'),zlib=require('zlib'),R=__dirname+'/../';let h=fs.readFileSync(R+'../../WVY World Chat UI.html','utf8');
const r=(a,b)=>{if(h.split(a).length!==2)throw Error('ui changed: '+a);h=h.replace(a,()=>b)};
const gz=f=>zlib.gzipSync(fs.readFileSync(R+f),{level:9}).toString('base64'),run=fs.readFileSync(R+'src/run.js','utf8').replace(/if\(typeof module.*\n?/,'');
const worker=run+`
let m,k,base=0;const S=()=>k.t.special,LIMIT=()=>m.c.context-m.c.max_new/2;
const feedTurn=t=>{m.step(S().user,true);for(const i of t.img||[])m.step(k.t.img[i]);for(const i of k.encode(t.q))m.step(i);let l=m.step(S().wvy);if(t.ids)for(const i of t.ids)l=m.step(i);return l};
onmessage=async({data:d})=>{try{
  if(d.weights){m=new Transformer(d.weights);k=new Tokenizer(d.tokenizer);postMessage({ready:1});return}
  // read the conversation, then write one token at a time until the end token
  let turns=d.turns,size=t=>(t.ids?.length||0)+60,sum=turns.reduce((a,t)=>a+size(t),0);while(sum>LIMIT()&&turns.length>1)sum-=size(turns.shift());
  m.reset();m.step(S().bos);let l;for(const t of turns)l=feedTurn(t);
  let ids=[],n=0,at=performance.now(),start=at;const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
  for(;n<m.c.max_new;n++){const i=m.pick(l,rnd);ids.push(i);if(i===S().end)break;l=m.step(i);if(performance.now()-at>40){postMessage({id:d.id,ids});ids=[];at=performance.now()}}
  postMessage({id:d.id,ids,done:1,n:n+1,s:(performance.now()-start)/1000})}catch(e){postMessage({id:d.id,error:e.message})}}`;
r('<title>WVY · Skate chat</title>','<title>SuperWVY</title>');
r('</style>','article img{display:block;max-width:180px;max-height:140px;border-radius:8px;margin-bottom:6px}#shot{display:flex;padding:6px 10px 0}#shot:empty{display:none}#shot img{height:54px;border-radius:6px}\n</style>');
r('<small id=status>WVY Skate</small>','<small id=status>Loading weights</small>');
r('placeholder="Message WVY" aria-label="Message WVY"','placeholder="Message SuperWVY" aria-label="Message SuperWVY"');
r('<form><div class=compose>','<form><div id=shot></div><div class=compose><button type=button id=attach title="Add a picture"></button><input type=file id=pic accept="image/*" hidden>');
r('sandbox="allow-scripts"','sandbox="allow-scripts allow-downloads"');
r("send:'M12 20V4m-7 7 7-7 7 7'","attach:'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9h.01',send:'M12 20V4m-7 7 7-7 7 7'");
r("try{chats=JSON.parse(localStorage.getItem('wvy-threads-v2')||'[]')}catch{}",`
// ---- SuperWVY: weights and tokenizer below, plain transformer arithmetic in a worker. No rules, no templates, no lookups on this page.
const unzip=async id=>new Response(new Blob([Uint8Array.from(atob($(id).textContent.trim()),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip')))
const pack=a=>{const b=new Uint8Array(new Uint16Array(a).buffer);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)},unpack=s=>[...new Uint16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)]
let words=null,ready=false,busy=null,shot=null;const brain=new Worker(URL.createObjectURL(new Blob([$('#brain').textContent],{type:'text/javascript'})))
const say=t=>t.k?unpack(t.k).map(i=>words[i]).join(''):t.a
const revive=l=>l.map(c=>({turns:c.turns.map(t=>({...t,a:t.k?say(t):t.a}))}))
async function boot(){
 const tokenizer=await(await unzip('#vocab')).json();words=tokenizer.shown
 let saved=null;try{saved=JSON.parse(localStorage.getItem('superwvy-v1'))}catch{}
 chats=revive(saved||JSON.parse($('#tests').textContent));list();if(chats[0])select(chats[0])
 const weights=await(await unzip('#weights')).arrayBuffer();brain.postMessage({weights,tokenizer},[weights])
}
// a picture becomes a few color tokens: top, middle, bottom, and how bright it is. That is all it sees.
const near=(r,g,b)=>{const x=Math.max(r,g,b),n=Math.min(r,g,b),l=(x+n)/510,s=x===n?0:(x-n)/255/(1-Math.abs(2*l-1)),h=x===n?0:(60*(x===r?(g-b)/(x-n):x===g?2+(b-r)/(x-n):4+(r-g)/(x-n))+360)%360
 if(l<.13)return'black';if(l>.93||l>.8&&s<.25)return'white';if(s<.12)return'grey';if(h<14||h>=345)return l>.72?'pink':'red';if(h<42)return l<.36?'brown':'orange';if(h<68)return'yellow';if(h<160)return'green';if(h<194)return'teal';if(h<250)return'blue';if(h<290)return'purple';return'pink'}
async function look(file){
 const im=await createImageBitmap(file),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=c.height=48;x.drawImage(im,0,0,48,48);const d=x.getImageData(0,0,48,48).data,toks=[];let sum=0
 for(let k=0;k<3;k++){const v={};for(let i=k*3072;i<k*3072+3072;i+=4){const n=near(d[i],d[i+1],d[i+2]);v[n]=(v[n]||0)+1;sum+=d[i]*.3+d[i+1]*.59+d[i+2]*.11}toks.push('<img'+k+':'+Object.entries(v).sort((a,b)=>b[1]-a[1])[0][0]+'>')}
 const l=sum/2304;toks.push('<img:'+(l<75?'dark':l>165?'bright':'mid')+'>');const z=Math.min(1,240/Math.max(im.width,im.height));c.width=im.width*z;c.height=im.height*z;x.drawImage(im,0,0,c.width,c.height)
 shot={img:toks,pic:c.toDataURL('image/jpeg',.7)};const p=$('#shot');p.replaceChildren();const e=document.createElement('img');e.src=shot.pic;e.title='Remove';e.onclick=()=>{shot=null;p.replaceChildren();resize()};p.append(e);resize()
}
$('#attach').onclick=()=>$('#pic').click();$('#pic').onchange=e=>{if(e.target.files[0])look(e.target.files[0]);e.target.value=''}
document.onpaste=e=>{const f=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();look(f)}};document.ondragover=e=>e.preventDefault();document.ondrop=e=>{e.preventDefault();const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(f)look(f)}
function ask(c){const t=c.turns.at(-1);busy={c,t,ids:[],text:''};t.a='';statusLine.textContent='Thinking';resize()
 brain.postMessage({id:1,turns:c.turns.map(t=>({q:t.q,img:t.img,ids:t.k?unpack(t.k):null}))})}
brain.onmessage=({data:d})=>{
 if(d.ready){ready=true;statusLine.textContent='SuperWVY';resize();return}
 if(d.error){statusLine.textContent='Something broke: '+d.error;if(busy)busy.t.a=busy.text||'something broke while i was writing that.';busy=null;resize();draw();return}
 if(!busy)return;for(const i of d.ids){busy.ids.push(i);busy.text+=words[i]}busy.t.a=busy.text
 statusLine.textContent='Writing · '+busy.ids.length.toLocaleString()+' tokens'
 if(d.done){const b=busy;busy=null;b.t.k=pack(b.ids);statusLine.textContent=d.n.toLocaleString()+' tokens in '+d.s.toFixed(1)+' s';store();if(chat===b.c){draw();if(innerWidth>950)thread.querySelector('article:last-child .file')?.click()}resize()}
 else if(chat===busy.c){const a=thread.lastElementChild,i=busy.text.indexOf('\\x60\\x60\\x60html\\n');a.textContent=i<0?busy.text:busy.text.slice(0,i).trim()+'\\n\\n'+busy.text.slice(i+8).split('\\n').slice(-6).map(l=>l.slice(0,90)).join('\\n');feed.scrollTop=feed.scrollHeight}
}`);
r("localStorage.setItem('wvy-threads-v2',JSON.stringify(chats))","localStorage.setItem('superwvy-v1',JSON.stringify(chats.map(c=>({turns:c.turns.map(({a,...t})=>t.k?t:{...t,a})}))))");
r(" el(thread,'article',t.q).className='me'"," let me=el(thread,'article',t.q);me.className='me';if(t.pic){let i=document.createElement('img');i.src=t.pic;me.prepend(i)}");
r("$('#send').disabled=!field.value.trim()","$('#send').disabled=!ready||!!busy||!(field.value.trim()||shot)");
r("let q=field.value.trim();if(!q)return\n chat.turns.push({q})","let q=field.value.trim();if(!ready||busy||!q&&!shot)return\n chat.turns.push({q,...(shot||{})});shot=null;$('#shot').replaceChildren()");
r("field.value='';resize();store();draw();field.focus()\n}","field.value='';ask(chat);draw();field.focus()\n}");
r("let btn=el(box,'button',c.turns[0].q)","let btn=el(box,'button',c.turns[0].q||'a picture')");
r("select({turns:[]})\n</script>","select({turns:[]});boot().catch(e=>statusLine.textContent='Could not load: '+e.message)\n</script>");
const tests=fs.existsSync(R+'samples/chats.json')?fs.readFileSync(R+'samples/chats.json','utf8'):'[]';
r('<script>\nconst $=',`<script type="text/plain" id=weights>${gz('model/superwvy.safetensors')}</script>\n<script type="text/plain" id=vocab>${gz('model/tokenizer.json')}</script>\n<script type="text/plain" id=tests>${tests}</script>\n<script type="text/plain" id=brain>${worker}</script>\n<script>\nconst $=`);
fs.writeFileSync(R+'SuperWVY Chat.html',h);console.log('SuperWVY Chat.html',(h.length/1e6).toFixed(2),'MB');
