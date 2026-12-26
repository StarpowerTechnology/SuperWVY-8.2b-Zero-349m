# splits each page into kit + own code, tail included. Output parts.json {kits, objs}
import glob,collections,re,hashlib,json
import os
R=os.environ.get('WVY_ART','../wvy-world-art').rstrip('/')+'/'
fam=collections.defaultdict(list); txt={}
NAMES={'bca5':'A','bb7f':'B','053e':'C','9104':'D','c149':'E'}
for f in sorted(glob.glob(R+'*/objects/*/*.html')):
    s=open(f,errors='replace').read(); k=re.search(r'(?m)^function knit\(.*$',s)
    if k and (h:=hashlib.md5(k[0].encode()).hexdigest()[:4]) in NAMES: fam[NAMES[h]].append(f); txt[f]=s
out={'kits':{},'objs':{}}
DROP=re.compile(r"^// (=====\s*)?(STUDIO|BACKDROP|FILM|LIGHT)|^(scene\.background=new THREE\.Color\(0,0,0\); )?const wall=|^  fragmentShader:'varying vec3 d;void main\(\)\{float y=normalize\(d\)\.y|^const (floorMesh|stage|stand|back|backdrop)=new THREE\.Mesh|^const (SHOTS|GLANCES|STOPS|LOOP|LIGHT|BEAT|HOME)\b|^</script>|^Object\.assign\(LOOK")
SC=re.compile(r"^const time=\{value:0\}.*gl=new THREE\.WebGLRenderer.*$",re.M)
for K,fs in fam.items():
    n=len(fs); fr={}; tl={}; C=collections.Counter()
    for f in fs:
        s=txt[f]; m=re.search(r'(?m)^const \{[^}]*\b(sin|PI)\b[^\n]*=\s*Math',s); j=s.find('// ===== LIGHT AND LENS')
        pre=s[s.index("import * as THREE")+30:m.start()]
        fr[f]=(pre,s[m.start():j].split('\n')); tl[f]=s[j:].split('\n')
        for l in set(fr[f][1]+tl[f]): C[l]+=1
    share=lambda l:C[l]>=.85*n
    best=max(fs,key=lambda f:sum(len(l) for l in fr[f][1] if share(l)))
    kit=[l for l in fr[best][1] if share(l) and not DROP.match(l)]
    if K=='D': kit=[]
    ks=set(kit)
    def fixkit(t):
        t=SC.sub("const {scene,gl,time}=world"+(", scroll={value:0}" if K=='C' else ", dive={value:0}" if K=='E' else "")+(", SUN=world.sun" if K!='A' else "")+";",t)
        t=re.sub(r"(?m)^scene\.fog=.*$",'',t); t=re.sub(r"(?m)^const under=.*?\n.*?\n?.*?scene\.add\(under\);$",'',t)
        return re.sub(r'\n{2,}','\n',t)
    looks=re.compile(r"(?ms)^const (LOOK|SCENE)=\{.*?\};\n")
    for f in fs:
        own=[l for l in fr[f][1] if (l not in ks) and not DROP.match(l)]
        tail=[l for l in tl[f] if not share(l) and not DROP.match(l)]
        p=f.split('/'); code='\n'.join(own); pre=fr[f][0]; look=''
        m=looks.search(pre) or looks.search(code)
        if m: look=m[0]; code=code.replace(m[0],'')
        if K=='D': look=pre.strip('\n')+'\n'
        if K=='D':
            code=fixkit(code)
        g=tail
        if K=='D':  # tail share computed anyway
            g=[l for l in g if not re.match(r"^\s*(for\(|vec|uniform|float|\$\{|void|c/=|if\()",l)]
        t='\n'.join(g)
        out['objs'][p[-4]+'/'+p[-2]]={'kit':K,'code':re.sub(r'\n{2,}','\n',code).strip(),'tail':re.sub(r'\n{2,}','\n',t).strip(),'look':look,
           'title':re.search('<title>(.*?)</title>',txt[f])[1],'desc':(re.search('name="description" content="(.*?)"',txt[f]) or ['',''])[1]}
    out['kits'][K]=fixkit('\n'.join(kit))
json.dump(out,open('parts.json','w'))
for K in fam: 
    v=[o for o in out['objs'].values() if o['kit']==K]; print(K,len(v),'kit',len(out['kits'][K]),'med code',sorted(len(o['code']) for o in v)[len(v)//2],'med tail',sorted(len(o['tail']) for o in v)[len(v)//2])
    import random; random.seed(3); o=random.choice(v); print(o['title'],'\nTAIL>>',re.sub(r'(?m)^(.{230}).*$',r'\1…',o['tail'])[:1800])
print(out['kits']['E'][:1500])
