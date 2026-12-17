const bookIcon=svg('0 0 44 36','<path d="M22 8 Q14 1 2 4 V30 Q12 27 22 34 Q32 27 42 30 V4 Q29 1 22 8 V34"/>','bookIcon')
const bookButton='<button id="book">'+bookIcon+'אלבום החיות</button>'
function awardPet(){
 const pool=stats.pets.length%4===3?[9,10,11]:[0,1,2,3,4,5,6,7,8]
 const count=id=>stats.pets.filter(x=>x===id).length
 const fewest=Math.min(...pool.map(count))
 const id=choose(pool.filter(x=>count(x)===fewest))
 stats.sessions++;stats.pets.push(id);stats.stars.push(w);save()
 return id
}
function buttons(){
 return '<div class="choices" dir="ltr"><button data-choice="no">לא</button><button data-choice="yes">כן</button></div>'
}
function bindChoices(){
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>respond(b.dataset.choice))
}
async function hatch(){
 const id=awardPet(),e=epoch
 mode='hatch';busy=true;progress(6)
 main.innerHTML='<section class="unbox"><h2>ביצת הפתעה!</h2>'+egg(id>=9)+'</section>'
 await speak('egg',e)
 if(id>=9)await speak('special',e)
 if(epoch!==e)return
 $('.egg').classList.add('opening');await delay(610)
 if(epoch!==e)return
 showPet(true)
}
function showPet(first=false){
 mode='end';busy=false;miss=0
 const id=stats.pets.at(-1)
 main.innerHTML='<section class="unbox"><h2>'+namesOfPets[id]+'</h2>'+animal(id)+'<h2>את רוצה לשחק שוב?</h2>'+buttons()+'</section>'
 bindChoices()
 if(first)celebrate()
 run(first?['pet'+id,'more']:['more'])
}
function showAlbum(){
 cancel();busy=false;miss=0;mode='album'
 const slots=namesOfPets.map((name,id)=>{
  const count=stats.pets.filter(x=>x===id).length
  if(!count)return '<button disabled aria-label="עדיין בביצה">'+egg(id>=9)+'</button>'
  return `<button data-pet="${id}" aria-label="${name}" class="${id>=9?'rare':''} ${stats.pets.at(-1)===id?'latest':''}">${animal(id)}${count>1?'<small>×'+count+'</small>':''}</button>`
 }).join('')
 main.innerHTML=`<section class="collection"><h2>אלבום החיות של יולי &nbsp; <bdi>${new Set(stats.pets).size} / 12</bdi></h2><div class="albumGrid">${slots}</div><button id="back">חזרה למשחק</button></section>`
 document.querySelectorAll('[data-pet]').forEach(b=>b.onclick=async()=>{
  cancel();const e=epoch
  ac??=new AudioContext({sampleRate:16000});await ac.resume()
  if(e!==epoch)return
  const id=Number(b.dataset.pet)
  // Replay an earned animal without awarding it again.
  main.innerHTML='<section class="unbox replay"><button class="nest" aria-label="חזרה לאלבום">'+egg(id>=9)+'</button><button id="back">חזרה לאלבום</button></section>'
  $('#back').onclick=$('.nest').onclick=showAlbum
  await delay(650)
  if(e!==epoch)return
  const shell=$('.nest .egg')
  shell.classList.add('opening')
  await delay(520)
  if(e!==epoch)return
  const bottom=shell.cloneNode(true)
  shell.classList.add('topHalf')
  bottom.classList.add('bottomHalf')
  $('.nest').append(bottom)
  $('.nest').insertAdjacentHTML('afterbegin',animal(id))
  ring()
  await delay(440)
  if(e!==epoch)return
  await speak('pet'+id,e)
  if(e!==epoch)return
  state()
  await delay(1500)
  if(e===epoch)showAlbum()
 })
 $('#back').onclick=()=>menu();$('#dots').innerHTML='';toggle(false)
}
