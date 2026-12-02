import{mkdirSync as M,readdirSync as D,readFileSync as R,writeFileSync as W}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',E=c=>({e:c}),isE=v=>v!=null&&typeof v=='object'&&typeof v.e=='string';
const V=E('#VALUE!'),A=E('#N/A'),U=E('#NUM!'),D0=E('#DIV/0!'),RF=E('#REF!'),NM=E('#NAME?'),OPS=['=','<>','<','>','<=','>='];
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let cur;
function parse(src){const ts=[];let m,i=0;while(m=TK.exec(src))ts.push([...m]);
const op=v=>ts[i]?.[5]===v,bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a};
const prim=()=>{const t=ts[i++];if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at),g={c1:Math.min(p[0],q[0]),r1:Math.min(p[1],q[1]),c2:Math.max(p[0],q[0]),r2:Math.max(p[1],q[1])};cur?.push(g);return['g',g,p===q]}
if(t[4]){const w=t[4].toUpperCase(),args=[];if(!op('('))return['l',w=='TRUE'?true:w=='FALSE'?false:NM];for(i++;!op(')');op(',')&&i++)args.push(cmp());i++;return['f',w,args]}
const e=cmp();i++;return e};
const un=()=>{let a=op('-')||op('+')?['u',ts[i++][5],un()]:prim();for(;op('%');i++)a=['u','%',a];return a};
const cmp=bin(bin(bin(bin(bin(un,['^']),['*','/']),['+','-']),['&']),OPS);return cmp()}
function wb(text){const cells=new Map(),order=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
if(s[0]=='='){cur=[];x.a=parse(s.slice(1));x.rs=cur;order.push(ref)}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const F=new Map();for(const[k,x]of cells)if(x.a)F.set(k,x);
const depsOf=k=>{const o=new Set();for(const q of F.get(k).rs)for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)if(F.has(r*32+c))o.add(r*32+c);return o},circ=new Set();
for(const k of F.keys()){const seen=new Set(),st=[...depsOf(k)];while(st.length){const y=st.pop();if(y==k){circ.add(k);break}if(seen.has(y))continue;seen.add(y);st.push(...depsOf(y))}}
const get=(c,r)=>{const k=r*32+c,x=cells.get(k);return!x?null:!x.a?x.v:circ.has(k)?E('#CIRC!'):('v'in x?x.v:x.v=ev(x.a)??0)};
const toN=v=>{if(typeof v=='number')return v;if(v==null)return 0;if(isE(v))return v;if(typeof v=='boolean')return v?1:0;const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return m?(m[2]?+m[1]/100:+m[1]):V};
const toS=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':v==0?'0':String(Number(v.toPrecision(15)));
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v==null?false:typeof v=='number'?v!=0:v.toUpperCase()=='TRUE'?true:v.toUpperCase()=='FALSE'?false:V;
const fin=x=>Number.isFinite(x)?x:U,rank=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const df=(v,o)=>v==null?typeof o=='number'?0:typeof o=='string'?'':false:v;
const ord=(a,b)=>{a=df(a,b);b=df(b,a);const x=rank(a),y=rank(b);if(x!=y)return x-y;if(x==1){const l=a.toLowerCase(),m=b.toLowerCase();return l<m?-1:l>m?1:0}return a<b?-1:a>b?1:0};
const rect=n=>n[0]=='g'?n[1]:null,cellsOf=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(get(c,r));return o};
const cnt=(a,l,h)=>a.length>=l&&a.length<=h,Z=n=>(v=>isE(v)?v:Math.trunc(v))(toN(ev(n)));
const nums=args=>{const o=[];for(const a of args){const q=rect(a);for(const v of q?cellsOf(q):[toN(ev(a))]){if(isE(v))return v;if(typeof v=='number')o.push(v)}}return o};
const agg=(a,f)=>{const x=nums(a);return isE(x)?x:f(x)},sm=x=>x.reduce((s,y)=>s+y,0);
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||isE(x)||rank(x)!=rank(v))continue;const o=ord(x,v);if(!t){if(o==0)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const side=(a,l)=>{if(!cnt(a,1,2))return V;const t=toS(ev(a[0])),n=a.length==2?Z(a[1]):1;return isE(t)?t:isE(n)?n:n<0?V:l?t.slice(0,n):n?t.slice(-n):''};
const part=(a,k)=>{if(a.length!=1)return V;const n=Z(a[0]);if(isE(n))return n;if(n<61||n>2958465)return U;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const FN={SUM:a=>agg(a,x=>fin(sm(x))),AVERAGE:a=>agg(a,x=>x.length?fin(sm(x)/x.length):D0),MIN:a=>agg(a,x=>x.length?Math.min(...x):0),MAX:a=>agg(a,x=>x.length?Math.max(...x):0),
COUNT:a=>a.reduce((n,x)=>{const q=rect(x);if(q)return n+cellsOf(q).filter(v=>typeof v=='number').length;const v=ev(x);return n+(typeof v=='number'||typeof v=='boolean'||(typeof v=='string'&&!isE(toN(v))))},0),
IF:a=>{if(!cnt(a,2,3))return V;const c=toB(ev(a[0]));return isE(c)?c:c?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{if(!cnt(a,3,4))return V;const v=ev(a[0]);if(isE(v))return v;if(v==null)return A;const q=rect(a[1]);if(!q)return V;const col=Z(a[2]);if(isE(col))return col;const ap=a.length==4?toB(ev(a[3])):true;if(isE(ap))return ap;if(col<1)return V;if(col>q.c2-q.c1+1)return RF;const k=look(v,cellsOf({c1:q.c1,r1:q.r1,c2:q.c1,r2:q.r2}),ap?1:0);return k<0?A:get(q.c1+col-1,q.r1+k)},
INDEX:a=>{if(!cnt(a,2,3))return V;const q=rect(a[0]);if(!q)return V;let r=Z(a[1]);if(isE(r))return r;let c=1;if(a.length==3){c=Z(a[2]);if(isE(c))return c}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)return V;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return RF;return get(q.c1+c-1,q.r1+r-1)},
MATCH:a=>{if(!cnt(a,2,3))return V;const v=ev(a[0]);if(isE(v))return v;if(v==null)return A;const q=rect(a[1]);if(!q)return V;let t=1;if(a.length==3){t=Z(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q.r1!=q.r2&&q.c1!=q.c2)return A;const k=look(v,cellsOf(q),t);return k<0?A:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?cellsOf(q):[ev(x)]){const t=toS(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),LEN:a=>{if(a.length!=1)return V;const t=toS(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(a.length!=3)return V;const p=a.map(Z),e=p.find(isE);if(e)return e;const[y,m,d]=p;if(y<1900||y>9999)return U;const ms=y*12+m-1,yy=Math.floor(ms/12);if(yy<100)return U;const s=Date.UTC(yy,ms-yy*12,1)/864e5+d+25568;return s<61||s>2958465?U:s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(n){const k=n[0];if(k=='l')return n[1];if(k=='g')return n[2]?get(n[1].c1,n[1].r1):V;
if(k=='u'){const v=ev(n[2]);if(n[1]=='+')return v;const x=toN(v);if(isE(x))return x;return n[1]=='%'?x/100:x==0?0:-x}
if(k=='f')return FN[n[1]]?FN[n[1]](n[2]):NM;
const a=ev(n[2]),b=ev(n[3]),op=n[1];
if(op=='&'){const s=toS(a);if(isE(s))return s;const t=toS(b);return isE(t)?t:s+t}
if(OPS.includes(op)){if(isE(a))return a;if(isE(b))return b;const o=ord(a,b);return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0}
const x=toN(a);if(isE(x))return x;const y=toN(b);if(isE(y))return y;
if(op=='/')return y==0?D0:fin(x/y);
if(op=='^'){if(x==0&&y==0)return U;if(x==0&&y<0)return D0;const p=Math.pow(x,y);return Number.isNaN(p)?U:fin(p)}return fin(op=='+'?x+y:op=='-'?x-y:x*y)}
const fmt=v=>isE(v)?v.e:v==null?'0':typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):String(v==0?0:v);
return order.map(ref=>ref+'\t'+fmt(get(...at(ref)))+'\n').join('')}
for(const id of D(I)){M(O+'/'+id,{recursive:true});W(O+'/'+id+'/values.txt',wb(R(I+'/'+id+'/workbook.txt','utf8')))}
