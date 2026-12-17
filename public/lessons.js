// Keep the original dashboard and progress fields. Each math skill also
// has an independent practice stage, driven only by completed attempts.
stats.practice??=skills.map(()=>({stage:0,run:0}))
stats.sessions??=0
stats.memory??={quick:{stage:0,run:0},hidden:{stage:0,run:0}}
stats.memory.estimate??={stage:0,run:0}
const specialTasks=['quick','both','estimate','gap','hidden']
function updatePractice(correct){
 const t=stats.memory[q.variant] || stats.practice[q.i]
 if(correct&&!attempt){
  if(++t.run>=2){t.stage=Math.min(4,t.stage+1);t.run=0}
 }else{
  t.run=0
  if(!correct)t.stage=Math.max(0,t.stage-1)
 }
}
function planRounds(){
 const stages=stats.practice.map(t=>t.stage)
 const weakest=choose(skills.map((_,i)=>i).filter(i=>stages[i]===Math.min(...stages)))
 const task=stats.sessions%3===2?'':specialTasks[(stats.sessions-Math.floor(stats.sessions/3))%specialTasks.length]
 // Alternate the two practice slots in each six-adventure cycle.
 const bigCount=stats.sessions%6===2
 const extra=task?5:bigCount?0:weakest
 const goal=4, stretch=rand(3)===0?1:0
 const plans=[]
 function arrange(rest,path=[]){
  if(!rest.length){plans.push(path);return}
  for(const i of new Set(rest)){
   if(i===path.at(-1)||[3,4].includes(i)&&![0,3,4].includes(path.at(-1)))continue
   const left=rest.slice();left.splice(left.indexOf(i),1)
   arrange(left,[...path,i])
  }
 }
 const opening=rand(3)
 const kinds=[0,1,2,3,4,extra]
 kinds.splice(kinds.indexOf(opening),1)
 arrange(kinds,[opening])
 const smallerFirst=rand(2)===1
 const askSmaller=pos=>order[pos]===2&&(order.indexOf(2)===pos?smallerFirst:!smallerFirst)
 const cache=new Map()
 function candidates(pos,prev,left,high){
  const key=[pos,prev,left,high].join()
  if(cache.has(key))return cache.get(key)
  const i=order[pos],options=[]
  for(let n=1;n<=12;n++){
   if(pos===0&&n>7)continue
   if(bigCount&&i===0&&order.indexOf(0)!==pos&&n<=5)continue
   if(i===2&&(askSmaller(pos)?n>=(pos===0?7:12):n<2))continue
   if(i===3&&n<=prev||i===4&&n>=prev)continue
   if([3,4].includes(i)&&Math.abs(n-prev)>3+Number(stages[i]>=2))continue
   if(i===5){
    if(task==='quick'&&(n<2||n>3+Math.min(1,stats.memory.quick.stage)))continue
    if(task==='hidden'&&n>2+Math.min(1,stats.memory.hidden.stage)||task==='both'&&(n<3||n>7+stages[3]))continue
    if(task==='gap'&&(n<=1||n>=12)||task==='estimate'&&n<5)continue
   }
   if(n>10&&task==='estimate'&&i===5)continue
   const nextLeft=left-Number(n>=5&&n<=10)
   const nextHigh=high-Number(n>10)
   if(nextLeft<0||nextHigh<0||nextLeft+nextHigh>5-pos)continue
   if(pos<5&&!candidates(pos+1,n,nextLeft,nextHigh).length)continue
   options.push(n)
  }
  cache.set(key,options)
  return options
 }
 while(plans.length){
  order=plans.splice(rand(plans.length),1)[0];cache.clear()
  if(candidates(0,0,goal,stretch).length)break
 }
 const questionsSoFar=[]
 let prev=0,left=goal,high=stretch
 questions=order.map((kind,pos)=>{
  const variant=kind===5?task:''
  const i=variant?({quick:0,both:3,estimate:2,gap:1,hidden:4})[task]:kind
  let options=candidates(pos,prev,left,high)
  // Sometimes show the inverse operation, but avoid predictable backtracking.
  if(pos>=2&&[3,4].includes(kind)&&[3,4].includes(order[pos-1])&&options.length>1&&rand(4)){
   options=options.filter(n=>n!==questionsSoFar[pos-2])
  }
  const close=options.filter(n=>Math.abs(n-prev)<=2)
  const ans=choose([3,4].includes(kind)&&close.length&&rand(2)?close:options)
  questionsSoFar.push(ans)
  const n=kind===4?prev:ans
  let b=kind>=3?Math.abs(ans-prev):0
  const smaller=askSmaller(pos)
  if(kind===2){
   const room=smaller?(pos===0?7:12)-n:n-1
   const gap=Math.min(room,pos===0?2:Math.max(1,3-stages[2]))
   const distance=stages[2]>=3&&pos!==0?1:gap+rand(room-gap+1)
   b=n+(smaller?distance:-distance)
  }
  if(variant==='estimate'){
   const stage=stats.memory.estimate.stage
   const maxSmall=Math.min(n-(stage>=3?2:3),3+stage)
   b=1+rand(maxSmall)
  }
  if(variant==='both')b=1+rand(n-1)
  if(variant==='hidden')b=1+rand(5-n)
  const prompt=smaller?'smaller':variant||(i>=3?(b===1?skills[i]+'Single'+w:(i===3?'plus':'minus')+b):i?skills[i]:'count'+w)
  const obj={i,n,b,ans,smaller,start:[3,4].includes(kind)?prev:n,prompt,variant,left:rand(2)?n:b,
   varied:kind===0&&stages[0]>=2&&rand(2)===1}
  left-=Number(ans>=5&&ans<=10);high-=Number(ans>10);prev=ans
  return obj
 })
 const eligible=questions.filter(t=>!t.variant&&t.i>=3&&stages[t.i]>=1&&t.b<=2)
 if(eligible.length&&stats.sessions%2===1)choose(eligible).predict=true
}
function specialField(){
 const {variant,ans,b}=q
 if(variant==='gap')return '<div class="sequence" dir="ltr">'+[ans-1,'?',ans+1].map(x=>'<span>'+x+'</span>').join('')+'</div>'
 if(variant==='quick')return tray(ans)
 if(variant==='both'||variant==='hidden'){
  const hidden=variant==='hidden',first=hidden?b:ans-b,second=hidden?ans:b
  const columns=layouts[first][0]+layouts[second][0]
  return '<div class="parts'+(hidden?' hiddenSet':'')+'" style="--columns:'+columns+'">'+tray(first)+(hidden?'<section class="behind">'+tray(second)+'</section>':tray(second))+'</div>'
 }
 return ''
}
async function stageComparison(){
 const area=$('.duo')
 if(area.classList.contains('paired'))return
 const elements=[...area.querySelectorAll('.group,.item')]
 const before=elements.map(el=>el.getBoundingClientRect())
 area.classList.remove('brief');area.classList.add('paired')
 // Align items vertically across the two rows, even when group sizes differ.
 const cols=Math.max(q.n,q.b)
 area.classList.toggle('fewer',!!q.smaller)
 for(const group of area.querySelectorAll('.group')){
  const row=group.querySelector('.tray')
  row.style.setProperty('--unit',Math.min(8,56/cols)+'vh')
  row.style.setProperty('--cols',cols)
  Array.from(row.children).forEach((item,i)=>{
   item.style.gridColumn=String(i%cols+1);item.style.gridRow=String(1+Math.floor(i/cols))
   item.style.animation='none'
   if(i>=Math.min(q.n,q.b))item.classList.add('extraItem')
  })
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const after=elements.map(el=>el.getBoundingClientRect())
 // Move the boxes and their contents from their old screen positions.
 // Account for each parent's changing size so objects stay round in transit.
 const moves=elements.map((el,i)=>{
  const parent=elements.indexOf(el.closest('.group'))
  const a=before[parent],b=after[parent]
  const frames=Array.from({length:17},(_,j)=>{
   const t=1-j/16
   const sx=1+t*(a.width/b.width-1),sy=1+t*(a.height/b.height-1)
   const dx=t*(a.left-b.left),dy=t*(a.top-b.top)
   if(i===parent)return {transformOrigin:'0 0',transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'}
   const from=before[i],to=after[i]
   const x=(to.left+t*(from.left-to.left)-b.left-dx)/sx-(to.left-b.left)
   const y=(to.top+t*(from.top-to.top)-b.top-dy)/sy-(to.top-b.top)
   const size=1+t*(from.width/to.width-1)
   return {transformOrigin:'0 0',transform:'translate('+x+'px,'+y+'px) scale('+size/sx+','+size/sy+')'}
  })
  return el.animate(frames,{duration:620,easing:'ease-in-out'}).finished
 })
 await Promise.allSettled(moves)
}
function winningColor(){return q.left===q.ans?'redWin':'blueWin'}
function resolveField(){
 $('.field .covered')?.classList.remove('covered')
 if(q.variant==='hidden'){
  $('.hiddenSet > .tray').classList.add('dimmed')
  $('.behind').classList.add('found')
 }
 if(q.i===2){
  $('.duo').classList.remove('brief')
  $('[data-size="'+q.ans+'"]').classList.add('marked')
 }
 if(q.variant==='gap'){const slot=$('.sequence span:nth-child(2)')||$('.field .big');if(slot)slot.textContent=q.ans}
}
async function revealChange(e){
 if(!q.waiting)return
 q.waiting=false
 await moveGroup(e)
}
async function askSpecial(e){
 const task=q.variant
 if(task==='hidden'){
  await speak('look',e)
  if(e!==epoch)return
  await delay(1950-120*stats.memory.hidden.stage);if(e!==epoch)return
  $('.behind').classList.add('covered')
 }else if(task==='quick'){
  const trayEl=$('.field > .tray')
  trayEl.style.visibility='hidden'
  await speak('peek',e);if(e!==epoch)return
  trayEl.style.visibility=''
  await delay(2150-125*stats.memory.quick.stage);if(e!==epoch)return
  $('.field > .tray').classList.add('covered')
 }
 if(task==='estimate'){
  const boxes=$('.duo')
  boxes.classList.add('brief')
  await speak(task,e)
  if(e!==epoch)return
  boxes.classList.remove('brief')
  // Listen immediately, including while both groups can still be seen.
  setTimeout(()=>{if(e===epoch)boxes.classList.add('brief')},2800-125*stats.memory.estimate.stage)
 }else await speak(task,e)
}
