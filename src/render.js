// node src/render.js out.html "prompt" [seed]: save the file the model writes
const C=require('./chat.js'),c=new C(+process.argv[4]||1),a=c.ask(process.argv[3]);const f=a.match(/```html\n([\s\S]*?)\n```/);if(f)require('fs').writeFileSync(process.argv[2],f[1]);console.log(process.argv[2],c.n,a.split('\n')[0]);
