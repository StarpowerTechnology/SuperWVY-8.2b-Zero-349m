// SuperWVY weight generator. No training, no gradient, no loss: every number below comes from a formula over the written rules in knowledge/.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),K=path.join(__dirname,'../knowledge'),rd=f=>fs.readFileSync(path.join(K,f),'utf8').replace(/\n$/,'').split('\n');
const S=200,G=26,CHUNK=256,FAR=1e6;
// ---------- rules -> blocks
const blocks=[],byId={};const weights=s=>Object.fromEntries((s||'').trim().split(/\s+/).filter(Boolean).map(x=>{const i=x.lastIndexOf(':');return i<0?[x,1]:[x.slice(0,i),+x.slice(i+1)]}));
const add=b=>{if(byId[b.id])throw Error('twice '+b.id);b={m:{},e:{},b:0,kind:'',...b};if(!Array.isArray(b.next))b.next=b.next.split('+');blocks.push(b);byId[b.id]=b;return b};
const CODEF=/^(shell|yarn|wool|sew|knit|part|sun|sky|lens|film|free|loop|plan|cast|land|ground|flora|light|sky2|air|roll|open|meet|close|turn|high|last|finish|synth|score|tempo|bars|player|tunepage|scorestart|tuneopen|s\d.?)$/;
for(const f of['kit','plans','world','chat','story','notes','questions']){let cur;const out=[];for(const l of rd(f+'.txt')){if(l.startsWith('@@ ')){const[id,...r]=l.slice(3).split(' | ').map(s=>s.trim());cur={id,L:[]};for(const x of r){const i=x.indexOf('=');cur[x.slice(0,i)]=x.slice(i+1)}out.push(cur)}else cur.L.push(l)}
  for(const c of out){let t=c.L.every(x=>!x)?(c.L.length<2?'':'\n'.repeat(c.L.length)):c.L.join('\n');if(CODEF.test(c.f)||/```html$/.test(t))t+='\n';if(/^b[1-5]$/.test(c.f)||c.f==='n1'||c.f==='n3')t+='\n\n';if(c.f==='n2')t+=' ';
    add({id:c.id,f:c.f,next:c.next,b:+(c.b||0),m:weights(c.m),e:weights(c.e),text:t})}}
const COL=rd('colors.txt').map(l=>{const[n,coat,wide,w]=l.split('|');return{n,coat,wide,w:w.split(' ')}});
const SUB=rd('subjects.txt').map(l=>{const[n,make,k,art,w,o,coat,sc]=l.split('|');return{n,make,k,art,w:w.split(' '),o,coat,sc}});
const ACT=rd('acts.txt').map(l=>{const[t,mode,m,w]=l.split('|');return{t,mode,m:weights(m),w:w.split(' ')}});
const PLACE=rd('places.txt').map(l=>{const[t,n,m,e,w]=l.split('|');return{t,n,m:weights(m),e:weights(e),w:w.split(' ')}});
const EXTRA=rd('extras.txt').map(l=>{const[t,n,w]=l.split('|');return{t,n,w:w?w.split(' '):[]}});
const SKY=rd('skies.txt').map(l=>{const p=l.split('|');return{n:p[0],t:p[1],k:p[2],o:p[3]}});
const names='Luna|Juno|Otis|Pim|Wren|Moss|Nilo|Suki|Bo|Fern'.split('|'),cap=s=>s[0].toUpperCase()+s.slice(1),CLASSK={land:'k.land',bird:'k.bird',fly:'k.fly',sea:'k.sea',board:'k.board',surf:'k.surf',human:'k.human',play:'k.play'};
const special={penguin:'k.penguin',owl:'k.owl',whale:'k.whale',astronaut:'k.astro',dancer:'k.dance'};
const person=x=>x.make==='person';
for(const x of SUB){const e={['is.'+x.make]:1,['hero.'+x.make]:1,[CLASSK[x.k]]:1,filefile:1};if(special[x.n])e[special[x.n]]=1;const eat=c=>/^[aeiou]/.test(c)?'an ':'a ';
  const col=person(x)?{pre:x.art+' '+x.n,opts:[{t:'',b:.8},...COL.map(c=>({t:' in '+c.n,m:{[x.n+'.'+c.n]:2,['it.'+c.n]:2},e:{[x.n+'.'+c.n]:1}}))],post:''}:{pre:'',opts:[{t:x.art+' ',b:.8},...COL.map(c=>({t:eat(c.n)+c.n+' ',m:{[x.n+'.'+c.n]:2,['it.'+c.n]:2},e:{[x.n+'.'+c.n]:1}}))],post:x.n};
  add({id:'is '+x.n,f:'subject',next:'duo',m:{[x.n]:2,['no.'+x.n]:-4},e:{...e,[x.n]:1},parts:[col.pre,col.opts,col.post]});
  const col2=col.opts.map(o=>({...o,m:o.m&&Object.fromEntries(Object.entries(o.m).filter(([k])=>!k.startsWith('it.')))}));
  add({id:'also '+x.n,f:'subject2',next:'act',m:{[x.n]:1,['add.'+x.n]:2.4,['two.'+x.n]:2,['no.'+x.n]:-4},mine:{[x.n]:-6},e:{['is.'+x.make]:1,[CLASSK[x.k]]:.5,['two.'+x.n]:1},parts:[col.pre,col2,col.post]});byId.and.m['no.'+x.n]=-2;
  add({id:'who '+x.n,f:'who',next:'who+land',m:{[x.n]:1.2,['two.'+x.n]:1},text:`cue(${x.make}(${x.o.replace(/\$/g,`{{COAT:${x.n}}}`)}),'{{MODE}}',${x.sc});\n`})}
for(const a of ACT)add({id:'act '+a.mode,f:'act',next:'place',m:{...a.m,['do.'+a.mode]:2},e:{['do.'+a.mode]:1},text:' '+a.t});
for(const p of PLACE)add({id:'at '+p.n,f:'place',next:'skyp',m:{...p.m,[p.n]:2},e:{[p.n]:1,...p.e},text:' '+p.t});
for(const x of EXTRA){add({id:'with '+x.n,f:'xtra',next:'xtra+xgo',m:{[x.n]:2,['x.'+x.n]:2,['no.'+x.n]:-3},e:{[x.n]:1,['x.'+x.n]:1},text:x.t});add({id:'without '+x.n,f:'xtra',next:'xtra+xgo',m:{['no.'+x.n]:2,['x.no.'+x.n]:2,[x.n]:-3},e:{['no.'+x.n]:1,['x.no.'+x.n]:1},text:`, no ${/grass|coral/.test(x.n)?x.n:x.n==='city'?'buildings':x.n==='cactus'?'cactus':x.n+'s'}`})}
for(const[k,w]of[['ground',c=>`, on ${c} ground`],['sea',c=>`, in ${c} water`],['tree',c=>`, ${c} leaves on everything`],['flower',c=>`, the small stuff growing in ${c}`]])for(const c of COL)add({id:k+' '+c.n,f:'xtra',next:'xtra+xgo',m:{[k+'.'+c.n]:2},e:{[k+'.'+c.n]:1},text:w(c.n)});
for(const s of SKY){const own=s.k.startsWith('sky.')?s.k:s.n;add({id:'sky '+s.n,f:'skyp',next:'xtra+xgo',m:{[own]:2,...(own===s.n?{[s.k]:1}:{['i'+s.k]:.8})},e:{[own]:1},text:(/^(at|in)/.test(s.t)?' ':', ')+s.t});
  add({id:'light '+s.n,f:'sky2',next:'air+roll',m:{[own]:1},text:`light({${s.o}});\n`})}
for(const x of['snowing','raining','petal','firefly','bubble']){const b=blocks.find(b=>b.f==='wx'&&b.m[x]);b.m[x]=2;b.m['no.'+x]=-3;byId['no air'].m['no.'+x]=1}
for(const b of blocks)if(b.f==='flora'){const c=Object.keys(b.m)[0];b.m['no.'+c]=-4;if(['acacia','pine','palm'].includes(c))b.m['no.tree']=-4}
for(const b of blocks)if(/^b[1-6]$/.test(b.f))for(const c in b.e)if(c!=='story')b.m[c]=2;
rd('ideas.txt').forEach((l,i)=>{const[t,d,...x]=l.split('|');const k={self:.7,able:.7,learn:.7,styles:.8,favorite:1.3,animal:.9,star:.9,filmy:.8}[t]||1;add({id:'idea '+i,f:'idea',next:'join',b:-.14*(d-1),m:{[t]:k,...(/^(camera|editing)$/.test(t)?{filmy:.8}:{})},e:{[t]:1},kind:'idea',text:x.join('|')})});
for(const b of blocks)if(b.f==='ask')b.kind='ask';
const TOPICS=[...new Set(rd('ideas.txt').map(l=>l.split('|')[0]))].concat('filmy');
// ---------- slots
const strip=(o)=>o;const TITLEW=[['Slow',''],['Small',''],['Soft',''],['Long',''],['Quiet','calm'],['Night','night'],['Sunset','sunset'],['Early','sunrise'],['Violet','dusk'],['Snow','snowing'],['Rainy','raining'],['Deep','seabed'],['Blue','sad'],['Quick','hype'],['Floating','dreamy']];
function slot(s){const i=s.indexOf(':'),h=i<0?s:s.slice(0,i),r=s.slice(i+1);
  if(s==='#')return{o:[...'0123456789'].map(t=>({t})),copy:1};
  if(s==='TITLE')return{o:TITLEW.map(([t,c])=>({t,b:c?-.8:0,m:c?{[c]:.9}:{}}))};
  if(s==='SUBJT')return{o:SUB.map(x=>({t:cap(x.n),m:{[x.n]:1}}))};
  if(s==='SUBJN')return{o:SUB.map(x=>({t:x.n,m:{[x.n]:1}}))};
  if(s==='NAME')return{o:names.map((t,i)=>({t,m:{['name.'+i]:1.5},e:{['name.'+i]:1}})),copy:1};
  if(s==='MODE')return{o:ACT.map(a=>({t:a.mode,m:{['do.'+a.mode]:1}}))};
  if(/^(TOP|MID|BOT)$/.test(s)){const n={TOP:0,MID:1,BOT:2}[s];return{o:COL.map(c=>({t:c.n,m:{['i'+n+'.'+c.n]:1}}))}}
  if(s==='BRIGHT')return{o:[{t:'on the dark side',m:{'ib.dark':1}},{t:'pretty bright',m:{'ib.bright':1}},{t:'somewhere in the middle',b:.5}]};
  if(h==='COAT'){const x=SUB.find(x=>x.n===r);return{o:[{t:x.coat,b:.8},...COL.map(c=>({t:c.coat,m:{[r+'.'+c.n]:1}}))]}}
  if(/^(GROUND|SEA|TREE|FLOWER)$/.test(h)){const k=h.toLowerCase();return{o:[{t:r,b:.8},...COL.map(c=>({t:c.wide,m:{[k+'.'+c.n]:1}}))]}}
  return{o:s.split('|').map(x=>{const[t,c]=x.split('^');return{t,m:c?{[c]:1}:{}}}),copy:1}}
// ---------- vocabulary
const vocab=['<bos>','<user>','<wvy>','<end>','<unk>'],shown=['','','','',''],ids=new Map(vocab.map((t,i)=>[t,i])),kind=[];
const tok=(key,show)=>{if(!ids.has(key)){ids.set(key,vocab.length);vocab.push(key);shown.push(show)}return ids.get(key)};
const T=t=>tok('t:'+t,t),pieces=t=>t.match(/ ?[A-Za-z_]+|\d{1,3}|\n *|[^\w\s]{1}|\s/g)||[];
const emb=[],put=(t,d,v=1)=>{(emb[t]=emb[t]||{})[d]=(emb[t][d]||0)+v};
const lex={};const word=(w,c)=>{(lex[w]=lex[w]||{});if(c)lex[w][c]=1};
for(const l of rd('lexicon.txt')){const[c,ws]=l.split(': ');for(const w of ws.split(/\s+/).filter(Boolean))word(w,c)}
for(const x of SUB)for(const w of x.w)word(w,x.n);for(const a of ACT)for(const w of a.w)word(w,'a.'+a.mode);for(const p of PLACE)for(const w of p.w)word(w,p.n);for(const x of EXTRA)for(const w of x.w)word(w,x.n);for(const c of COL)for(const w of c.w)word(w,'col.'+c.n);word('?','q');
const CLS={sky:'sky skies',ground:'field meadow ground grass land floor sand dirt snow',sea:'sea ocean water waves',tree:'tree trees palm palms pine pines leaves cactus',flower:'flower flowers mushroom mushrooms crystal crystals coral petals',it:'it them him her'};
for(const k in CLS)for(const w of CLS[k].split(' '))word(w,'cls.'+k);for(const x of SUB)for(const w of x.w)word(w,'cls.'+x.n);
const CK=[...Object.keys(CLS),...SUB.map(x=>x.n)],subj=new Set(SUB.map(x=>x.n));
// ---------- lay every block out as places
const fams={};for(const b of blocks)(fams[b.f]=fams[b.f]||[]).push(b);const places=[],slots=[];
for(const b of blocks){b.tok=tok('@'+b.id,'');b.seq=[];const parts=b.parts||b.text.split(/(\{\{.*?\}\})/).map(p=>p.startsWith('{{')?slot(p.slice(2,-2)):p);
  for(const p of parts){if(typeof p==='string'){for(const x of pieces(p))b.seq.push({t:T(x)})}else{const sl=Array.isArray(p)?{o:p}:p;sl.id=slots.length;sl.fam=b.f;sl.o.forEach(o=>o.tok=o.e?tok('e:'+JSON.stringify(o.e)+o.t,o.t):T(o.t));slots.push(sl);b.seq.push({slot:sl})}}
  const lit=(b.parts||[b.text.replace(/\{\{.*?\}\}/g,'')]).filter(p=>typeof p==='string').join('');if(b.seq.filter(s=>s.t!=null).map(s=>shown[s.t]).join('')!==lit)throw Error('lossy '+b.id)}
const OUT=1; let nplaces=0;
// ---------- residual directions
const dims=new Map(),D=n=>{if(!dims.has(n))dims.set(n,dims.size);return dims.get(n)};D('one');
for(let t=0;t<vocab.length;t++)put(t,'one');
const conceptsUsed=new Set();const uw={};
for(const w in lex){const t=tok('u:'+w,'');uw[w]=t;put(t,'one');put(t,'isU');for(const c in lex[w]){if(c.endsWith('!'))put(t,'c:'+c.slice(0,-1));else if(/^(neg|adder|swapper|silent)$/.test(c)||c.startsWith('col.')||c.startsWith('cls.'))put(t,'f:'+c);else put(t,'c:'+c)}if(w===','||w==='and')put(t,'f:break');for(const c in lex[w])if(TOPICS.includes(c))put(t,'c:topic');if(Object.keys(lex[w]).some(c=>c.startsWith('cls.')))put(t,'f:cls')}
for(const n of[0,1,2])for(const c of COL){const t=tok(`<img${n}:${c.n}>`,'');put(t,'one');put(t,'isU');put(t,'c:image');put(t,`c:i${n}.${c.n}`);if(!n)put(t,'c:isky.'+c.n)}for(const b of['dark','mid','bright']){const t=tok(`<img:${b}>`,'');put(t,'one');put(t,'isU');put(t,'c:image');put(t,'c:ib.'+b)}
put(4,'isU');put(4,'c:unk');put(1,'isU');put(1,'isUser');put(2,'isPlan');put(2,'isReal');put(0,'bos');put(0,'isIdea');
for(const b of blocks){const t=b.tok;put(t,'isHead');put(t,'hb:'+b.id);put(t,'isReal');put(t,'did:'+b.id);if(b.kind)put(t,'isIdea'),b.kind==='idea'&&put(t,'c:topic');else if(Object.keys(b.e).length){put(t,'isPlan');put(t,'isFile')}for(const c in b.e)put(t,'c:'+c,b.e[c]);if(/^(open|meet|close|turn|high|last)$/.test(b.f)&&!b.m.story){put(t,'isCk');put(t,'ck:'+b.f)}put(t,'tv:'+t)}
for(const s of slots)for(const o of s.o){if(o.e&&!emb[o.tok].isPlan){put(o.tok,'isPlan');put(o.tok,'isFile');for(const c in o.e)put(o.tok,'c:'+c)}if(s.copy)(emb[o.tok]['tv:'+o.tok])||put(o.tok,'tv:'+o.tok)}
// ---------- layers
const L=[0,1,2,3].map(()=>({heads:[],n:[]}));const neuron=(l,ins,bias,outs)=>L[l].n.push([ins,bias,outs]);
const head=(l,o)=>L[l].heads.push({q:{},k:{},v:{},rel:null,slope:0,turn:null,...o});
// layer 0: where am i (block + distance), and the last three words
const relv=[];for(let i=0;i<CHUNK+2;i++)relv.push({['o:'+i]:1});
head(0,{name:'here',q:{one:[[0,1]]},k:{one:[[0,-FAR]],isHead:[[0,FAR]]},v:'hb:>b:',relv,slope:50});
for(const k of[1,2])head(0,{name:'lag'+k,q:{one:[[0,1]]},k:{one:[[0,0]]},v:'f:>l'+k+':',rel:k});
for(const b of blocks){let cur='b:'+b.id,off=0;const n=b.seq.length;let sub=0;
  const vote=(p,outs)=>{neuron(0,{[cur]:1,['o:'+p]:1},-1,outs);nplaces++};
  for(let i=0;i<=n;i++){if(off===CHUNK&&i<n){const id=b.id+'#'+(++sub),t=tok('@'+id,'');put(t,'one');put(t,'isHead');put(t,'hb:'+id);vote(off,{['y:'+t]:S});cur='b:'+id;off=0}
    if(i<n){const s=b.seq[i];if(s.slot){const o={['h:s'+s.slot.id]:1};if(s.slot.copy)o['cq:s'+s.slot.id]=1;for(const x of s.slot.o)o['y:'+x.tok]=S+G*(x.b||0);vote(off,o);if(s.slot.copy)neuron(0,{[cur]:1,['o:'+(off+1)]:1},-1,{isCk:1,['ck:s'+s.slot.id]:1})}else vote(off,{['y:'+s.t]:S});off++}
    else{const o={};if(b.next[0]==='end')o['y:3']=S;else for(const f of b.next){if(!fams[f])throw Error(b.id+' -> '+f);o['h:'+f]=1;o['cq:'+f]=1;for(const x of fams[f])o['y:'+x.tok]=S+G*x.b}vote(off,o)}}}
{const o={'h:start':1};for(const x of fams.start)o['y:'+x.tok]=S+G*x.b;put(2,'b:<wvy>');neuron(0,{'b:<wvy>':1},0,o)}
// words that belong together
for(const k of CK)for(const c of COL){const out={['c:'+k+'.'+c.n]:1};if('sky ground sea tree flower'.includes(k))out['c:attr']=1;neuron(0,{['f:cls.'+k]:1,['l1:col.'+c.n]:1},-1,out);neuron(0,{['f:cls.'+k]:1,['l2:col.'+c.n]:1,'l1:cls':-1,'l1:break':-.5},-1,out);
  neuron(0,{['f:col.'+c.n]:1,['l1:cls.'+k]:1},-1,{...out,'c:edit':1})}
for(const x of CK)for(const c of COL)neuron(0,{'f:cls':1,['l1:col.'+c.n]:1,['l2:cls.'+x]:1},-2,{['c:'+x+'.'+c.n]:-1});
const NEGX=[...SUB.map(x=>x.n),...EXTRA.map(x=>x.n),'snowing','raining','petal','firefly','bubble'];
for(const x of SUB)for(const y of SUB)if(x!==y)neuron(0,{['c:'+y.n]:1,['l1:cls.'+x.n]:1},-1,{['c:no.'+x.n]:1,'c:edit':1});
for(const x of NEGX)for(const k of[1,2]){neuron(0,{['c:'+x]:1,['l'+k+':neg']:1},-1,{['c:'+x]:-1,['c:no.'+x]:1});if(subj.has(x)){neuron(0,{['c:'+x]:1,['l'+k+':adder']:1},-1,{['c:'+x]:-1,['c:add.'+x]:1,'c:add':1,'c:add.any':1});neuron(0,{['c:'+x]:1,['l'+k+':swapper']:1},-1,{['c:'+x]:-1})}}
{const you=uw.you,up=uw.up;put(you,'w:you');put(up,'w:up');put(uw.in,'f:in');for(const x of SUB)if(person(x))for(const c of COL)neuron(0,{['f:col.'+c.n]:1,'l1:in':1,['l2:cls.'+x.n]:1},-2,{['c:'+x.n+'.'+c.n]:1});put(uw.who,'f:who');neuron(0,{'w:you':1,'l1:who':1},-1,{'c:ask':1});put(uw.how,'f:how');put(uw.what,'f:what');put(uw.whats,'f:what');neuron(0,{'w:you':1,'l1:how':1},-1,{'c:howru':1});neuron(0,{'w:up':1,'l1:what':1},-1,{'c:howru':1})}
// layer 1: memory. now, what i already promised this turn, the last thing i made, the last topic, what's done, and a copy head
const near={turn:[0,-FAR]},past={turn:[-FAR,-50]};
const gate=f=>({one:[[0,-FAR]],[f]:[[0,FAR]]});
head(1,{name:'now',q:{one:[[0,1]]},k:gate('isU'),v:'c:>N:',turn:[0,-FAR]});
head(1,{name:'ever',q:{one:[[0,1]]},k:gate('isU'),v:'c:>E:',turn:[0,0]});
head(1,{name:'mine',q:{one:[[0,1]]},k:gate('isPlan'),v:'c:>M:',turn:[0,-FAR]});
head(1,{name:'before',q:{one:[[0,1]]},k:{one:[[0,-FAR]],isFile:[[0,FAR]],bos:[[0,FAR-9000]]},v:'c:>P:',turn:[-FAR,-50]});
head(1,{name:'topic',q:{one:[[0,1]]},k:{one:[[0,-FAR]],isIdea:[[0,FAR]],bos:[[0,-9000]]},v:'c:>T:',turn:[-FAR,-50]});
head(1,{name:'done',q:{one:[[0,1]]},k:gate('isReal'),v:'did:>R:',turn:[0,-FAR]});
head(1,{name:'said',q:{one:[[0,1]]},k:gate('isIdea'),v:'did:>Z:',turn:[0,0]});
head(1,{name:'copy',q:{one:[[0,1]],'cq:*':1},k:{one:[[0,-FAR]],isCk:[[0,FAR-9000]],bos:[[0,FAR-5000]],'ck:*':9000},v:'tv:>C:',turn:[-FAR,-50]});
// ---------- which options care about which meaning
const ideaG={n:52,t:40},R={};const conn={};const want=(f,src,c,t,w)=>{const k=f+'|'+src+'|'+c;(conn[k]=conn[k]||{})['y:'+t]=((conn[k]||{})['y:'+t]||0)+w};
const PLANF=/^(subject|act|duo|subject2|place|xtra|skyp|wx|after|mood|b\d|top|feels|start)$/,SHOT=/^(open|meet|close|turn|high|last)$/;
const gains=f=>f==='start'?{n:52,p:52}:f==='xtra'?{n:52,ep:30}:f==='idea'?{n:52,et:40}:f==='ask'?{n:40,et:30}:f==='skyp'?{n:60,ep:30,m:26,v:20}:f==='sub'?{n:52,ep:30}:PLANF.test(f)?{n:52,ep:30,m:26}:SHOT.test(f)?{n:26,m:65}:f==='score'||f==='n4'?{n:65}:{m:65};
for(const b of blocks){const g=gains(b.f);for(const c in b.m)for(const s in g){if(s==='v'&&!c.startsWith('isky'))continue;if(b.f==='start'&&s==='p'&&!/file$/.test(c))continue;if(b.f==='start'&&s==='n'&&/file$/.test(c))continue;if(b.f==='act'&&s==='m'&&c.startsWith('do.'))continue;if(b.f==='skyp'&&s==='ep'&&c.startsWith('l.'))continue;if(b.f==='xtra'&&s==='ep'&&!/^(x|ground|sea|tree|flower)\./.test(c))continue;want(b.f,s,c,b.tok,g[s]*b.m[c])}for(const c in b.mine||{})want(b.f,'m',c,b.tok,G*b.mine[c])}
for(const s of slots){const g=/^(subject2?)$/.test(s.fam)?{n:52,ep:30}:s.fam==='top'?{n:65}:{m:65};for(const o of s.o)for(const c in o.m||{})for(const x in g)want('s'+s.id,x,c,o.tok,g[x]*o.m[c]);if(s.o[0].e&&s.o[0].e['name.0'])for(const o of s.o)for(const c in o.m)want('s'+s.id,'ep',c,o.tok,30*o.m[c])}
// layer 1 neurons: an average over many words becomes a plain yes or no
const need={N:new Set(['more']),E:new Set,M:new Set(['editing']),P:new Set,T:new Set};const SRC={n:'N',m:'M',p:'P',ep:'P',et:'T',v:'E'};const D2=new Set(['subj','place','act','pair','wxsky']);
for(const k in conn){const[f,s,c]=k.split('|');if(!(s==='n'&&D2.has(c)))need[SRC[s]].add(c)}
const CL=[...SUB.map(x=>x.n)];for(const x of[...CL,...PLACE.map(p=>p.n),...ACT.map(a=>'a.'+a.mode),'night','sunset','sunrise','noon','dusk','storm','aurora','snowing','raining'])need.N.add(x);
const yes=(l,a,b,k)=>{neuron(l,{[a]:k},0,{[b]:1});neuron(l,{[a]:k},-1,{[b]:-1})};
for(const s in need)for(const c of need[s])yes(1,s+':'+c,s.toLowerCase()+':'+c,s==='E'?3000:200);
for(const b of blocks){yes(1,'R:'+b.id,'r:'+b.id,900);if(b.kind)yes(1,'Z:'+b.id,'z:'+b.id,9000)}
// layer 2: things that need two facts at once
const any=(list,name)=>{const i=Object.fromEntries(list.map(c=>['n:'+c,1]));neuron(2,i,0,{['n:'+name]:1});neuron(2,i,-1,{['n:'+name]:-1})};
any(CL,'subj');any(PLACE.map(p=>p.n),'place');any(ACT.map(a=>'a.'+a.mode),'act');any(['night','sunset','sunrise','noon','dusk','storm','aurora','snowing','raining'],'wxsky');
neuron(2,Object.fromEntries(CL.map(c=>['n:'+c,1])),-1,{'n:pair':1});
for(const k in conn){const[f,s,c]=k.split('|');if(s==='ep')R['ep:'+c]=['p:'+c,'m:editing'];if(s==='et')R['et:'+c]=['t:'+c,'n:more']}for(const o in R)neuron(2,{[R[o][0]]:1,[R[o][1]]:1},-1,{[o]:1});
const copies=new Set;for(const s of slots)if(s.copy)for(const o of s.o)copies.add(o.tok);for(const f of['open','meet','close','turn','high','last'])for(const b of fams[f])if(!b.m.story)copies.add(b.tok);for(const t of copies)neuron(2,{['C:'+t]:1,'m:editing':1},-1,{['y:'+t]:60});
// layer 3: meaning votes, only at the place where it matters; and never the same block twice in one reply
for(const k in conn){const[f,s,c]=k.split('|');neuron(3,{['h:'+f]:10,[s+':'+c]:1},-10,conn[k])}
for(const b of blocks){neuron(3,{['r:'+b.id]:1},0,{['y:'+b.tok]:-120});if(b.kind)neuron(3,{['z:'+b.id]:1},0,{['y:'+b.tok]:-46})}
// ---------- names -> numbers
for(const e of emb)for(const d in e)D(d);for(const l of L)for(const[i,,o]of l.n){for(const d in i)D(d);for(const d in o)D(d)}
const V=vocab.length;for(let t=0;t<V;t++)D('y:'+t);const all=[...dims.keys()];const byPre=p=>all.filter(d=>d.startsWith(p));
for(const l of L)for(const h of l.heads){if(typeof h.v==='string'){const[a,b]=h.v.split('>');const o={};for(const d of byPre(a)){const n=b+d.slice(a.length);if(dims.has(n))o[d]=[[D(n),1]]}h.v=o}if(h.relv)h.relv=h.relv.map(r=>Object.entries(r).filter(([d])=>dims.has(d)).map(([d,v])=>[D(d),v]));
  let dk=1;for(const side of['q','k'])for(const p of Object.keys(h[side]))if(p.endsWith('*')){const w=h[side][p];delete h[side][p];h.ks=h.ks||{};for(const d of byPre(p.slice(0,-1))){const s=d.slice(p.length-1);if(!(s in h.ks))h.ks[s]=dk++;h[side][d]=[[h.ks[s],w]]}}h.dk=Math.max(dk,Object.keys(h.ks||{}).length+1)}
const coo=m=>{const a=[];for(const d in m)if(dims.has(d))for(const[j,v]of m[d])a.push([D(d),j,v]);return a};
const tensors={};const mat=(n,shape,a)=>{tensors[n]={shape,a}};
mat('embed',[V,dims.size],emb.flatMap((e,t)=>Object.entries(e||{}).map(([d,v])=>[t,D(d),v])));mat('unembed',[dims.size,V],Array.from({length:V},(_,t)=>[D('y:'+t),t,1]));
const config={name:'SuperWVY',vocab:V,d_model:dims.size,layers:4,context:262144,max_new:56000,heads:[],mlp:[]};
L.forEach((l,i)=>{config.heads.push(l.heads.map((h,j)=>{const p=`l${i}.h${j}.`;mat(p+'q',[dims.size,h.dk],coo(h.q));mat(p+'k',[dims.size,h.dk],coo(h.k));mat(p+'v',[dims.size,dims.size],coo(h.v));if(h.relv)mat(p+'relv',[h.relv.length,dims.size],h.relv.flatMap((r,d)=>r.map(([o,v])=>[d,o,v])));return{name:h.name,rel:h.rel,slope:h.slope,turn:h.turn,relv:!!h.relv}}));
  config.mlp.push(l.n.length);mat(`l${i}.in`,[dims.size,l.n.length],l.n.flatMap(([a],n)=>Object.entries(a).map(([d,v])=>[D(d),n,v])));mat(`l${i}.bias`,[l.n.length],l.n.map(([,b],n)=>[n,0,b]).filter(x=>x[2]));mat(`l${i}.out`,[l.n.length,dims.size],l.n.flatMap(([,,o],n)=>Object.entries(o).map(([d,v])=>[n,D(d),v])))});
const words=Object.fromEntries(Object.keys(uw).map(w=>[w,uw[w]]));const stop='a an the is are was be to of for me my i im and/or some that thats like really very just please can could would will u ur so if or as into its his their our we they he she there here have has had got get let lets big small little tiny giant huge old young one two kind bit lot something anything thing things stuff random whatever surprise scene scenes picture short file new cute funny weird crazy magic magical pretty good great am been being any all every us than then too also actually lonely lost brave named called used use using did done made making look looks looking'.split(' ').filter(w=>!words[w]);
const merge={'walk cycle':'walkcycle','whats up':'hey','skate park':'skatepark','golden hour':'sunset','close up':'closeup','depth of field':'bokeh','negative space':'composition','sea floor':'seafloor','hip hop':'hiphop','special effects':'vfx','video editing':'editing','machine learning':'ml','deep learning':'ml','woodblock prints':'woodblock','van gogh':'vangogh','skate boarder':'skater','rock star':'rockstar','city street':'street','film making':'filmmaking','music video':'cinematic','good night':'goodnight','see you':'bye','at night':'night'};
const tokenizer={shown,merge,special:{bos:0,user:1,wvy:2,end:3,unk:4},words,stop,img:Object.fromEntries([...ids].filter(([k])=>k.startsWith('<img')))};
// ---------- write
const out=path.join(__dirname,'../model');fs.mkdirSync(out,{recursive:true});const parts=[],head_={};let at=0,nz=0,dense=0;
for(const n in tensors){const{shape,a}=tensors[n];a.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);nz+=a.length;dense+=shape.reduce((x,y)=>x*y,1);const ix=new Uint32Array(a.length*2),v=new Float32Array(a.length);a.forEach((x,i)=>{ix[2*i]=x[0];ix[2*i+1]=x[1];v[i]=x[2]});
  for(const[s,arr,ty,sh]of[['index',ix,'U32',[a.length,2]],['value',v,'F32',[a.length]]]){const b=Buffer.from(arr.buffer);head_[n+'.'+s]={dtype:ty,shape:sh,data_offsets:[at,at+b.length]};at+=b.length;parts.push(b)}}
config.shapes=Object.fromEntries(Object.entries(tensors).map(([n,t])=>[n,t.shape]));config.nonzero=nz;config.dense_equivalent=dense;head_.__metadata__={format:'coo',config:JSON.stringify(config)};
let hj=JSON.stringify(head_);while(hj.length%8)hj+=' ';const hl=Buffer.alloc(8);hl.writeBigUInt64LE(BigInt(Buffer.byteLength(hj)));fs.writeFileSync(out+'/superwvy.safetensors',Buffer.concat([hl,Buffer.from(hj),...parts]));
fs.writeFileSync(out+'/config.json',JSON.stringify(config,null,1));fs.writeFileSync(out+'/tokenizer.json',JSON.stringify(tokenizer));fs.writeFileSync(out+'/vocab.json',JSON.stringify(vocab));
console.log({vocab:V,d_model:dims.size,blocks:blocks.length,places:nplaces,neurons:config.mlp,nonzero:nz,dense_equivalent:dense,MB:(at/1e6).toFixed(1)});
