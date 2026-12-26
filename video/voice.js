// narration: one audio file per line, then a timing sheet everything else follows. [id, spoken, shown, pause after]
const {execFileSync:x}=require('child_process'),fs=require('fs'),D=__dirname+'/build/';fs.mkdirSync(D+'voice',{recursive:true});
const L=[
['a1','One sentence goes in. A purple dragon, flying over the city, at night, in the rain.','',.35],
['a2','And a whole film comes out.','',1.3],
['b1','This is Super Wavy. A language model nobody trained.','This is SuperWVY. A language model nobody trained.',.8],
['c1','Most models learn by guessing, billions of times, until the numbers settle.','',.3],
['c2','This one skipped that. Every number in it was worked out on purpose.','',.6],
['d1','It started with studying Wavy World Art.','It started with studying WVY World Art.',.15],
['d2','The knit stitch.','',.55],['d3','The painted skies.','',.55],['d4','How the camera moves,','',.5],['d5','and where the focus lands.','',1],
['e1','That turned into about a thousand lines of written rules.','',.2],
['e2','How to build a wolf.','',.6],['e3','How to light a sunset.','',.6],['e4',"What to say when you're stuck.",'',1],
['f1','Then the rules became neurons. One for every step in every rule.','',.3],
['f2','A neuron wakes up when the model is standing on that exact step, and it votes for what comes next.','',.8],
['g1','Put them all together, and you get this.','',.5],
['g2','Seventy seven thousand, eight hundred and fifty eight neurons. One stitch each.','77,858 neurons. One stitch each.',.9],
['h1',"The first layer finds its place and ties words together. So the dragon goes purple, and the sky doesn't.",'',.6],
['h2','The second layer is memory. What you said, what it promised you, and what it already did.','',.8],
['h3','The third one puts facts together, and the fourth one casts the votes.','',1.2],
['i1','Then it writes, one token at a time.','',.2],
['i2','More than eighteen thousand of them for this film, in about half a second.','18,477 of them for this film, in about half a second.',1.2],
['j1','Ask for a change, and it keeps the rest.','',.4],['j2','No rain. Pink sky. Same dragon, same city.','',1.4],
['k1',"It's small, so it only knows what's in the rules. Forty seven characters, eleven places, nineteen skies.","It's small, so it only knows what's in the rules. 47 characters, 11 places, 19 skies.",.3],
['k2','It can mix those however you want.','',.8],
['k3',"But ask for a giant robot, and it'll tell you it can't build one yet.",'',1.8],
['l1',"Here's everything inside.",'',9.5],
['m1','Super Wavy, version one. It wrote the music too.','SuperWVY, version one. It wrote the music too.',3.2]];
let t=2.2;const out=[];for(const[id,say,show,gap]of L){const f=D+`voice/${id}.aiff`;x('say',['-v','Zoe (Premium)','-r','182','-o',f,say]);const d=+x('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString();out.push({id,a:+t.toFixed(3),b:+(t+d).toFixed(3),text:show||say});t+=d+gap}
fs.writeFileSync(D+'timing.json',JSON.stringify({end:+t.toFixed(2),lines:out},null,1));
const v=s=>{const m=Math.round(s*1000),p=(n,l=2)=>String(n).padStart(l,'0');return`${p(m/36e5|0)}:${p((m/6e4|0)%60)}:${p((m/1000|0)%60)}.${p(m%1000,3)}`};
fs.writeFileSync(__dirname+'/SuperWVY-v1.vtt','WEBVTT\n\n'+out.map(l=>`${v(l.a)} --> ${v(l.b+.25)}\n${l.text}\n`).join('\n'));
const inp=out.flatMap(l=>['-i',D+`voice/${l.id}.aiff`]);const flt=out.map((l,i)=>`[${i}]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(l.a*1000)}:all=1[v${i}]`).join(';')+';'+out.map((_,i)=>`[v${i}]`).join('')+`amix=inputs=${out.length}:normalize=0,apad=whole_dur=${t}[o]`;
x('ffmpeg',['-y','-v','error',...inp,'-filter_complex',flt,'-map','[o]',D+'voice.wav']);console.log('ends at',t.toFixed(1));out.forEach(l=>console.log(l.id,l.a,l.b));
