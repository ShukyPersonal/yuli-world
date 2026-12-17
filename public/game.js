const guides=['לוּלוּ','קֶשֶׁת','זִיגִי']
const main=$('main'),names=['בית התותים','עמק הקשת','בין הכוכבים'],themes=['cafe','magic','space'],skills=['count','digit','compare','add','sub'],labels=['Counting','Numerals','Comparison','Addition','Subtraction']
const rand=n=>Math.floor(Math.random()*n),choose=a=>a[rand(a.length)],other=i=>(i+1+rand(2))%3
let stats=JSON.parse(localStorage.yuli2||'null')||{stars:[],skills:skills.map(()=>({tries:0,first:0,level:4,streak:0})),repeats:0}
stats.pets??=[]
let w=stats.stars.length?other(stats.stars.at(-1)):rand(3),mode='home',round,q,miss,attempt,lines,order,questions,busy=false,paused=false,introduced=false
const save=()=>localStorage.yuli2=JSON.stringify(stats),toggle=b=>{$('footer').className=b?'':'idle';$('#home').hidden=!b}
const ready=fetch('lines.json').then(r=>r.json()).then(v=>lines=v)
setInterval(()=>fetch('/ping').catch(()=>{}),25000)
function menu(msg=''){
 document.body.classList.remove('adventure')
 off();mode='home';busy=false;paused=false;toggle(false);backdrop(w);$('#dots').innerHTML=''
 main.innerHTML=`<div class="start"><h1>העולם של יולי</h1><div class="pick">${seq(3,i=>`<button data-world="${i}" class="${w===i?'selected':''}">${friend(i)}<strong class="guideName">${guides[i]}</strong>${names[i]}</button>`)}</div><button class="primary" id="start">▶ &nbsp; בואי נשחק</button><div class="prizes"><button id="tap">משחק בלחיצה</button></div></div>`
 $('#dots').innerHTML=bookButton;if(stats.pets.length)$('#book').insertAdjacentHTML('afterbegin',animal(stats.pets.at(-1)));$('#book').onclick=()=>showAlbum()
 state(msg);$('#start').onclick=start;$('#tap').onclick=async()=>{off();ac??=new AudioContext({sampleRate:16000});await ac.resume();begin()}
 document.querySelectorAll('[data-world]').forEach(b=>b.onclick=()=>{w=+b.dataset.world;menu()})
}
async function start(){
 off();const e=epoch;mode='start';state('מפעילה את המיקרופון…');$('#start').disabled=true
 try{await mic(e)}catch{
 if(epoch!==e)return
 menu('צריך לאשר גישה למיקרופון בכרום • <button id="manual">משחק בלחיצה</button>')
 $('#manual').onclick=async()=>{await ac.resume();begin()};return
 }
 if(e===epoch){fetch('/warm').catch(()=>{});begin()}
}
function begin(){
 document.body.classList.add('adventure')
 round=0;planRounds()
 toggle(true);next()
}
function welcome(){
 mode='welcome';busy=true;toggle(false);$('#home').hidden=false;$('#dots').innerHTML=''
 main.innerHTML='<div class="guide">'+friend(w)+'<span class="trail">'+guides[w]+'</span></div>'
 const e=epoch
 ;(async()=>{
  await speak(themes[w],e)
  if(!introduced)await speak('intro',e)
  await delay(420)
  if(epoch!==e)return
  introduced=true;toggle(true);mode='play';run([],true)
 })()
}
function next(){
 cancel();miss=attempt=0
 if(round===6){
 return hatch()
 }
 q=questions[round]
 if(!round)return welcome()
 mode='play';run([],true,!q.variant&&q.i>=3)
}
// Half-width tracks center a shorter final row without moving the counting order.
const layouts=[[],[1],[2],[3],[4],[3,2],[3,3],[4,3],[4,4],[3,3,3],[5,5],[4,4,3],[4,4,4]]
function arrangeTray(row,n){
 const rows=layouts[n],cols=rows[0]
 row.style.setProperty('--tracks',2*cols)
 let i=0
 rows.forEach((length,r)=>{
  for(let c=0;c<length;c++){
   const item=row.children[i++]
   item.style.gridRow=String(r+1)
   item.style.gridColumn=(1+2*c+cols-length)+' / span 2'
  }
 })
}
function tray(n){
 const row=document.createElement('div')
 row.className='tray'
 row.innerHTML=seq(n,()=>bean(w))
 arrangeTray(row,n)
 return row.outerHTML
}
function progress(n){
 $('#dots').innerHTML='<div class="progress"><i style="width:'+100*n/6+'%"></i></div>'
}
function questionText(){
 return lines[q.prompt+w]&&/^(plus|minus)/.test(q.prompt)?lines[q.prompt+w]:lines[q.prompt]
}
function draw(settled=false,carry=false){
 progress(round)
 const continuing=carry&&$('.field > .tray')?.children.length===q.start
 if(continuing){
  document.querySelectorAll('.field .item').forEach(el=>el.style.translate='')
  const title=$('.paper h2')
  title.textContent=questionText()
  title.style.visibility='hidden'
  return
 }
 const group=n=>`<div class="group" data-size="${n}">${tray(n)}<strong>${n}</strong></div>`
 let field=specialField()||(q.i===1?`<div class="big">${q.ans}</div>`:q.i===2?`<div class="duo">${group(q.left)+group(q.n+q.b-q.left)}</div>`:tray(settled?q.ans:q.i===3?q.n-q.b:q.n))
 main.innerHTML=`<div class="guide">${friend(w)}</div><section class="paper"><h2>${questionText()}</h2><div class="field">${field}</div><div class="choices" dir="ltr">${seq(12,i=>`<button data-a="${i+1}">${i+1}</button>`)}</div></section>`
 if(q.varied&&!settled&&!carry){
  document.querySelectorAll('.field .item').forEach((item,i)=>item.style.translate='0 '+(i%2?'.55vh':'-.55vh'))
 }
 if(q.variant==='estimate'){
  $('.duo').classList.add('estimate')
  $('.choices').innerHTML='<button class="redBtn" data-a="'+q.left+'">אדום</button><button class="blueBtn" data-a="'+(q.n+q.b-q.left)+'">כחול</button>'
 }
 if(!settled&&!q.variant&&q.i>=3)$('.paper h2').style.visibility='hidden'
 if(settled)document.querySelectorAll('.field .item').forEach(el=>el.style.animation='none')
 document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>respond(+b.dataset.a||b.dataset.a))
}
async function run(parts=[],ask=false,carry=false){
 cancel();const e=epoch;busy=false
 for(const k of parts){await speak(k,e);if(e!==epoch)return}
 if(ask){
 if(parts.length===0)draw(false,carry)
 if(q.variant){
  busy=true;await askSpecial(e)
  if(e!==epoch)return
  busy=false
 }else if(q.i===3||q.i===4){
 busy=true
 await delay(carry?800:1400);if(epoch!==e)return
 $('.paper h2').style.visibility='visible'
 q.waiting=!!q.predict
 if(q.waiting){await speak('predict',e);if(e!==epoch)return}
 const narration=speak(q.prompt,e)
 await delay(260);if(epoch!==e)return
 await Promise.all([narration,q.waiting?null:moveGroup(e)])
 if(epoch!==e)return
 busy=false
 }else await speak(q.prompt,e)
 }
 arm(e)
}
function lightNew(objects){
 for(const item of objects){
  const halo=document.createElementNS('http://www.w3.org/2000/svg','circle')
  halo.setAttribute('cx','50');halo.setAttribute('cy','52');halo.setAttribute('r','51')
  halo.setAttribute('class','arrival')
  item.prepend(halo)
  halo.animate([{opacity:0},{opacity:1,offset:.13},{opacity:1,offset:.72},{opacity:0}],
   {duration:2050,easing:'ease-in-out'}).finished.then(()=>halo.remove(),()=>halo.remove())
 }
}
async function moveGroup(e){
 const row=$('.field > .tray')
 const items=[...row.children]
 row.querySelectorAll('.arrival').forEach(el=>el.remove())
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const ease='cubic-bezier(.35,0,.2,1)'
 const removing=q.i===4
 const staying=removing?items.slice(0,q.ans):items
 const leaving=items.slice(staying.length)
 const waitFor=animations=>Promise.allSettled(animations.map(a=>a.finished))
 if(removing){
  await waitFor(leaving.map((el,i)=>el.animate([
    {opacity:1,translate:'0 0',scale:1},
    {opacity:0,translate:'0 -32px',scale:.54}
  ],{duration:reduced?0:420,delay:reduced?0:i*48,fill:'forwards',easing:ease})))
  if(e!==epoch)return
 }
 // Measure each surviving object before and after layout in the same frame.
 const old=staying.map(el=>el.getBoundingClientRect())
 leaving.forEach(el=>el.remove())
 if(!removing)row.insertAdjacentHTML('beforeend',seq(q.b,()=>bean(w)))
 arrangeTray(row,q.ans)
 const added=[...row.children].slice(staying.length)
 added.forEach(el=>el.style.animation='none')
 const dest=staying.map(el=>el.getBoundingClientRect())
 const moves=staying.map((el,i)=>el.animate([
   {translate:(old[i].left-dest[i].left)+'px '+(old[i].top-dest[i].top)+'px'},
   {translate:'0 0'}
 ],{duration:reduced?0:520,easing:ease}))
 added.forEach((el,i)=>moves.push(el.animate([
   {opacity:0,scale:.6,translate:'0 -24px'},
   {opacity:1,scale:1,translate:'0 0'}
 ],{duration:reduced?0:430,delay:reduced?0:340+i*50,fill:'backwards',easing:ease})))
 await waitFor(moves)
 if(epoch===e&&added.length)lightNew(added)
}
async function hint(auto=false){
 cancel();mode='play';busy=true;attempt++;const e=epoch
 const model=attempt>=2
 const field=$('.field')
 await revealChange(e);if(e!==epoch)return
 if(q.variant==='quick'||q.variant==='hidden')resolveField()
 if(q.i===1&&!field.querySelector('.tray')){
  field.classList.add('numberClue')
  if(q.variant==='gap')field.classList.add('gapClue')
  field.insertAdjacentHTML('beforeend',tray(q.ans))
 }
 if(q.i===2){
  await stageComparison();if(e!==epoch)return
  await speak(q.variant==='estimate'?'colorPair':q.smaller?'pairLess':'pair',e)
  if(e!==epoch)return
  if(model)resolveField()
 }else{
  const countOn=q.i===3&&!q.variant
  const after=q.i===4&&!q.variant
  const all=Array.from(field.querySelectorAll(q.variant==='hidden'?'.behind .item':'.item'))
  const gap=q.variant==='gap'
  const start=gap?q.ans-1:countOn?q.start:0
  if(gap)all.slice(0,start).forEach(x=>x.classList.add('baseItem'))
  if(countOn){
   all.slice(0,start).forEach(x=>x.classList.add('baseItem'))
   lightNew(all.slice(start))
  }
  await speak(gap?'step':countOn?'onward':after?'remain':model?'help':'listen',e)
  if(e!==epoch)return
  if(countOn||gap){
   await speak(start,e)
   if(e!==epoch)return
   await delay(360)
  }
  for(let i=start;i<all.length;i++){
   if(e!==epoch)return
   const object=all[i]
   let began=performance.now()
   await speak(i+1,e,()=>{
    began=performance.now()
    object.style.animation='none'
    object.classList.add('hot')
    countNote(i)
   })
   if(e!==epoch)return
   if(i===all.length-1&&!model&&stream?.active){
    busy=false
    arm(e)
   }
   // Give short number words the same unhurried beat as longer ones.
   await delay(Math.max(350,1250-(performance.now()-began)))
   object.classList.remove('hot')
  }
  all.forEach(x=>x.classList.remove('baseItem'))
 }
 if(e!==epoch)return
 if(model){
  if(q.variant==='gap')resolveField()
  else if(q.i===1&&e===epoch)$('.field .big').textContent=q.ans
  if(q.variant==='estimate')await speak(winningColor(),e)
  else {await speak('answer',e);await speak(q.ans,e)}
  if(e===epoch)finish(false,auto)
  return
 }
 if(busy){busy=false;arm(e)}
}
function celebrate(){
 ring()
 for(let i=0;i<46;i++){
 const el=document.createElement('i');el.className='flash'
 el.style.cssText=`left:${35+rand(40)}%;--x:${rand(96)-48}vw;--y:${rand(115)-48}vh;background:${choose(['#ffda48','#fa6483','#5ae3cf','#b699ff'])}`
 document.body.append(el);setTimeout(()=>el.remove(),1600)
 }
}
let lastEffort=-1
function praise(){
 if(!attempt)return 'yes'+rand(4)
 if(!q.tried)return 'effort1'
 lastEffort=choose([0,1,2].filter(i=>i!==lastEffort))
 return 'effort'+lastEffort
}
async function finish(correct,skipScore=false){
 cancel();busy=true;const e=epoch,t=stats.skills[q.i]
 await revealChange(e);if(e!==epoch)return
 resolveField()
 if(q.variant||q.predict){await delay(850);if(e!==epoch)return}
 if(!skipScore){
 updatePractice(correct)
 if(!stats.memory[q.variant]){
 t.tries++
 if(correct&&!attempt){t.first++;if(++t.streak>=2){t.level=Math.min(12,t.level+1);t.streak=0}}
 else {t.streak=0;if(!correct)t.level=Math.max(3,t.level-1)}
 }
 save()
 }
 if(correct){ring();$('.guide')?.classList.add('cheer');if(!q.variant)$('.field').classList.remove('numberClue','compareClue');if(!q.variant&&q.i===1)$('.field').innerHTML='<div class="big">'+q.ans+'</div>';await delay(230)
 if(q.variant==='estimate')await speak(winningColor(),e)
 await speak(praise(),e)}
 else await delay(600)
 await delay(550);if(e===epoch){$('.guide')?.classList.remove('cheer');round++;next()}
}
async function goodbye(k){
 off();busy=true;const e=epoch;await speak(k,e);if(e===epoch)menu()
}
function respond(a){
 if(busy||paused||mode==='home'||mode==='start')return
 cancel()
 if(a==='stop')return goodbye('pause')
 if(mode==='end'){
 if(a==='repeat'||a==='help')return run(['more'])
 if(a==='yes'){w=other(w);backdrop(w);begin();return}
 if(a==='no'||++miss>=3)return goodbye('bye')
 return run(['more'])
 }
 if(a==='repeat'){mode='play';return run([],true)}
 if(a==='help')return hint()
 if(typeof a==='number'){
 miss=0
 if(a===q.ans)return finish(true)
 q.tried=true
 return hint()
 }
 stats.repeats++;save()
 miss++
 if(miss===1&&a!=='silent'&&q.variant==='estimate'&&!attempt)return run([],true)
 if(miss===1)return run([a==='silent'?'cue':q.variant==='estimate'?'estimate':'only'])
 if(miss===2&&!attempt)return hint(true)
 if(miss>=3&&a==='silent')return goodbye('pause')
 attempt=1;return hint(true)
}
function parents(){
 const was=mode;paused=true;off();busy=false
 $('#info').innerHTML=`<h2>Yuli’s adventures</h2><p>${stats.stars.length} adventures completed · ${stats.repeats} unanswered or unclear turns</p><table><tr><th>Skill</th><th>First try*</th><th>Range</th></tr>${stats.skills.map((t,i)=>`<tr><td>${labels[i]}</td><td>${t.first} / ${t.tries}</td><td>1–12</td></tr>`).join('')}</table><p>Each adventure mixes all five skills. Four answers are from 5 to 10, with occasional practice at 11 or 12. Each addition or subtraction continues the previous group.</p><p>*Completed questions solved before a hint. A misheard number can affect the results. These are practice counts, not a skill assessment.</p><p>After the green microphone appears, say a number, שוב to repeat, עזרה for a hint or די to stop. A wrong number starts a hint. A second miss reveals the answer. You can also click an answer. The pause button returns home.</p><p>Each completed set hatches an animal. Every fourth egg is magical. Say כן to play again or לא to finish. The album is on the home screen.</p><p>Audio stays in memory on this Mac. Only progress is stored in this browser. Narration generated with ElevenLabs.</p>`
 $('dialog').showModal()
 $('dialog').onclose=async()=>{
 paused=false
 if(was==='home'||was==='start')return menu()
 if(was==='album')return showAlbum()
 const e=epoch;try{await mic(e)}catch{}
 if(e===epoch){if(was==='welcome')welcome();else if(was==='hatch')showPet();else if(was==='end')run(['more']);else{mode='play';run([],true)}}
 }
}
$('#parent').onclick=parents;$('#close').onclick=()=>$('dialog').close()
$('#home').onclick=()=>menu();$('#repeat').onclick=()=>respond('repeat');$('#help').onclick=()=>respond('help')
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&mode!=='home')menu()})
window.addEventListener('pagehide',off)
ready.then(()=>menu())
