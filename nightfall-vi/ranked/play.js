// The workbench, journal and question share one view. Updating a workbench
// position must not discard the answers someone is still writing.
const sessions = new WeakMap()
const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const lines = value => esc(value)
  .replace(/\n　{5,}([^\n]+)$/u,'<span class="author">$1</span>')
  .replaceAll('\n','<br>')
const number = value => String(value).padStart(2,'0')
const button = (title,op,cl='') => '<button type="button" data-do="'+op+'" class="'+cl+'">'+esc(title)+'</button>'
const action = title => '<button class="gold" type="submit">'+esc(title)+'</button>'
const paper = (svg,alt) => '<img class="desk-paper" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'" alt="'+esc(alt)+'">'

function typeTray(title,raw){
 const [columns,...rows]=raw.trim().split('\n').map(row=>row.trim().split(/\s+/))
 return '<table class="type-tray" aria-label="'+esc(title)+'"><thead><tr><td></td>'+
   columns.map(letter=>'<th scope="col">'+esc(letter)+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(([label,...letters])=>'<tr><th scope="row">'+esc(label)+'</th>'+
     letters.map(letter=>'<td>'+esc(letter)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}

function shows(rows,stage){
 return rows.map(([a,b],i)=>'<section class="evidence"><h3>'+esc(a)+'</h3>'+
   (stage==='unseal'&&i===0?typeTray(a,b):'<p>'+lines(b)+'</p>')+'</section>').join('')
}

function mount(root,lang){
 const en=lang==='en'
 const t=(zh,english)=>en?english:zh
 root.lang=en?'en':'zh-Hant'
 root.innerHTML='<div class="story"><div class="gallery-page"></div></div>'+
   '<dialog aria-labelledby="gallery-drawer-heading"><div class="tools"></div></dialog>'+
   '<div role="status" id="gallery-notice" hidden></div>'
 const $=selector=>root.querySelector(selector)
 const app=$('.gallery-page'),panel=$('dialog'),tools=$('.tools'),notice=$('#gallery-notice')
 const tabs={town:t('街景','Town'),log:t('行記','Journal'),desk:t('物匣','Case'),stats:t('局冊','Record')}
 const headings={town:t('鎮上走走','Around town'),log:t('行記與收條','Journal and receipts'),desk:t('裱畫攤 · 工作案','Mounter’s workbench'),stats:t('本局紀錄','Visit record')}
 const nav='<header><div class="logo"><img src="./mist.svg" alt="">'+t('霧港','Fog Harbor')+' <i>1937</i></div>'+
   '<nav aria-label="'+t('隨身物件','Field tools')+'">'+Object.entries(tabs).map(([k,title])=>button(title,'tab/'+k)).join('')+'</nav></header>'
 const chop='<b class="chop" aria-hidden="true">'+t('霧<br>港','F<br>H')+'</b>'
 let game,send,working=false,clock,timer,clockDelta=0,queue=[],side
 function flash(message){
   ;(panel.open?panel:root).append(notice)
   clearTimeout(timer)
   notice.textContent=message
   notice.hidden=!message
   if(message)timer=setTimeout(()=>notice.hidden=true,5200)
 }
 function formField(f,i){
   if(f.commands){
     queue[i]=[]
     return '<fieldset class="commands" data-q="'+i+'"><legend>'+esc(f.label)+'</legend>'+
       '<div class="strip" aria-live="polite"></div><div class="btns">'+
       f.commands.map((c,k)=>button(c,'add/'+i+'/'+k)).join('')+button(t('退一步','Undo'),'back/'+i,'sub')+
       button(t('重來','Reset'),'reset/'+i,'sub')+'</div></fieldset>'
   }
   const id=' name="field'+i+'" required '
   return '<label>'+esc(f.label)+(f.options?'<select'+id+'><option value="">'+t('請選擇','Choose…')+'</option>'+
     f.options.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select>':
     '<input'+id+'maxlength="90" autocomplete="off" autocapitalize="off" spellcheck="false">')+'</label>'
 }
 function redraw(index){
   const box=$('[data-q="'+index+'"]'),picked=queue[index]
   box.querySelector('.strip').innerHTML=Array.from({length:7},(_,i)=>'<span>'+(esc(picked[i])||number(i+1))+'</span>').join('')
   box.querySelectorAll('[data-do^="add/"]').forEach((b,k)=>{
     const step=game.page.fields[index].commands
     b.disabled=picked.length>=7||picked.includes(step[k])||((k<4)&&picked.includes(step[k^1]))
   })
   box.querySelectorAll('.sub').forEach(b=>b.disabled=!picked.length)
 }
 function refreshTime(){
   clearTimeout(clock)
   const counter=$('#gallery-wait')
   if(!counter||!root.isConnected||root.hidden)return
   const sec=Math.max(0,Math.ceil((game.until-Date.now()-clockDelta)/1000))
   counter.textContent=sec?t('稍候 '+sec+' 秒','Wait '+sec+' s'):''
   $('#gallery-answer [type="submit"]').disabled=sec>0
   if(sec)clock=setTimeout(refreshTime,250)
 }
 function presentation(){
   const piece=game.presentation
   const letter=piece.letter?'<section class="folio-letter"><h2>'+t('母親的信','A letter from Mother')+'</h2><p>'+lines(piece.letter)+'</p></section>':''
   const back=piece.line?'<form id="gallery-answer" class="telegram" autocomplete="off">'+
    '<div class="dispatch"><span>'+t('匣背附電　／　霧港電報局','On the back of the case · Fog Harbor Telegraph Office')+'</span><b>'+
    t('電報編號','Telegram')+' <em>'+esc(piece.line.split(' / ')[0])+'</em></b></div>'+
    '<samp>'+esc(piece.line)+'</samp>'+action(game.page.submit)+'</form>':''
   return '<div class="folio"><article><div class="folio-heading"><div class="folio-kicker">'+
    t('霧港美術協會　／　秋季回顧展','Fog Harbor Art Society · Autumn retrospective')+'</div><h1>'+
    (piece.line&&!en?'《'+esc(piece.title)+'》':esc(piece.title))+'</h1><div class="folio-state"><span>'+
    t('館藏交付完成','Collection delivered')+'</span></div></div>'+
    '<figure class="folio-case"><div class="folio-plaque">'+t('終幕　·　典藏匣','Finale · The case')+'</div>'+
    '<img src="./casket.svg" width="600" height="530" alt="'+t('青色鎏金的匣蓋已開，一葉白舟停在微光裡。','An open teal case edged in gold. A white boat rests in the glow.')+'">'+
    '<figcaption>'+lines(piece.note)+'</figcaption></figure>'+
    '<div class="folio-record"><div class="folio-receipt"><div><div class="folio-owner">'+
    (piece.line?t('領取人','Collected by'):t('寄還人','Returned by'))+' <strong>'+esc(piece.owner)+'</strong></div>'+
    '<div class="folio-ref">'+lines(piece.certificate)+'</div></div><span class="stamp">'+t('霧港<br>結清','FOG<br>PAID')+'</span></div>'+
    '<div class="folio-story">'+lines(piece.ending)+'</div>'+letter+back+'</div></article></div>'
 }
 function exileNotice(){
   const e=game.exile
   if(game.stage!=='frame'||!e)return ''
   return '<section class="exile" role="status"><div><strong>'+t('落畫　·　已回到候車室','Swept back to the waiting room')+'</strong>'+
     '<small>'+t('第 '+esc(e.visit)+' 次入畫','Visit '+esc(e.visit))+' / '+esc(e.from)+'</small></div>'+
     '<p>'+lines(e.message)+'</p></section>'
 }
 function reflection(){
  return '<div class="painting water" role="img" aria-label="'+t('一輪白月映著水中的霧港與渡船','A white moon reflected in the water beside Fog Harbor and the ferry')+'">'+
    '<div class="shore"></div><div class="reflection"></div>'+
    '<svg viewBox="0 0 360 288" preserveAspectRatio="none" aria-hidden="true" fill="none">'+
    '<g stroke="#ffeac0" stroke-width=".7"><path d="M0 173h360M25 175h86m94 1h136M9 180h70m160 0h29M46 186h67m55 2h36m49-1h53M23 195h63m114 4h47M56 206h48m178-2h58M1 222h47m101-2h47M25 242h89m-6 16h42m-96 8h45" opacity=".55"/>'+
    '<ellipse cx="273" cy="223" rx="55" ry="6" opacity=".5"/><ellipse cx="273" cy="223" rx="37" ry="3" opacity=".7"/><ellipse cx="142" cy="199" rx="25" ry="3" opacity=".5"/></g>'+
    '<path fill="#ffefce" opacity=".8" d="M56 184h21l-2 2H58zm-6 6h32l-4 2H49zm8 5h16l4 2H55zm-11 6h30l6 2H49zm9 7h19l-3 2H54zm-3 7h11l9 1H56zm8 7h9v1h-9z"/></svg>'+
    '<span>'+t('畫外水面　／　霧港','Beyond the frame · Fog Harbor')+'</span></div>'
 }
 function sidebar(inside,mirror){
   const opened=game.stage==='unseal'
   const award=game.history.at(-1)?.reward
   const art=mirror?reflection():opened?
     '<div class="painting opened"><img src="./casket.svg" alt="'+t('敞開的畫匣','An open painting case')+'"></div>':
     '<div class="painting"><img src="./harbour.webp" alt="'+t('暮雨中的霧港渡口','Fog Harbor ferry landing in the evening rain')+'"><span>'+
     (inside?t('港曆四十年　·　畫中','Harbor Year 40 · Inside the painting'):t('最後一班渡船　／　霧港','The Last Ferry · Fog Harbor'))+'</span></div>'
   const caption=mirror?t('鏡花水月','The Reflection'):t('雨中的畫廊','The Rain Gallery')
   const marks=mirror?'<div class="tide">'+t('新卷　','New folio ')+number(mirror.index)+' / '+number(mirror.total)+
    '<progress value="'+Number(mirror.index)+'" max="'+Number(mirror.total)+'" aria-label="'+t('鏡花水月進度','Reflection progress')+'"></progress></div>':''
   return '<aside>'+art+'<div class="asidebody"><span class="eyebrow">'+
    (en?'NIGHTFALL · VI':mirror?'THE REFLECTION':'THE RAIN GALLERY')+'</span><h2>'+caption+'</h2>'+marks+
    (award?'<div class="recent"><small>'+t('新入行記','Latest entry')+'</small><p>'+lines(award)+'</p></div>':'')+
    '<div class="sig">'+esc(game.player)+'<span>'+esc(game.id)+'</span></div></div></aside>'
 }
 function draw(){
   const inside=['canvas','boats','name'].includes(game.stage)
   const mirror=game.stage==='mirror'&&game.mirror
   $('.story').className='story '+(mirror?'moon':inside?'past':'')
   const p=game.page
   queue=[]
   if(game.presentation)app.innerHTML=nav+presentation()
   else{
     const visit=inside||game.exile?'<small class="visit">'+(inside?'':t('下次　','Next · '))+
       t('第 '+esc(game.visit)+' 次入畫','Visit '+esc(game.visit))+'</small>':''
     const article=exileNotice()+'<div class="ribbon"><span>'+esc(p.location)+'</span>'+visit+chop+'</div>'+
       '<h1>'+esc(p.title)+'</h1><p class="lead">'+lines(p.story)+'</p>'+
       '<div class="exhibits">'+shows(p.exhibits,game.stage)+'</div>'+
       '<form id="gallery-answer" autocomplete="off"><h3>'+lines(p.ask)+'</h3>'+
       (game.stage==='boats'?'<p class="muted">'+t('每件七個動作。選一面、一種對摺、兩角、兩舷及一次撐開，按動作順序記錄。','Seven actions per sample. Record a face, a fold, both corners, both sides and an opening in action order.')+'</p>':'')+
       '<div class="fields">'+p.fields.map(formField).join('')+'</div><div class="send"><span id="gallery-wait"></span>'+action(p.submit)+'</div></form>'
     app.innerHTML=nav+'<div class="layout">'+sidebar(inside,mirror)+'<article>'+article+'</article></div>'
   }
   queue.forEach((_,i)=>redraw(i))
   const title=$('h1')
   title.tabIndex=-1
   title.focus({preventScroll:true})
   window.scrollTo(0,0)
 }
 function desk(){
   const d=game.desk
   let content='<div class="seats">'
   for(let k=0;k<2;k++){
     const x=d.items[d.slots[k]]
     const title=k?t('乙席','B'):t('甲席','A')
     content+='<section class="seat"><h3>'+title+' · '+(x?esc(x.name):t('空','Empty'))+'</h3>'
     if(x){
       content+=paper(x.svg,x.name)+'<p>'+esc(d.details[k])+'</p><div class="btns">'+button(t('翻面','Flip'),'tool/flip/'+k)+button(t('右轉','Turn right'),'tool/turn/'+k)+
         (!x.canPress?'':button(x.flat?t('收折','Fold'):t('起壓','Flatten'),'tool/press/'+k))+button(t('收回','Put away'),'tool/put/'+k)+'</div>'
     }else content+='<div class="blank">'+t('可放置一件物品','Space for one item')+'</div>'
     content+='</section>'
   }
   content+='</div>'
   if(d.whole){
     const [memo,title,...rows]=d.whole.caption.split('\n')
     const marks=rows.map(row=>'<span>'+esc(row)+'</span>').join(' ')
     content+='<div class="together">'+paper(d.whole.svg,d.whole.tag)+'<p>'+esc(memo)+'<span class="imprint">'+esc(title)+'</span>'+
       '<span class="marks">'+marks+'</span><br>'+esc(d.whole.tag)+' / '+esc(d.whole.stamp)+'</p></div>'
   }
   content+='<h3 class="shelf">'+t('物匣','Case')+'</h3>'+d.items.map((x,i)=>'<div class="object">'+esc(x.name)+'<div class="btns">'+button(t('置甲席','Place A'),'tool/place/0/'+i)+button(t('置乙席','Place B'),'tool/place/1/'+i)+'</div></div>').join('')
   return content
 }
 function cardList(list,old=false){
   return list.map(c=>'<div class="'+(old?'old-card':'card')+'"><b>'+esc([c.route,c.name].filter(Boolean).join(' · '))+'</b>　'+esc(c.no)+
     (c.names?'<small>'+t('聯署　','Signed by ')+esc(c.names.join(t('、',', ')))+'</small>':'')+'</div>').join('')
 }
 function logbook(){
   const archived=game.oldCards?.length
   const cards=(archived&&game.cards.length?'<h3 class="shelf">'+t('新卷','New folios')+'</h3>':'')+cardList(game.cards)+
     (archived?'<h3 class="shelf">'+t('舊卷','Old folios')+'</h3>'+cardList(game.oldCards,true):'')
   const history=game.history.map(e=>'<details data-stage="'+esc(e.stage)+'"><summary>'+esc(e.location)+'　'+esc(e.title)+'</summary><p>'+lines(e.story)+'</p>'+
     shows(e.exhibits,e.stage)+'<p>'+esc(e.ask)+'</p><p class="answers">'+e.fields.map((f,k)=>esc(f.label)+'　'+esc([e.values[k]].flat().join(' → '))).join('<br>')+
     '</p><p>'+lines(e.reward)+'</p></details>').reverse().join('')
   if(!history)return cards||'<p>'+t('還沒有收進來的單據。','No papers filed yet.')+'</p>'
   return '<div class="log-search"><input id="log-query" type="search" aria-label="'+t('搜尋行記','Search journal')+'" placeholder="'+t('搜尋行記、收條、作答','Search journal, receipts and entries')+'">'+
     '</div><div id="stubs">'+cards+'</div><p id="log-empty" hidden>'+t('沒有相符的紀錄。','No matching records.')+'</p>'+history
 }
 function searchLog(query){
   const normal=x=>x.normalize('NFKC').replace(/\s/g,'').toLowerCase()
   const term=normal(query)
   let found=false
   for(const row of tools.querySelectorAll('#stubs,details[data-stage]')){
     row.hidden=!normal(row.textContent).includes(term)
     if(!row.hidden)found=true
   }
   $('#log-empty').hidden=found
 }
 function stats(){
   const seconds=Math.max(0,Math.floor((Date.now()+clockDelta-game.started)/1000))
   return '<p>'+t('挑戰者　','Challenger · ')+esc(game.player)+'<br>'+t('局號　','Visit · ')+esc(game.id)+'<br>'+
    t('有效提交　','Attempts · ')+game.tries+' / '+t('退件　','Returned · ')+game.misses+'<br>'+
    t('已用時　'+seconds+' 秒','Elapsed · '+seconds+' seconds')+'</p><p>'+
    t('進度按次保存。若中途離開，請用原瀏覽器回到入口。切勿清除網站資料。可隨時翻閱行記、街景、物匣。連續三次錯誤後開始等候，最長六十秒。',
    'Progress is saved after each action. To resume, return in the same browser with site data intact. You can revisit the town, journal and case at any time. A wait starts on the third consecutive mistake and can grow to sixty seconds.')+'</p>'
 }
 function openPanel(which,keep=false){
   const top=keep?panel.scrollTop:0
   const focus=keep?document.activeElement?.dataset.do:''
   side=which
   const body=which==='desk'?desk():which==='log'?logbook():which==='town'?game.street.map(([area,name,text])=>'<details><summary>'+esc(area)+'　'+esc(name)+'</summary><p>'+lines(text)+'</p></details>').join(''):stats()
   const relay=document.getElementById('copyScene')
   const copy=relay&&!relay.hidden?button(t('複製文字','Copy text'),'copy'):''
   tools.innerHTML='<div class="bar"><h2 id="gallery-drawer-heading">'+headings[which]+'</h2><div class="drawer-buttons">'+copy+
     button(t('返回','Back'),'close')+'</div></div><section class="contents">'+body+'</section>'
   if(which==='desk'&&game.presentation&&!game.page)tools.querySelectorAll('[data-do^="tool/"]').forEach(el=>el.disabled=true)
   if(!panel.open)panel.showModal()
   if(focus)Array.from(tools.querySelectorAll('[data-do]')).find(b=>b.dataset.do===focus)?.focus({preventScroll:true})
   panel.scrollTop=top
 }
 tools.addEventListener('input',e=>{
   if(e.target.id==='log-query')searchLog(e.target.value)
 })
 panel.addEventListener('close',()=>{root.append(notice);notice.hidden=true})
 async function copyDrawer(){
   const body=tools.querySelector('.contents')
   const text=headings[side]+'\n\n'+body.innerText
   try{
     await navigator.clipboard.writeText(text)
     flash(t('已複製畫面文字。','Visible text copied.'))
   }catch{
     const range=document.createRange()
     range.selectNodeContents(body)
     const selection=window.getSelection()
     selection.removeAllRanges()
     selection.addRange(range)
     flash(t('已選取畫面文字，請手動複製。','Visible text selected. Copy it manually.'))
   }
 }
 async function move(action){
   if(working)return
   working=true
   try{await send(action)}
   catch{
     // The shell displays errors outside the drawer.
     if(panel.open)flash(t('操作未完成，請返回查看訊息。','Action not confirmed. Go back to see the message.'))
   }finally{working=false}
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-do]')
   if(!b||working)return
   const [op,k,j,q]=b.dataset.do.split('/')
   if(op==='tab')openPanel(k)
   if(op==='close')panel.close()
   if(op==='copy')copyDrawer()
   if(op==='tool')move({type:'desk',op:k,slot:+j,...(q===undefined?{}:{item:+q})})
   if(op==='add'){queue[k].push(game.page.fields[k].commands[j]);redraw(k)}
   if(op==='back'){queue[k].pop();redraw(k)}
   if(op==='reset'){queue[k]=[];redraw(k)}
 })
 root.addEventListener('submit',e=>{
   e.preventDefault()
   if(working||e.target.id!=='gallery-answer'||!game.page)return
   const values=game.page.fields.map((field,i)=>field.commands?[...queue[i]]:e.target.elements['field'+i].value)
   if(values.some(v=>Array.isArray(v)&&v.length!==7)){
     flash(t('每件樣本都要記下七個動作。','Record seven actions for each sample.'))
     return
   }
   move({type:'submit',screen:game.screen,values})
 })
 return (view,dispatch,note,now)=>{
   const changed=game?.screen!==view.screen
   game=view
   send=dispatch
   clockDelta=(now??Date.now())-Date.now()
   if(changed){
     if(panel.open)panel.close()
     notice.hidden=true
     draw()
   }else{
     if(panel.open&&side==='desk')openPanel(side,true)
     if(note)flash(note)
   }
   refreshTime()
 }
}

export function render(root,view,send,lang,note,serverNowMs){
 if(!sessions.has(root))sessions.set(root,mount(root,lang))
 sessions.get(root)(view,send,note,serverNowMs)
}
