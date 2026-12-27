'use strict';
const $=s=>document.querySelector(s),T=(a,b)=>en?b:a,E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),btn=(t,f,c='',attr='')=>'<button class="'+c+'" onclick="'+E(f)+'" '+attr+'>'+t+'</button>',opt=(v,t,ok)=>'<option value="'+E(v)+'" '+(ok?'selected':'')+'>'+E(t)+'</option>';
const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10','M4 4H8V20H4ZM11 4V20M15 5L20 19','M4 3H20V21H4ZM7 12L11 16L17 8','M6 4H20V18H10L4 22V4ZM8 9H16M8 13H13','M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L16 14','M3 7H9M14 7H21M3 17H14M18 17H21M9 5H13V9H9ZM14 15H18V19H14Z','M12 16V3M6 9L12 3L18 9M3 15V21H21V15','M4 12H20M14 6L20 12L14 18'];
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
let en=false,page=0,zoom=100,src,ref,base,si=0,ri=0,filename='Tower.xlsx',refname='Reference.xlsx',job='TF-08 · Tower fan',pics=true,bank=[],historyList=[],session=null,drafts={},undo=[],filter='issues',lang='',searchLang='',query='',offset=0,pickMode,timer,secret,salt,locked=false,saveQ=Promise.resolve(),busy=false,preferSample=true;
const keyName='manualfill-portfolio-4-v1',vault=()=>({bank,historyList}),newId=()=>base64(crypto.getRandomValues(new Uint8Array(12))),bdi=(t,l)=>'<bdi dir="'+(['AR','FA','HE','UR'].includes(l)?'rtl':'auto')+'">'+E(t||'—')+'</bdi>';
const norm=s=>s.normalize('NFKC').replace(/[⁄]/g,'/').replace(/′′|[“”]/g,'"').replace(/[٠-٩۰-۹]/g,x=>String(x.charCodeAt(0)&15)).replace(/[\u200e\u200f\u061c]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
function spacing(s){return s.replace(/^(\s*[0-9٠-٩۰-۹]{1,2}[.)])(?=\p{L})/gmu,'$1 ')}
function parts(s){
 let v=norm(spacing(s).replace(/^\s*(?:[0-9٠-٩۰-۹]{1,2}[.)、](?=\s)|[①-⑳])\s*/gm,''));
 return {steps:(spacing(s).match(/^\s*(?:[0-9٠-٩۰-۹]{1,2}[.)、](?=\s)|[①-⑳])/gm)||[]).length,nums:(v.match(/\d+\/\d+|\d+(?:[.,]\d+)?/g)||[]).map(x=>x.replace(',','.')).sort().join('|'),units:(v.match(/(?<=\d)\s*(?:mm|cm|kg|hz|kw|v|w|m|°c|°f)\b/g)||[]).map(x=>x.trim()).sort().join('|'),vars:(s.match(/\{[^{}]+\}/g)||[]).sort().join('|')}
}
function risk(a,b){
 let x=parts(a),y=parts(b);
 if(!b.trim()||b.includes('###'))return 'missing';
 if(x.nums!==y.nums)return 'number';if(x.units!==y.units)return 'unit';if(x.vars!==y.vars)return 'variable';
 if(x.steps!==y.steps)return 'steps';return ''
}
const labels={missing:['没有找到译文','No translation found'],number:['数字和英文不同','Different numbers'],unit:['请核对单位','Check units'],variable:['变量与英文不同','Placeholder changed'],steps:['编号条数不同，请核对内容','Check the number of steps'],same:['这里还是英文','Still in English'],conflict:['找到多种译法，请选择','Choose a translation'],existing:['已有译文与参考表不同','Existing text differs'],space:['已补编号空格','Spacing corrected'],format:['编号后缺少空格','Missing space after number'],auto:['已自动填写','Filled'],keep:['已保留','Kept'],done:['已确认','Reviewed'],manual:['已手动修改','Edited']};
const msg=k=>T(...labels[k]),hard=k=>['number','unit','variable','steps'].includes(k);
function candidates(list){
 let index=new Map();for(let a of list){if(a.off||!a.v.trim()||a.v.includes('###'))continue;let k=a.l+'|'+norm(a.src);if(!index.has(k))index.set(k,[]);let arr=index.get(k);if(!arr.some(r=>r.v===a.v))arr.push({v:a.v,from:a.from})}return index
}
function processCell(a,index,audit){
 let refs=index.get(a.l+'|'+norm(a.src))||[],v=a.v,old=v,reason='',filled=false,fixed=false;
 if(v.trim()&&v.trim()!=='###'){
  reason=risk(a.src,v)|| (refs.some(r=>r.v===v)?'keep':norm(a.src)===norm(v)?'same':refs.length?'existing':'keep')
 }else if(audit||!refs.length){reason='missing';if(!audit&&/\d|[⅐-⅞¼½¾]/.test(a.src)&&/["″”]$/.test(a.src))v=a.src}
 else if(refs.length>1)reason='conflict';
 else{reason=risk(a.src,refs[0].v);if(!reason){v=refs[0].v;reason='auto';filled=true}}
 if(spacing(v)!==v){if(!audit){v=spacing(v);fixed=true}if(['auto','keep'].includes(reason))reason=audit?'format':'space'}
 return {...a,v,old,refs,reason,filled,fixed,issue:!['keep','auto','space'].includes(reason)}
}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,4200)}
function modal(title,html,yes,fn){
 let m=$('#modal');m.innerHTML='<h2>'+E(title)+'</h2><div class="scroll">'+html+'</div><p id="error" class="danger"></p><footer>'+btn(T('取消','Cancel'),"document.querySelector('dialog').close()")+'<button class="primary" id="yes">'+yes+'</button></footer>';
 $('#yes').onclick=async()=>{let b=$('#yes');b.disabled=true;try{await fn();m.close()}catch(e){$('#error').textContent=e.message;b.disabled=false}};m.showModal()
}
function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function scale(n){zoom=n?Math.max(80,Math.min(180,zoom+n*10)):100;document.body.style.fontSize=zoom*.15+'px';$('#zoom').textContent=zoom+'%'}
async function derive(pass,s){let k=await crypto.subtle.importKey('raw',utf(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function persist(){
 if(!secret)return;
 let data=utf(JSON.stringify(vault())),k=secret,s=salt;
 saveQ=saveQ.catch(()=>{}).then(async()=>{let iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,data);localStorage.setItem(keyName,JSON.stringify([s,iv,new Uint8Array(cipher)].map(base64)))});
 try{await saveQ}catch(e){toast(T('本机空间不足，改动仅在本次会话有效。','Save failed. Changes are in memory only.'))}
}
function unlock(){
 let prior=locked;
 modal(prior?T('解锁本地库','Unlock vault'):T('设置密码并保存到本机','Save locally with a password'),'<p>'+(prior?T('请输入之前设置的密码。','Enter your existing password.'):T('请设置至少 10 个字符的密码。以后打开时需要输入，忘记后无法找回。','Set a password of at least 10 characters. You will need it to reopen your data. There is no password recovery.'))+'</p><input class="wide" id="pass" type="password" autocomplete="off">',T('确认','Confirm'),async()=>{
 let pw=$('#pass').value;check(pw.length>=10,T('请输入至少 10 位密码','Use at least 10 characters'));
 if(prior){let [s,iv,c]=JSON.parse(localStorage.getItem(keyName)).map(bytes),k=await derive(pw,s);let obj;try{obj=JSON.parse(str(await crypto.subtle.decrypt({name:'AES-GCM',iv},k,c)))}catch{throw Error(T('密码不正确或存档损坏','Wrong password or damaged vault'))}
 salt=s;secret=k;bank=obj.bank;historyList=obj.historyList;locked=false
 }else{salt=crypto.getRandomValues(new Uint8Array(16));secret=await derive(pw,salt);await persist();try{await saveQ}catch{secret=null;throw Error(T('浏览器未允许保存或空间不足','Storage unavailable or full'))}}
 render()})
}
function go(n){page=n;offset=0;render();window.scrollTo(0,0)}
function openPick(mode){pickMode=mode;$('#up').value='';$('#up').click()}
async function loadFile(f,mode){
 if(!f)return;check(f.size<=16e6&&/\.xlsx$/i.test(f.name),'Excel .xlsx · 16 MB max');let raw=base64(new Uint8Array(await f.arrayBuffer())),w=await book(raw);
 let valid=w.sheets.findIndex((_,i)=>{try{return sheet(w,i).data.length>0}catch{return false}});check(valid>=0,'EN + target language headers required / 未找到语言表头');
 if(mode==='source'){src={raw,w};si=valid;filename=f.name;job=f.name.slice(0,-5);preferSample=false;ref=null;pics=false}
 else if(mode==='ref'){ref={raw,w};refname=f.name;ri=valid}
 else{let opts=w.sheets.map((x,i)=>opt(i,x.name,i===valid)).join('');modal(T('导入参考译文','Import memory'),E(f.name)+'<select id="which" class="wide">'+opts+'</select>',T('确认导入','Import'),()=>{let i=+$('#which').value;addRows(sheet(w,i).data,f.name+' / '+w.sheets[i].name);render()});return}
 render();toast(T('文件已载入','Workbook loaded'))
}
function sample(){src=base;ref=sampleRef;si=ri=0;filename='Tower.xlsx';refname='Reference.xlsx';preferSample=true;job='TF-08 · Tower fan';pics=true;render()}
function selectSheet(b,idx,name){return '<select class="wide" onchange="switchSheet(this,'+name+')">'+b.w.sheets.map((x,i)=>opt(i,x.name,i===idx)).join('')+'</select>'}
function switchSheet(el,isRef){try{sheet((isRef?ref:src).w,+el.value);if(isRef)ri=+el.value;else si=+el.value}catch(e){toast(e.message)}render()}
function intro(title,desc){return '<div class="intro"><h1>'+title+'</h1><p>'+desc+'</p></div>'}
function home(audit){
 let s=sheet(src.w,si);
 return intro(audit?T('检查已有译文','Check translations'):T('新建回填任务','New fill task'),audit?T('只检查原表，不写入译文或图片。','Inspect the workbook without editing it.'):T('使用本地参考译文填充工作表，再集中复核差异。','Fill a worksheet from local references, then review the differences.'))+
 '<div class="grid"><section class="panel"><div class="spread"><h3>'+T('选择文件','Choose a file')+'</h3><small>.xlsx · 16 MB</small></div><div style="height:12px"></div>'+
 btn(icon(7)+E(filename)+'<small>'+T('点击更换或拖入 Excel','Choose another file or drop an Excel workbook')+'</small>',"openPick('source')",'drop wide','id="drop"')+
 '<div class="field"><div><label>'+T('工作表','Worksheet')+'</label>'+selectSheet(src,si,false)+'</div><div><label>'+T('任务名称','Task name')+'</label><input id="name" value="'+E(job)+'" class="wide" oninput="job=this.value"></div></div>'+
 '<label>'+T('参考表','Reference workbook')+' <small>· '+T('可选','Optional')+'</small></label><div class="row">'+btn(E(ref?refname:T('添加参考表','Add reference')),"openPick('ref')",'grow')+(ref?'<div class="grow">'+selectSheet(ref,ri,true)+'</div>'+btn(T('移除','Remove'),'ref=null;render()','link'):'')+'</div>'+
 '<div class="line"><small>'+T('本地翻译库','Local memory')+' · '+bank.filter(x=>!x.off&&(preferSample||x.from!=='TF-08')).length+' '+T('条可用','active')+'</small></div>'+
 (audit?'':'<label><input type="checkbox" '+(pics?'checked':'')+' onchange="pics=this.checked"> '+T('将英文列的插图复制到空白语种列','Copy English illustrations to empty target columns')+'</label>')+
 '<div class="spread foot"><small>'+s.data.length+' '+T('个目标格','target cells')+'</small>'+btn((audit?T('开始检查','Run checks'):T('开始回填','Start fill'))+icon(8),'runTask('+audit+')','primary','id="start"')+'</div></section><div>'+
 '<section class="panel hero"><img alt="TF-08" src="'+art+'"><div class="eyebrow">TF-08　/　DEMO</div><h2>'+T('塔扇使用指南','Tower fan')+'</h2><p>'+T('虚构样品 · 8 种语言','Synthetic · 8 languages')+'</p>'+btn(preferSample&&ref===sampleRef?T('重置样品','Reset sample'):T('载入样品','Load sample'),'sample()')+'</section><section class="panel"><h2>'+T('语言分布','Language coverage')+'</h2><div class="row">'+s.targets.map(([l])=>'<span class="tag">'+E(l)+'</span>').join('')+'</div><p style="margin-top:12px">EN → '+s.targets.length+' '+T('种目标语言','target languages')+'</p></section></div></div><section class="panel"><div class="spread"><h3>'+T('最近任务','Recent tasks')+'</h3>'+btn(T('全部历史','View all'),'go(5)','link')+'</div>'+historyRows(3)+'</section>'
}
let sampleRef;
async function runTask(audit,force=false){
 if(!force&&Object.keys(drafts).length){modal(T('开始另一项任务','Start another task'),T('当前草稿还没有生成版本，继续会丢失草稿。','Uncommitted edits will be lost.'),T('继续','Continue'),()=>runTask(audit,true));return}
 if(busy)return;busy=true;let b=$('#start');b.disabled=true;b.textContent=T('正在处理…','Processing…');
 try{
 let s=sheet(src.w,si),refs=ref?sheet(ref.w,ri).data.map(t=>({...t,from:refname+' · '+t.id})):[],idx=candidates([...refs,...bank.filter(a=>preferSample||a.from!=='TF-08')]);
 let cells=s.data.map(a=>processCell(a,idx,audit));check(cells.length,T('没有可处理的文本','No target cells'));
 let count=pics&&!audit?images(src.w.z,s,false):0;
 session={id:newId(),title:job||filename,sheet:src.w.sheets[si].name,si,raw:src.raw,ver:1,audit,cells,count,when:new Date().toISOString()};register()
 }finally{busy=false;b.disabled=false}
}
function register(){historyList.unshift(session);persist();filter='issues';lang='';drafts={};undo=[];go(4)}
function historyRows(n){return historyList.slice(0,n).map((x,i)=>'<div class="spread line"><div><b>'+E(x.title)+'</b>　<small>v'+x.ver+' · '+new Date(x.when).toLocaleString()+'</small></div>'+btn(T('打开复核','Review')+icon(8),'restore('+i+')','link')+'</div>').join('')||'<p class="line">'+T('运行一次回填或检查后，任务会出现在这里。','Run a fill or audit to see it here.')+'</p>'}
function restore(i){if(session===historyList[i])return go(4);let f=()=>{session=historyList[i];drafts={};undo=[];filter='issues';lang='';go(4)};if(Object.keys(drafts).length)modal(T('切换任务','Switch task'),T('当前未生成的改动将丢失。','Uncommitted edits will be lost.'),T('继续','Continue'),f);else f()}
function addRows(rows,source){
 let keys=new Set(bank.map(x=>JSON.stringify([x.l,norm(x.src),x.v,x.from]))),n=0;
 for(let {l,src,v} of rows){let k=JSON.stringify([l,norm(src),v,source]);if(!v.trim()||v.includes('###')||keys.has(k))continue;keys.add(k);bank.push({l,src,v,from:source,off:false});n++}
 persist();toast(T('已加入 ','Added ')+n+T(' 条译文',' translations'))
}
function toggle(i){bank[i].off=!bank[i].off;persist();render()}
function addTerm(){modal(T('录入译文','Add translation'),'<label>EN</label><textarea id="term"></textarea><label>'+T('语种代码','Target code')+'</label><input id="code" value="DE"><label>'+T('译文','Translation')+'</label><textarea dir="auto" id="trans"></textarea>',T('保存','Save'),()=>{let src=$('#term').value.trim(),v=$('#trans').value.trim(),l=$('#code').value.trim().toUpperCase();check(src&&v&&/^[A-Z]{2,3}(-[A-Z]{2})?$/.test(l)&&l!=='EN'&&!v.includes('###'),T('请补齐英文、语种和完整译文','Enter the source, language and translation'));addRows([{src,v,l}],'Manual');render()})}
function bankView(manage){
 return intro(manage?T('翻译库','Translation memory'):T('查询','Search'),manage?T('停用的译文不参与新任务，历史版本不受影响。','Disabled entries are excluded from future tasks.'):T('输入任一语言的关键词或尺寸，查看译文和来源。','Search either language or a dimension to see the source.'))+
 (manage?'<div class="toolbar">'+btn(T('录入译文','Add translation'),'addTerm()','primary')+btn(T('导入 Excel','Import Excel'),"openPick('bank')")+btn(T('载入示例词库','Load demo memory'),"addRows(sheet(sampleRef.w).data,'TF-08');render()")+'</div>':'')+
 '<section class="panel"><div class="row"><input type="search" id="searchTerm" class="grow" value="'+E(query)+'" aria-label="'+T('关键词','Keyword')+'" placeholder="'+T('搜索原文、译文或来源','Search text or source')+'"><select id="target" aria-label="'+T('目标语言','Target language')+'">'+opt('',T('全部语言','All languages'))+[...new Set(bank.map(x=>x.l))].map(l=>opt(l,l,l===searchLang)).join('')+'</select><button class="primary" id="doSearch">'+T('查询','Search')+'</button><button id="resetSearch">'+T('重置','Reset')+'</button></div><div id="hits"></div></section>'
}
function bindSearch(){
 const term=$('#searchTerm'),target=$('#target');
 const refresh=()=>{
  query=term.value;
  searchLang=target.value;
  offset=0;
  renderSearchResults();
 };
 term.oninput=refresh;
 term.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();refresh()}};
 target.onchange=refresh;
 $('#doSearch').onclick=refresh;
 $('#resetSearch').onclick=()=>{term.value='';target.value='';refresh();term.focus()};
 renderSearchResults()
}
function renderSearchResults(){
 let l=searchLang,q=norm(query),arr=bank.map((a,i)=>({...a,i})).filter(a=>(!a.off||page===2)&&(!l||a.l===l)&&[a.src,a.v,a.from].some(t=>norm(t).includes(q))).sort((a,b)=>Number(norm(b.src)===q)-Number(norm(a.src)===q));
 $('#hits').innerHTML=pageBar(arr.length)+(arr.length?'':'<p class="line">'+T('没有找到匹配的译文。试试更短的关键词，或重置语言筛选。','No matches. Shorten the keyword or reset the language filter.')+'</p>')+arr.slice(offset,offset+20).map(x=>'<div class="line"><div class="spread"><b>'+E(x.l)+' · '+E(x.src)+'</b>'+(page===2?btn(x.off?T('恢复','Restore'):T('停用','Disable'),'toggle('+x.i+')','link'):btn(T('复制','Copy'),'copyEntry('+x.i+')','link'))+'</div>'+bdi(x.v,x.l)+'<br><small>'+E(x.from)+(x.off?T(' · 已停用',' · Disabled'):'')+'</small></div>').join('')
 bindPager()
}
async function copyEntry(i){await navigator.clipboard.writeText(bank[i].v);toast(T('已复制','Copied'))}
function pageBar(n){
 if(offset>=n)offset=0;
 const count=Math.ceil(n/20),current=Math.floor(offset/20)+1;
 const label=n+' '+T('条结果','results')+(n>20?' · '+(offset+1)+'–'+Math.min(n,offset+20):'');
 const controls=count<=1?'':'<div class="row"><button id="prevPage" '+(offset?'':'disabled')+'>'+T('← 上一页','← Previous')+'</button><small>'+current+' / '+count+'</small><button id="nextPage" '+(current<count?'':'disabled')+'>'+T('下一页 →','Next →')+'</button></div>';
 return '<div class="spread line"><small role="status">'+label+'</small>'+controls+'</div>'
}
function bindPager(){
 const move=delta=>{
  offset=Math.max(0,offset+delta);
  if(page===4)render();
  else renderSearchResults();
 };
 if($('#prevPage'))$('#prevPage').onclick=()=>move(-20);
 if($('#nextPage'))$('#nextPage').onclick=()=>move(20);
}
function setReviewLanguage(value){lang=value;offset=0;render()}
function subset(){return session.cells.filter(x=>(!lang||x.l===lang)&&(filter==='all'||(filter==='issues'?x.issue:filter==='fixed'?x.fixed:filter==='draft'?drafts[x.id]:filter==='filled'?x.filled:!x.v)))}
function stats(x){let c=x.cells;return '<div class="stats">'+[[T('目标格','Targets'),c.length],[T('自动写入','Filled'),c.filter(y=>y.filled).length],[T('待核对','Review'),c.filter(y=>y.issue).length],[T('格式调整','Formatting'),c.filter(y=>y.fixed).length]].map(([t,v])=>'<div class="panel"><small>'+t+'</small><strong>'+v+'</strong></div>').join('')+'</div>'}
function review(){
 let x=session;if(!x)return intro(T('暂无复核任务','No active review'),T('请先在工作台运行一次回填。','Run a task first.'))+btn(T('工作台','Workspace'),'go(0)','primary');
 let arr=subset(),bar=pageBar(arr.length);
 return '<div class="spread"><div><h1>'+E(x.title)+' <small>v'+x.ver+'</small></h1><p>'+E(x.sheet)+' · '+(x.audit?T('只读检查','Read-only audit'):T('插图复制','Images copied on export')+' × '+x.count)+'</p></div>'+btn(T('导出报告','Export report'),'report()')+'</div>'+stats(x)+
 '<div class="toolbar"><select onchange="filter=this.value;offset=0;render()">'+[['issues','待核对','Needs review'],['all','全部','All'],['filled','已回填','Filled'],['fixed','格式调整','Formatting'],['draft','已选','Selected']].map(([v,a,b])=>opt(v,T(a,b),filter===v)).join('')+'</select><select onchange="setReviewLanguage(this.value)">'+opt('',T('全部语言','All languages'))+[...new Set(x.cells.map(a=>a.l))].map(l=>opt(l,l,lang===l)).join('')+'</select>'+
 (x.audit?'':btn(T('全部采用参考 1','Apply first references'),'batch(true)','primary')+btn(T('全部保留本版','Keep current'),'batch(false)')+btn(T('清空选择','Clear'),'clearAll()')+btn(T('撤销','Undo'),'back()','',undo.length?'':'disabled'))+'</div>'+bar+
 (arr.slice(offset,offset+20).map(card).join('')||'<section class="panel">'+T('当前筛选下没有待处理内容。','No entries for this filter.')+'</section>')+
 (x.audit?'':'<footer class="stick"><small style="margin-right:auto">'+T('已选 ','Selected ')+Object.keys(drafts).length+'</small>'+btn(T('导出本版 Excel','Export this version'),'exportBook()','',Object.keys(drafts).length?'disabled':'')+btn(T('定稿入库','Save reviewed entries'),'finalise()','',Object.keys(drafts).length?'disabled':'')+btn(T('生成新版本','New version'),'confirmNext()','primary',Object.keys(drafts).length?'':'disabled')+'</footer>')
}
function box(t,v,l){return '<div class="copy"><small>'+t+'</small>'+bdi(v,l)+'</div>'}
function firstOnly(v){let m=v.match(/^\s*[1١۱][.)]\s*(.+?)\n\s*[2٢۲][.)]/);return m?.[1]}
function card(a){
 let id=a.id,d=drafts[id],q="'"+id+"'",r=a.refs[0],short=r&&!parts(a.src).steps&&firstOnly(r.v);
 return '<section class="panel review '+(d?'selected':'')+'"><div class="spread"><b>'+E(a.l)+'　'+id+'</b><span class="tag '+(a.issue?hard(a.reason)?'bad':'warn':'')+'">'+msg(a.reason)+'</span></div><div class="field" style="margin-top:12px">'+box('EN',a.src,'EN')+box(T('当前译文','Current'),a.v,a.l)+'</div>'+
 (a.refs.length?'<details '+(a.issue?'open':'')+'><summary>'+T('参考译文','References')+' · '+a.refs.length+'</summary>'+a.refs.map((r,i)=>'<div class="line"><small>#'+(i+1)+'　'+E(r.from)+'</small><br>'+bdi(r.v,a.l)+'</div>').join('')+'</details>':'')+
 (session.audit?'':'<div class="action">'+a.refs.map((r,i)=>btn(T('采用参考 ','Use #')+(i+1),'choose('+q+','+i+')',d?.k===i?'active':'')).join('')+(short?btn(T('仅用第一条','First step only'),'choose('+q+',-2)'):'')+btn(T('保留本版','Keep'),'choose('+q+',-1)',d?.k===-1?'active':'')+btn(T('修改','Edit'),'editCell('+q+')')+(d?btn(T('取消选择','Deselect'),'removeDraft('+q+')','link'):'')+'</div>')+(d?box(T('拟用','Proposed'),d.v,a.l):'')+'</section>'
}
const find=id=>session.cells.find(x=>x.id===id);
function snapshot(){undo.push({...drafts});if(undo.length>20)undo.shift()}
function choose(id,k){let a=find(id);if(k===-1&&(!a.v.trim()||a.v.includes('###')))return toast(T('没有完整译文可保留','No complete text to keep'));snapshot();drafts[id]={k,v:k===-1?a.v:k===-2?firstOnly(a.refs[0].v):a.refs[k].v};render()}
function removeDraft(id){snapshot();delete drafts[id];render()}
function clearAll(){snapshot();drafts={};render()}
function back(){if(undo.length)drafts=undo.pop();render()}
function batch(use){snapshot();let n=0,skipped=0;
 for(let a of subset()){if(!a.issue||drafts[a.id]||(use&&!a.refs.length)||(!use&&!a.v.trim())){skipped++;continue}drafts[a.id]={k:use?0:-1,v:use?a.refs[0].v:a.v};n++}
 render();toast(T('新增 '+n+' 项，跳过 '+skipped+' 项。请预览后生成。','Added '+n+' · skipped '+skipped+'. Preview before saving.'))
}
function editCell(id){let a=find(id);modal(a.l+' · '+id,box('EN',a.src,'EN')+'<textarea rows="5" id="edit" dir="'+(['AR','FA'].includes(a.l)?'rtl':'auto')+'">'+E(drafts[id]?.v??a.v)+'</textarea>',T('采用修改','Use edit'),()=>{let v=$('#edit').value.trim();check(v&&!v.includes('###'),T('请填入完整译文','Enter a complete translation'));snapshot();drafts[id]={k:-3,v};render()})}
function confirmNext(){
 let items=Object.entries(drafts).map(([id,d])=>{let a=find(id),v=spacing(d.v);return {id,a,v,k:d.k,why:risk(a.src,v)}}),warn=items.filter(x=>hard(x.why));
 check(!items.some(x=>x.why==='missing'),T('请补全空白译文或取消选择','Complete or deselect blank entries'));
 let sorted=[...warn,...items.filter(x=>!hard(x.why))];
 modal(T('生成第 ','Create v')+(session.ver+1)+(en?'':' 版'),'<p>'+T('共 ','Total ')+items.length+T(' 项，风险项 ',' · flagged ')+warn.length+'</p>'+sorted.map(({id,a,v,why})=>'<div class="line"><b>'+id+' · '+E(a.l)+'</b> '+(why?'<span class="tag bad">'+msg(why)+'</span>':'')+box('EN',a.src,'EN')+box(T('拟用','Proposed'),v,a.l)+'</div>').join('')+(warn.length?'<label><input type="checkbox" id="ack"> '+T('我已核对以上差异，确认采用所选译文。','I reviewed the flagged differences and accept them.')+'</label>':''),T('确认生成','Create version'),()=>{
 check(!warn.length||$('#ack').checked,T('请先核对差异','Review differences first'));
 let changes=new Map(items.map(x=>[x.id,x]));
 session={...session,id:newId(),ver:session.ver+1,when:new Date().toISOString(),cells:session.cells.map(a=>{let x=changes.get(a.id);return x?{...a,v:x.v,issue:false,override:x.why,reason:x.k===-3?'manual':'done',fixed:a.fixed||x.v!==drafts[a.id].v}:a})};register()
 })
}
function finalise(){let rows=session.cells.filter(a=>!a.issue&&a.reason!=='keep'&&a.v.trim()&&!a.override&&!risk(a.src,a.v));modal(T('保存到翻译库','Save to memory'),T('写入 ','Save ')+rows.length+T(' 条。未确认和仍有参数差异的译文会跳过。',' entries. Unresolved and overridden differences are skipped.'),T('确认保存','Save'),()=>addRows(rows,session.title+' v'+session.ver))}
async function exportBook(){let x=session;download(output(await book(x.raw),x.si,x.cells,x.count>0),'ManualFill-v'+x.ver+'.xlsx')}
function report(){let x=session;let content='<!doctype html><meta charset=utf-8><title>'+E(x.title)+'</title><style>'+document.querySelector('style').textContent+'</style><main><h1>'+E(x.title)+' · v'+x.ver+'</h1>'+stats(x)+x.cells.map(a=>'<section class="panel"><b>'+a.id+' · '+E(a.l)+'　'+msg(a.reason)+'</b> '+(a.override?T('人工确认差异','Accepted difference')+' · '+msg(a.override):'')+'<div class="field">'+box('EN',a.src,'EN')+box(E(a.l),a.v,a.l)+'</div></section>').join('')+'</main>';download(new Blob([content],{type:'text/html'}),'Review-v'+x.ver+'.html')}
function settings(){return intro(T('设置','Settings'),T('离线处理 · 无需账号或 API','Offline · No account or API required'))+'<section class="panel"><h2>'+(secret?T('已开启本机加密保存','Encrypted storage is on'):T('下次打开时保留数据？','Keep your data for next time?'))+'</h2><p>'+T('仅体验样品，无需开启。默认刷新或关闭页面后，你的改动会消失。设置密码后，翻译库、任务原表和已生成版本会加密保存在本机浏览器中，下次输入密码即可继续。未生成的草稿不会保存，下载的文件不会加密。请使用同一浏览器和文件路径，清除浏览器数据可能丢失记录。','Session-only by default. Optional encryption stores memory and generated tasks in this browser. Drafts and downloads are excluded. Moving the HTML or clearing browser data may break access.')+'</p><div class="toolbar">'+(secret?btn(T('锁定','Lock'),'lockNow()'):btn(T('设置密码并保存到本机','Save locally with a password'),'unlock()','primary'))+'</div></section><section class="panel"><h2>'+T('演示文件','Demo files')+'</h2><div class="row">'+btn('Tower.xlsx',"download(new Blob([bytes(demo)]),'Tower.xlsx')")+btn('Reference.xlsx',"download(new Blob([bytes(reference)]),'Reference.xlsx')")+'</div><p>'+T('仅使用可信、已获授权的文件。示例译文未经专业审校。','Use only trusted, authorised workbooks. Sample translations are illustrative.')+'</p></section>'}
async function lockNow(){await saveQ;location.reload()}
function render(){
 let names=[['工作台','Workspace'],['查询','Search'],['翻译库','Memory'],['检查译文','Audit'],['复核','Review'],['历史任务','History'],['设置','Settings']].map(a=>T(...a));
 $('#lang').textContent=en?'简体中文':'English';document.documentElement.lang=en?'en':'zh-CN';
 $('#storage').textContent=secret?T('本地加密','Encrypted'):locked?T('已锁定','Locked'):T('关闭后不保存','Session only');
 $('#nav').innerHTML=names.map((n,i)=>btn(icon(i)+n,'go('+i+')',page===i?'active':'')).join('');
 $('#crumb').textContent='ManualFill　/　'+names[page];
 $('#main').innerHTML=locked?intro(T('本地库已锁定','Local vault locked'),'AES-GCM · PBKDF2')+btn(T('解锁','Unlock'),'unlock()','primary'):[()=>home(false),()=>bankView(false),()=>bankView(true),()=>home(true),review,()=>intro(names[5],T('每次生成都保留上一版。未开启加密保存时，关闭页面后记录会消失。','Each revision is retained. Without encrypted storage, history ends when this tab closes.'))+'<section class="panel">'+historyRows(1000)+'</section>',settings][page]();
 if(!locked&&(page===1||page===2))bindSearch()
 bindPager()
}
window.addEventListener('error',e=>toast(e.message));window.addEventListener('unhandledrejection',e=>toast(e.reason.message||String(e.reason)));
$('#up').onchange=e=>loadFile(e.target.files[0],pickMode);
document.ondragover=e=>e.preventDefault();document.ondrop=e=>{e.preventDefault();if(e.target.closest('#drop'))loadFile(e.dataTransfer.files[0],'source')};
async function start(){
 base={raw:demo,w:await book(demo)};sampleRef={raw:reference,w:await book(reference)};
 src=base;ref=sampleRef;bank=sheet(ref.w).data.map(({l,src,v})=>({l,src,v,off:false,from:'TF-08'}));
 try{locked=!!localStorage.getItem(keyName)}catch{}
 go(({search:1,memory:2,audit:3})[location.hash.slice(1)]||0)
}
start().catch(e=>$('#main').textContent='Use a current Chrome or Edge browser / 请用新版 Chrome 或 Edge 打开。 '+e.message);

