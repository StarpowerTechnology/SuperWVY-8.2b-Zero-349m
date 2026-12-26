// Runs the real model on one prompt and saves what happened inside it, so the video draws true neurons and true odds.
const C=require('../src/chat.js'),fs=require('fs'),c=new C(202),m=c.m,S=c.k.t.special;
const Q='make a purple dragon flying over the city at night in the rain';
let fired=null;const times=m.times.bind(m);m.times=M=>{const o=times(M),l=m.L.findIndex(x=>x.I===M);if(l>=0&&fired)for(const[n,v]of o)if(v+m.L[l].b[n]>0)fired[l].push(n);return o};
const steps=[],go=(i,nt)=>{fired=[[],[],[],[]];const l=m.step(i,nt);steps.push({i,f:fired});return l};
const top=l=>{let x=-1e9;for(const v of l.values())x=Math.max(x,v);let z=0;const a=[];for(const[k,v]of l){const p=Math.exp(v-x);z+=p;a.push([c.vocab[k],p])}return a.map(([k,p])=>[k,p/z]).filter(q=>q[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,8)};
go(S.user,true);const prompt=c.k.encode(Q);prompt.forEach(i=>go(i));let l=go(S.wvy);const nprompt=steps.length;const odds=[],text=[];let n=0;const t0=process.hrtime.bigint();
while(n<56000){const i=m.pick(l,c.r);const t=top(l);if(t.length>1&&odds.length<400)odds.push({at:n,pick:c.vocab[i],t});n++;text.push(c.k.decode(i));l=go(i);if(i===S.end)break}
// which token each place neuron votes for
const y2t=new Map();for(let d=0;d<m.c.d_model;d++)for(let i=m.U.p[d];i<m.U.p[d+1];i++)y2t.set(d,m.U.j[i]);
const says=[];const O=m.L[0].O;for(let n=0;n<m.c.mlp[0];n++){let b=0,tk=null,cnt=0;for(let i=O.p[n];i<O.p[n+1];i++)if(y2t.has(O.j[i])){cnt++;if(O.v[i]>b){b=O.v[i];tk=y2t.get(O.j[i])}}says.push(tk==null?'':cnt>1?'?':c.k.decode(tk))}
const same=text.join('')===fs.readFileSync(__dirname+'/../samples/chats.md','utf8')?1:0;
fs.writeFileSync(__dirname+'/build/trace.json',JSON.stringify({Q,words:prompt.map(i=>c.vocab[i]),mlp:m.c.mlp,nprompt,text,odds:odds.slice(0,60),says,fired:steps.map(s=>s.f)}));
const k=says.findIndex((s,i)=>s==='every'&&says[i+1]===' surface');console.log({tokens:n,prompt:prompt.map(i=>c.vocab[i]),avgFired:steps.reduce((a,s)=>a+s.f.flat().length,0)/steps.length|0,distinct0:new Set(steps.flatMap(s=>s.f[0])).size,distinctAll:[0,1,2,3].map(l=>new Set(steps.flatMap(s=>s.f[l])).size),yarnAt:k,nonzero:m.c.nonzero});
console.log(says.slice(k-3,k+40).join('|'));console.log(text.slice(0,30).join('|'));for(const o of odds.slice(0,24))console.log(o.at,o.pick.slice(0,40),JSON.stringify(o.t.slice(0,5).map(([a,p])=>[a.slice(0,34),+p.toFixed(3)])));
// speed, without the recording
m.times=Transformer=>times(Transformer);const c2=new C(202);const s=Date.now();c2.ask(Q);console.log('plain run',c2.n,'tokens',Date.now()-s,'ms');
