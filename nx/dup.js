// 足した項目の名前が、前からある項目・ほかの辞典の足した項目と重ならないかを見る（検索データを作り直してから）。 node dup.js [--all]
const fs=require('fs'),vm=require('vm'),cp=require('child_process');
const get=(s)=>{const c={window:{}};vm.createContext(c);vm.runInContext(s,c);const I=c.window.VD_INDEX;return I.e.map(e=>[I.dicts[e[0]][0],e[2].replace(/<[^>]+>/g,'').trim()]);};
const now=get(fs.readFileSync('assets/search-index.js','utf8')),was=get(cp.execSync('git show origin/main:assets/search-index.js',{maxBuffer:1e8}).toString());
const cnt=(L)=>{const m=new Map();for(const [d,n] of L){const k=d+'\t'+n;m.set(k,(m.get(k)||0)+1);}return m;};
const W=cnt(was),N=cnt(now);const added=[];for(const [k,c] of N){const x=c-(W.get(k)||0);if(x>0)added.push(k.split('\t').concat(x));}
const by=new Map();for(const [d,n] of now){if(!by.has(n))by.set(n,[]);by.get(n).push(d);}
let same=0,other=0;for(const [d,n] of added){const L=by.get(n);if(L.filter(q=>q===d).length>1){console.log('同じ辞典の中：',n,d);same++;}else if(L.length>1){console.log('ほかの辞典と：',n,L.join('・'));other++;}}
console.log(`前 ${was.length}・今 ${now.length}・足した名前 ${added.length}／同じ辞典の中 ${same}・ほかの辞典と ${other}`);
const gone=[...W].filter(([k,c])=>(N.get(k)||0)<c).map(([k])=>k.replace('\t',' '));console.log('消えた・名前の変わった項目',gone.length,gone.slice(0,20).join(' ／ '));
