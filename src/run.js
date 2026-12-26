// A generic sparse transformer. It knows arithmetic only: embeddings, attention, relu layers, softmax. Everything SuperWVY can say is in the weights.
class Transformer{
  constructor(buf){const dv=new DataView(buf),n=Number(dv.getBigUint64(0,true)),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n)));this.c=JSON.parse(H.__metadata__.config);
    const get=(k,T)=>{const[a,b]=H[k].data_offsets;return new T(buf.slice(8+n+a,8+n+b))};
    const row=name=>{const ix=get(name+'.index',Uint32Array),v=get(name+'.value',Float32Array),R=this.c.shapes[name][0],p=new Uint32Array(R+1),j=new Uint32Array(v.length);for(let i=0;i<v.length;i++){p[ix[2*i]+1]++;j[i]=ix[2*i+1]}for(let i=0;i<R;i++)p[i+1]+=p[i];return{p,j,v}};
    this.E=row('embed');this.U=row('unembed');this.L=this.c.heads.map((hs,l)=>({heads:hs.map((h,i)=>({...h,q:row(`l${l}.h${i}.q`),k:row(`l${l}.h${i}.k`),v:row(`l${l}.h${i}.v`),R:h.relv&&row(`l${l}.h${i}.relv`),dk:this.c.shapes[`l${l}.h${i}.q`][1]})),I:row(`l${l}.in`),O:row(`l${l}.out`),b:(()=>{const r=row(`l${l}.bias`);const a=new Float64Array(this.c.mlp[l]);for(let i=0;i<a.length;i++)if(r.p[i+1]>r.p[i])a[i]=r.v[r.p[i]];return a})()}));
    this.x=new Float64Array(this.c.d_model);this.on=[];this.is=new Uint8Array(this.c.d_model);this.reset()}
  reset(){this.t=0;this.turn=0;for(const l of this.L)for(const h of l.heads)h.mem=[]}
  add(d,v){this.x[d]+=v;if(!this.is[d]){this.is[d]=1;this.on.push(d)}}
  times(M){const o=new Map();for(const d of this.on){const x=this.x[d];if(x)for(let i=M.p[d];i<M.p[d+1];i++)o.set(M.j[i],(o.get(M.j[i])||0)+x*M.v[i])}return o}
  // one token in, logits out
  step(tok,newTurn){for(const d of this.on){this.x[d]=0;this.is[d]=0}this.on.length=0;const t=this.t,E=this.E;if(newTurn)this.turn++;for(let i=E.p[tok];i<E.p[tok+1];i++)this.add(E.j[i],E.v[i]);
    for(const l of this.L){const write=[];
      for(const h of l.heads){const q=this.times(h.q),k=this.times(h.k);let best=-Infinity;
        // a key that can never compete (score below -5e5) is not stored
        if((k.get(0)||0)>-5e5)h.mem.push({t,turn:this.turn,k,v:this.times(h.v)});
        const s=h.mem.map(m=>{if(h.rel!=null&&t-m.t!==h.rel)return-Infinity;let a=h.slope*m.t;for(const[d,v]of q)a+=v*(m.k.get(d)||0);if(h.turn){const g=this.turn-m.turn;a+=g?h.turn[1]*g:h.turn[0]}if(a>best)best=a;return a});
        if(best<-5e5)continue;let z=0;const w=s.map(a=>{const e=a-best<-60?0:Math.exp(a-best);z+=e;return e});
        w.forEach((e,i)=>{if(!e)return;const m=h.mem[i];for(const[d,v]of m.v)write.push(d,v*e/z);if(h.R){const r=t-m.t;if(r+1<h.R.p.length)for(let i=h.R.p[r];i<h.R.p[r+1];i++)write.push(h.R.j[i],h.R.v[i]*e/z)}});
        if(h.rel!=null)while(h.mem.length>h.rel+1)h.mem.shift()}
      for(let i=0;i<write.length;i+=2)this.add(write[i],write[i+1]);
      // relu layer: every bias is zero or below, so a neuron nobody writes to stays off
      const a=this.times(l.I);for(const[n,v]of a){const y=v+l.b[n];if(y>0)for(let i=l.O.p[n];i<l.O.p[n+1];i++)this.add(l.O.j[i],y*l.O.v[i])}}
    this.t++;return this.times(this.U)}
  pick(logits,rnd=Math.random,temp=1){let m=0;for(const v of logits.values())if(v>m)m=v;let z=0;const a=[];for(const[k,v]of logits){const p=Math.exp((v-m)/temp);if(p>1e-9){z+=p;a.push([k,p])}}a.sort((x,y)=>y[1]-x[1]);let r=rnd()*z;for(const[k,p]of a)if((r-=p)<=0)return k;return a[0][0]}
}
class Tokenizer{
  constructor(t){this.t=t;this.stop=new Set(t.stop);this.keys=Object.keys(t.words)}
  word(w){const W=this.t.words,has=x=>Object.hasOwn(W,x)?W[x]:null;if(this.stop.has(w))return-1;let r=has(w);for(const[e,s]of[[/s$/,''],[/es$/,''],[/ies$/,'y'],[/ed$/,''],[/ed$/,'e'],[/ing$/,''],[/ing$/,'e'],[/er$/,''],[/ly$/,''],[/y$/,'']])if(r==null&&w.length>4&&e.test(w))r=has(w.replace(e,s));
    if(r==null&&w.length>4)for(const k of this.keys)if(k[0]===w[0]&&Math.abs(k.length-w.length)<2&&k.length>4&&near1(k,w)){r=W[k];break}return r==null?this.t.special.unk:r}
  encode(text){const o=[];text=text.toLowerCase().replace(/['’]/g,'');for(const k in this.t.merge)text=text.replaceAll(k,this.t.merge[k]);for(const w of text.match(/three\.js|[a-z]+(?:-[a-z]+)*|\d+|[?,.;!]/g)||[]){if(/^[.;!]$/.test(w)){o.push(this.t.words[',']);continue}if(w.includes('-')&&!Object.hasOwn(this.t.words,w)){for(const p of w.split('-')){const i=this.word(p);if(i>=0)o.push(i)}continue}if(/^\d/.test(w))continue;const i=this.word(w);if(i>=0)o.push(i)}return o}
  decode(i){return this.t.shown[i]||''}
}
const near1=(a,b)=>{if(a.length>b.length)[a,b]=[b,a];let i=0;while(i<a.length&&a[i]===b[i])i++;if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));return a.slice(i)===b.slice(i+1)};
if(typeof module!=='undefined')module.exports={Transformer,Tokenizer};
