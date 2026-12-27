await start()
// Exercise the registered handlers with a DOM-like receiver whose native
// matches method would fail if an inline name collision were reintroduced.
go(1);
let field=$('#searchTerm'),target=$('#target'),hits=$('#hits');
for(let s of ['#searchTerm','#target','#prevPage','#nextPage','#doSearch']){
 $(s).matches=()=>{throw Error('unexpected Element.matches call')}
}
assert.match(hits.innerHTML,/1–20/);
$('#nextPage').onclick();
assert.match(hits.innerHTML,/21–40/);
for(let k=0;k<4;k++)$('#nextPage').onclick();
assert.match(hits.innerHTML,/101–112/);
$('#prevPage').onclick();
assert.match(hits.innerHTML,/81–100/);
field.value='tower fan';field.oninput();
assert.match(hits.innerHTML,/8 条结果/);
target.value='DE';target.onchange();
assert.match(hits.innerHTML,/1 条结果/);
assert.match(hits.innerHTML,/Turmventilator/);
assert(!hits.innerHTML.includes('Ventilateur colonne'));
field.value='no such phrase';field.onkeydown({key:'Enter',preventDefault(){}});
assert.match(hits.innerHTML,/没有找到/);
field.focus=()=>{};$('#resetSearch').onclick();
assert.match(hits.innerHTML,/1–20/);
go(2);$('#nextPage').onclick();assert.match(hits.innerHTML,/21–40/);
field.value='  TOWER FAN ';target.value='DE';$('#doSearch').onclick();
assert.match(hits.innerHTML,/1 条结果/);
$('#resetSearch').onclick();go(0)

assert.equal(bank.length,112)
await runTask(false)
console.log(session.cells.length,session.count,session.cells.filter(a=>a.issue).map(x=>x.id+' '+x.reason))
assert.equal(session.count,8);assert.equal(session.cells.filter(x=>x.issue).length,14);assert.equal(session.cells.filter(x=>x.filled).length,106)
assert.equal(find('I15').fixed,true)
assert.equal(find('B14').reason,'steps')
assert.equal(find('B7').reason,'number')
assert.equal(risk('⅓"','۱/۳ اینچ'),'')
assert.equal(risk('3.5 mm','3.5 cm'),'unit')
assert.equal(risk('90 V','95 V'),'number')
assert.equal(risk('1. Start','1.بدء'),'')
assert.equal(find('I11').refs[0].v,'⅓ بوصة')
for(let i=0;i<7;i++){go(i);en=!en;render()}
go(4)
batch(true);assert.equal(Object.keys(drafts).length,6);back();assert.equal(Object.keys(drafts).length,0)
choose('B14',-2);batch(true);assert.equal(drafts.B14.k,-2)
confirmNext();await $('#yes').onclick()
assert.equal(session.ver,2)
assert.equal(historyList[1].cells.find(x=>x.id==='I11').v,'⅓"')
assert.equal(find('I11').v,'⅓ بوصة')
assert.equal(find('B14').v,'Wählen Sie eine Stufe.')
let blob=output(await book(session.raw),0,session.cells,true)
let raw=new Uint8Array(await blob.arrayBuffer())
if(process.env.WRITE_SAMPLE==='1')fs.writeFileSync('examples/Result.xlsx',raw)
let result=sheet(await book(base64(raw)))
assert.equal(result.vals.get('B7'),'3 Stufen')
assert.equal(result.vals.get('H11'),'⅓ اینچ')
assert.equal(result.vals.get('I11'),'⅓ بوصة')
await runTask(true);assert.equal(session.count,0);assert.equal(find('B7').v,'4 Stufen')
salt=crypto.getRandomValues(new Uint8Array(16));secret=await derive('test123456',salt);await persist();assert(!localStorage.data.includes('TF-08'))
assert.equal(risk('Use {count}','Use {total}'),'variable');assert.equal(risk('⅓″','⅔ inch'),'number');assert.equal(risk('3.5 mm','3.5 mm'),'');assert.equal(risk('١. عمل','1.Text'),'');assert.equal(risk('Start','1. Start\n2. Stop'),'steps');assert.equal(risk('Start','###'),'missing');let previous=bank.length;
bank=[];historyList=[];locked=true;secret=null;
unlock();$('#pass').value='test123456';await $('#yes').onclick();
assert.equal(bank.length,previous);assert(!locked);assert(historyList.length>=3);
console.log('Search, paging, review, audit, storage round-trip OK');clearTimeout(timer)
