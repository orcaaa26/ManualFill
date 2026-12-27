const xmljs=require('xml-js'),fs=require('fs'),assert=require('node:assert/strict');
class Dom {
 constructor(n){this.n=n}
 get documentElement(){return this.children[0]}
 get children(){return (this.n.elements||[]).filter(x=>x.type==='element').map(x=>new Dom(x))}
 getElementsByTagNameNS(ns,t){return this.children.flatMap(x=>[...(x.n.name.split(':').pop()===t?[x]:[]),...x.getElementsByTagNameNS(ns,t)])}
 getAttribute(k){return this.n.attributes?.[k]}
 getAttributeNS(ns,k){return this.getAttribute('r:'+k)}
 setAttribute(k,v){(this.n.attributes||={})[k]=String(v)}
 setAttributeNS(_,k,v){this.setAttribute(k,v)}
 get textContent(){return (this.n.elements||[]).map(x=>x.type==='text'?x.text:new Dom(x).textContent).join('')}
 set textContent(v){this.n.elements=[{type:'text',text:String(v)}]}
 createElementNS(_,name){return new Dom({type:'element',name})}
 append(c){(this.n.elements||=[]).push(c.n)}
 replaceChildren(c){this.n.elements=[c.n]}
 cloneNode(){return new Dom(structuredClone(this.n))}
 insertBefore(c,ref){this.n.elements.splice(ref?this.n.elements.indexOf(ref.n):this.n.elements.length,0,c.n)}
}
class DOMParser{parseFromString(s){return new Dom(xmljs.xml2js(s))}}
class XMLSerializer{serializeToString(d){return xmljs.js2xml(d.n)}}
let nodes={},document={documentElement:{},querySelector:s=>nodes[s]??={value:'',style:{},showModal(){},close(){}}},window={addEventListener(){},scrollTo(){}},localStorage={getItem(){return this.data},setItem(k,v){this.data=v}},location={hash:''}
let script=fs.readFileSync('ManualFill.html','utf8').split('<script>')[1].split('</script>')[0].split('start().catch')[0]
eval(script+'\n(async()=>{'+fs.readFileSync('tests/checks.js','utf8')+'})().catch(e=>{console.error(e);process.exit(1)})')
