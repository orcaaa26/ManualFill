'use strict';
const enc=new TextEncoder(),dec=new TextDecoder(),utf=s=>enc.encode(s),str=x=>dec.decode(x);
const base64=u=>{let b='';for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(b)},bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
function check(x,msg='Invalid XLSX / 文件格式不支持'){if(!x)throw Error(msg)}
const table=Array.from({length:256},(_,c)=>{for(let i=0;i<8;i++)c=c&1?(c>>>1)^0xedb88320:c>>>1;return c})
function crc(u){let c=-1;for(let a of u)c=table[(c^a)&255]^(c>>>8);return (~c)>>>0}
async function unzip(u){
 let v=new DataView(u.buffer,u.byteOffset,u.length),a=i=>v.getUint16(i,true),b=i=>v.getUint32(i,true),i=u.length-22,z=new Map(),total=0;
 check(u.length<=16e6,'16 MB max');
 while(i>=0&&b(i)!==0x06054b50)i--;check(i>=0&&a(i+10)<3000);
 let n=a(i+10),j=b(i+16);
 for(let k=0;k<n;k++){
  check(b(j)===0x02014b50&&!(a(j+8)&1));let fn=str(u.slice(j+46,j+46+a(j+28))),m=a(j+10),o=b(j+42),size=b(j+24);
  check(!fn.includes('..')&&!z.has(fn)&&[0,8].includes(m)&&b(o)===0x04034b50&&(total+=size)<64e6);
  o+=30+a(o+26)+a(o+28);let data=u.slice(o,o+b(j+20));
  if(m===8){let reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),dest=new Uint8Array(size),p=0;
   while(true){let {done,value}=await reader.read();if(done)break;dest.set(value,p);p+=value.length}check(p===size);data=dest}
  check(data.length===size&&crc(data)===b(j+16));z.set(fn,data);j+=46+a(j+28)+a(j+30)+a(j+32)
 }check(z.has('xl/workbook.xml')&&!z.has('xl/vbaProject.bin'));return z
}
function zip(z){
 let files=[],directory=[],pos=0,sz=0;
 const header=n=>{let u=new Uint8Array(n),v=new DataView(u.buffer);return [u,(i,x)=>v.setUint16(i,x,true),(i,x)=>v.setUint32(i,x,true)]}
 for(let [name,buf] of z){
  let f=utf(name),[h,w,d]=header(30),[c,cw,cd]=header(46);
  d(0,0x04034b50);w(4,20);w(6,2048);w(12,33);d(14,crc(buf));d(18,buf.length);d(22,buf.length);w(26,f.length);
  cd(0,0x02014b50);cw(4,20);c.set(h.subarray(4),6);cd(42,pos);files.push(h,f,buf);directory.push(c,f);pos+=30+f.length+buf.length;sz+=46+f.length
 }
 let [tail,w,d]=header(22);d(0,0x06054b50);w(8,z.size);w(10,z.size);d(12,sz);d(16,pos);return new Blob([...files,...directory,tail],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
const all=(p,t)=>Array.from(p.getElementsByTagNameNS('*',t)),one=(p,t)=>all(p,t)[0],attr=(p,t)=>p?.getAttribute(t),xml=(z,f)=>{check(z.has(f));let doc=new DOMParser().parseFromString(str(z.get(f)),'application/xml');check(!doc.doctype&&!one(doc,'parsererror'));return doc},saveXML=(z,f,d)=>z.set(f,utf(new XMLSerializer().serializeToString(d)))
function link(z,f,node){
 let folder=f.slice(0,f.lastIndexOf('/')+1),id=node.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
 let r=all(xml(z,folder+'_rels/'+f.slice(folder.length)+'.rels'),'Relationship').find(x=>attr(x,'Id')===id);check(r&&attr(r,'TargetMode')!=='External');return decodeURIComponent(new URL(attr(r,'Target'),'https://local.invalid/'+f).pathname.slice(1))
}
async function book(b64){
 let z=await unzip(bytes(b64)),f='xl/workbook.xml',ss=z.has('xl/sharedStrings.xml')?all(xml(z,'xl/sharedStrings.xml'),'si').map(n=>n.textContent):[];
 return {z,ss,sheets:all(xml(z,f),'sheet').map(n=>({name:attr(n,'name'),path:link(z,f,n)}))}
}
function letter(j){let s='';while(j){j--;s=String.fromCharCode(65+j%26)+s;j=Math.floor(j/26)}return s}
const col=c=>[...c].reduce((n,k)=>26*n+k.charCodeAt(0)-64,0);
function sheet(w,i=0){
 let f=w.sheets[i].path,doc=xml(w.z,f),rows=all(doc,'row'),cells=new Map(),vals=new Map(),langs=[],hr,skip=new Set();
 check(rows.length<=12000,'12,000 rows max');
 for(let r of rows){let heads=[];
  for(let c of all(r,'c')){
   let a=attr(c,'r');check(/^[A-Z]{1,3}[1-9]\d{0,6}$/.test(a)&&+a.match(/\d+/)[0]===+attr(r,'r')&&!cells.has(a));let t=attr(c,'t'),v=one(c,'v')?.textContent||'';if(t==='s'){v=w.ss[+v];check(typeof v==='string')}if(t==='inlineStr')v=one(c,'is')?.textContent||'';
   cells.set(a,c);vals.set(a,v||'');if(one(c,'f')||(!['inlineStr','s','str'].includes(t)&&v!==''))skip.add(a);
   if(!hr&&/^[A-Z]{2,3}(?:-[A-Z]{2})?$/.test(v.trim()))heads.push([v.trim(),a.replace(/\d/g,'')])
  }
  if(!hr&&heads.length>1&&heads.some(h=>h[0]==='EN')){hr=+attr(r,'r');langs=heads}
 }
 check(hr&&new Set(langs.map(x=>x[0])).size===langs.length,'Need unique language headings including EN / 请检查语言表头');
 let en=langs.find(h=>h[0]==='EN')[1],targets=langs.filter(h=>h[0]!=='EN'),data=[];
 for(let r of rows){let n=+attr(r,'r'),src=vals.get(en+n);if(n<=hr||!src?.trim()||skip.has(en+n))continue;
  for(let [l,c] of targets)data.push({id:c+n,l,src,v:vals.get(c+n)||'',row:n,locked:skip.has(c+n)})
 }
 check(data.length<=30000,'30,000 target cells max');
 for(let m of all(doc,'mergeCell')){let [a,b]=attr(m,'ref').split(':');if(!b)continue;check([a,b].every(x=>/^[A-Z]{1,3}[1-9]\d{0,6}$/.test(x)));
  let x=col(a.replace(/\d/g,'')),y=col(b.replace(/\d/g,'')),p=+a.match(/\d+/)[0],q=+b.match(/\d+/)[0];
  for(let [l,c] of targets)if(col(c)>=x&&col(c)<=y)for(let k=p;k<=Math.min(q,p+12000);k++)if(c+k!==a)skip.add(c+k)
 }
 return {f,doc,rows,cells,vals,en,targets,data:data.filter(t=>!skip.has(t.id)),hr}
}
function images(z,s,apply){
 let draw=one(s.doc,'drawing');if(!draw)return 0;
 let path=link(z,s.f,draw),d=xml(z,path),anchors=[...d.documentElement.children].filter(n=>one(n,'from')&&one(n,'pic')),uid=Math.max(0,...all(d,'cNvPr').map(t=>+attr(t,'id'))),n=0;
 const from=a=>one(a,'from'),at=(a,k)=>+one(from(a),k).textContent;
 let busy=new Set(anchors.map(a=>at(a,'col')+':'+at(a,'row')));
 for(let a of anchors){
  if(at(a,'col')!==col(s.en)-1||at(a,'row')<s.hr-1)continue;
  for(let [l,c] of s.targets){
   let x=col(c)-1,key=x+':'+at(a,'row');if(busy.has(key)||s.vals.get(c+(at(a,'row')+1)))continue;
   busy.add(key);n++;if(!apply)continue;
   let clone=a.cloneNode(true);for(let k of all(clone,'col'))k.textContent=+k.textContent+x-at(a,'col');
   let id=one(clone,'cNvPr');id.setAttribute('id',++uid);id.setAttribute('name','Figure '+uid);d.documentElement.append(clone)
  }
 }if(n&&apply)saveXML(z,path,d);return n
}
function output(w,i,items,pics){
 let s=sheet(w,i),z=new Map(w.z),ns=s.doc.documentElement.namespaceURI,rows=new Map(s.rows.map(r=>[+attr(r,'r'),r])),valid=new Set(s.data.map(x=>x.id));
 for(let a of items){
  check(valid.has(a.id));if(a.v===(s.vals.get(a.id)||''))continue;
  check(a.v.length<=32767&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(a.v),'Invalid Excel text');
  let c=s.cells.get(a.id),r=rows.get(a.row);
  if(!c){c=s.doc.createElementNS(ns,'c');c.setAttribute('r',a.id);let j=col(a.id.replace(/\d/g,''));r.insertBefore(c,all(r,'c').find(e=>col(attr(e,'r').replace(/\d/g,''))>j)||null)}
  c.setAttribute('t','inlineStr');let node=s.doc.createElementNS(ns,'is'),t=s.doc.createElementNS(ns,'t');t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=a.v;node.append(t);c.replaceChildren(node)
 }
 if(pics)images(z,s,true);saveXML(z,s.f,s.doc);return zip(z)
}
