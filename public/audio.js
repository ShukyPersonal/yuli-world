let ac,stream,node,source,gate,playing,epoch=0,voiceOK=true,level=.004
const delay=ms=>new Promise(r=>setTimeout(r,ms)),state=(s='',live=false)=>{
 document.body.classList.toggle('listening',live)
 $('#state').className=live?'live':s.includes('♪')?'speaking':s.includes('רגע')?'thinking':''
 $('#state').setAttribute('aria-label',s)
 if(!s&&!live){$('#state').replaceChildren();return}
 $('#state').innerHTML=(live?svg('0 0 44 44','<rect x="16" y="4" width="12" height="23" rx="6" fill="white"/><path d="M10 20a12 12 0 0 0 24 0M22 32v7M16 39h12" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round"/>'):s.includes('♪')?svg('0 0 44 44','<path d="M6 17H13L24 7V37L13 27H6Z" fill="white"/><path d="M29 14Q37 22 29 30M34 8Q47 22 34 36" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>'):s.includes('רגע')?'…':'')+'<span>'+s+'</span>'
}
let pendingSpeech
const lead=[],answerLeadMs=1000
function cancel(){
 pendingSpeech?.abort();pendingSpeech=null
 lead.length=0
 epoch++;gate=null;playing?.stop();playing=null;document.body.classList.remove('talk');state()
}
function voiceMode(enabled){
 document.body.classList.toggle('byVoice',enabled)
}
function off(){
 voiceMode(false)
 cancel();stream?.getTracks().forEach(t=>t.stop());node?.disconnect();source?.disconnect();stream=null
}
const clips={}
let nextVoiceAt=0
function voiceKey(world,key){
 return (world===0?'':'v'+world+'k')+key
}
function loadVoice(key){
 return clips[key]??=fetch('voice/'+key+'.mp3').then(r=>r.arrayBuffer())
  .then(b=>ac.decodeAudioData(b)).catch(err=>{delete clips[key];throw err})
}
async function speak(k,e,onStart){
 if(epoch!==e)return
 const key=voiceKey(w,k)
 if(stream?.active&&k===themes[w])loadVoice(voiceKey(w,'again')).catch(()=>{})
 state(guides[w]+(w===2?' מדבר':' מדברת')+' • ♪')
 const b=await loadVoice(key)
 const gap=nextVoiceAt-performance.now()
 if(gap>0)await delay(gap)
 if(epoch!==e)return
 document.body.classList.add('talk')
 lead.length=0
 const a=ac.createBufferSource();a.buffer=b;a.connect(ac.destination);playing=a
 const question=mode==='end'?k==='more':mode==='play'&&
  (k===q?.prompt||['only','cue','pair','pairLess','colorPair'].includes(k))
 const cue=question&&stream?.active?setTimeout(()=>{
  if(epoch===e&&playing===a)state('עכשיו תורך',true)
 },Math.max(0,b.duration*1000-answerLeadMs)):null
 onStart?.()
 await new Promise(r=>{a.onended=r;a.start()})
 clearTimeout(cue)
 if(epoch===e){document.body.classList.remove('talk');playing=null;nextVoiceAt=performance.now()+(Number(k)?175:390)}
}
function ring(){
 for(let i=0;i<3;i++){const a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.105
 a.frequency.value=[523,659,784][i];g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.0001,t+.4);a.connect(g);g.connect(ac.destination);a.start(t);a.stop(t+.42)}
}
async function mic(e){
 ac??=new AudioContext({sampleRate:16000});await ac.resume()
 if(e!==epoch)return
 if(stream?.active){voiceMode(true);return}
 const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})
 if(e!==epoch){s.getTracks().forEach(t=>t.stop());return}
 stream=s;voiceMode(true)
 s.getAudioTracks()[0].onended=()=>{if(stream===s){off();state('אפשר לבחור תשובה למטה')}}
 source=ac.createMediaStreamSource(stream);node=ac.createScriptProcessor(512,1,1)
 node.onaudioprocess=({inputBuffer})=>{
 if(!gate&&!playing)return
 const x=inputBuffer.getChannelData(0).slice()
 if(gate)captureFrame(gate,x)
 else if(mode==='play'||mode==='end'){
  // Keep only the last second of echo-cancelled audio, in memory.
  lead.push({x,time:performance.now()})
  if(lead.length>Math.ceil(answerLeadMs/32)+1)lead.shift()
 }
 }
 source.connect(node);node.connect(ac.destination)
}
function captureFrame(g,x){
 let rms=Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)
 $('#state').style.setProperty('--level',1+Math.min(.25,rms*4))
 g.frames.push(x)
 if(!g.begun&&rms<.018)level=.96*level+.04*rms
 if(rms>Math.max(.009,level*2.6)){
 g.count++;g.quiet=0;if(g.count>=2)g.begun=true
 }else{g.quiet++;if(!g.begun)g.count=0}
 if(!g.begun&&g.frames.length>8)g.frames.shift()
 const silence=mode==='end'?23:g.slow?44:g.frames.length-g.quiet>28?37:29
 if(g.begun&&(g.quiet>=silence||g.frames.length>=740)){
 const buf=new Float32Array(g.frames.length*512)
 g.frames.forEach((v,i)=>buf.set(v,i*512))
 gate=null
 if(g.count<3){arm(g.e);return}
 recognize(buf,g.e)
 }
}
async function arm(e,early=false){
 if(e!==epoch)return
 if(!stream?.active){voiceMode(false);state('המיקרופון כבוי • אפשר לבחור תשובה למטה');return}
 state('עכשיו תורך',true)
 const g=gate={e,frames:[],count:0,quiet:0,slow:miss>0||early}
 const cutoff=performance.now()-answerLeadMs-48
 for(const frame of lead.splice(0))if(gate===g&&!early&&frame.time>=cutoff)captureFrame(g,frame.x)
 setTimeout(()=>{if(gate===g&&!g.begun){gate=null;respond('silent')}},miss?20000:14000)
}
async function recognize(buf,e){
 if(e!==epoch)return
 state('רק רגע…')
 // Mid-length counts can trigger a repeated last word with the short-answer
 // prompt. Pad in memory for the local engine's full-utterance mode.
 if(buf.length>=56000&&buf.length<96000){
  const padded=new Float32Array(144000)
  padded.set(buf)
  buf=padded
 }
 // A failed request says nothing about the answer or the microphone.
 // Retry the same in-memory recording only while this turn is current.
 for(const wait of [0,300,900]){
  if(wait)await delay(wait)
  if(e!==epoch)return
  const request=new AbortController()
  pendingSpeech=request
  const timer=setTimeout(()=>request.abort(),15000)
  let data
  try{
   const res=await fetch('/hear',{method:'POST',body:buf,signal:request.signal})
   if(!res.ok)continue
   data=await res.json()
   if(typeof data?.text!=='string'||!Number.isFinite(data.score)||!Number.isFinite(data.silence))continue
  }catch{continue}
  finally{
   clearTimeout(timer)
   if(pendingSpeech===request)pendingSpeech=null
  }
  if(e!==epoch)return
  voiceMode(!!stream?.active)
  respond(data.score<.32||data.silence>.65?'unknown':interpret(data.text))
  return
 }
 if(e!==epoch)return
 // Leave the same question in place. A service failure is never a math miss.
 if(clips[voiceKey(w,'again')])try{await speak('again',e)}catch{}
 if(e!==epoch)return
 lead.length=0
 voiceMode(false)
 arm(e,true)
}
const nums=['אחת אחד','שתיים שתים שניים שנים שתי שני','שלוש שלושה','ארבע ארבעה','חמש חמישה','שש שישה ששה','שבע שבעה','שמונה שמנה','תשע תשעה','עשר עשרה']
function interpret(s){
 const a=s.replace(/[\u0591-\u05c7]/g,'').replace(/[^א-ת0-9 ]/g,' ').trim()
  .replace(/(^|\s)ו?(?:אחת|אחד)\s*עשר(?:ה)?(?=\s|$)/g,(_,space)=>space+'11')
  .replace(/(^|\s)ו?(?:שתים|שתיים|שנים|שניים|שתי|שני)\s*עשר(?:ה)?(?=\s|$)/g,(_,space)=>space+'12')
  .split(/\s+/)
 const has=(...list)=>a.some(t=>list.includes(t))
 const phrase=a.join(' ')
 // At the reward, require an explicit request for another game.
 // Keep "I don't want to stop" distinct from "no, stop".
 if(/^(?:אני )?לא (?:רוצה|בא לי) (?:להפסיק|לעצור|לנוח|לסיים)$/.test(phrase))return mode==='end'?'yes':'repeat'
 if(mode==='end'&&/לא (בא לי|רוצה)/.test(phrase))return 'no'
 if(has('די','דיי','לעצור','מספיק','סיימתי','סיימנו','הפסקה','תפסיקי','תפסיק','עצור','עצרי','להפסיק','לנוח','לסיים','נמאס','עייפה','הביתה','לישון','ללכת')||/לא (?:בא לי|רוצה)(?: |$)/.test(phrase))return 'stop'
 if(mode==='end'){
  if(/לא (יודעת|בטוחה)|אולי|פעם אחרונה|כן או לא|לא או כן/.test(phrase))return 'unknown'
  if(has('לא')||/אחר כך|יותר מאוחר/.test(phrase))return 'no'
  const playWords='כן בטח יאללה ברור בואי בוא נו אני רוצה רק עוד שוב להמשיך נמשיך לשחק נשחק משחק פעם סיבוב אחד אחת בבקשה כיף לולו קשת זיגי'.split(' ')
  if(a.every(t=>playWords.includes(t))&&has('כן','בטח','יאללה','ברור','עוד','שוב','להמשיך','נמשיך','לשחק','נשחק'))return 'yes'
  return 'unknown'
 }
 if(has('שוב','תחזור','תחזרי','תחזרו')||phrase.includes('עוד פעם'))return 'repeat'
 if(has('עזרה','תעזור','תעזרי','רמז','תספרי','תספור')||/לא יודע|נספור (ביחד|יחד)/.test(phrase))return 'help'
 if(mode!=='play')return 'unknown'
 if(q?.variant==='estimate'){
  const correction=a.findLastIndex(t=>['לא','בעצם','סליחה','טעיתי','רגע'].includes(t))
  const color=t=>/^[בה]?(?:אדום|אדומ(?:ה|ים|ות)|כחול(?:ה|ים|ות)?)$/.test(t)
  if(a[correction]==='לא'&&!a.slice(0,correction).some(color))return 'unknown'
  const last=a.slice(correction+1)
  const red=last.some(t=>/^[בה]?אדומ(?:ה|ים|ות)$|^[בה]?אדום$/.test(t))
  const blue=last.some(t=>/^[בה]?כחול(?:ה|ים|ות)?$/.test(t))
  if(red!==blue)return red?q.left:q.n+q.b-q.left
  return 'unknown'
 }
 const allowed='קטן הקטן קטנה הקטנה פחות היו היה שם ראיתי שראיתי חסר שחסר חסרה מסתתרים מאחורי הווילון הוילון בשורה שיש שזה נראה בערך סופרת ספרתי אז יצא יולי טוב וואו יש כאן פה אני חושבת שזה זה רואה לי התשובה היא כוכבים תותים לבבות לב כוכב תות בשמיים בשמים עכשיו נשאר בסלסילה נשארו ביחד מספר המספר נראה אולי נו אה אממ כן עוד בטח נכון יאללה יודעת לולו לולי קשת זיגי רגע בעצם סליחה לא טעיתי אמרתי ישנם אז זהו סך הכל בסך סופרת ועוד ועוד הפעם יותר גדול הגדול הכי ספרתי ברור'.split(' ')
 let values=[],correcting=false
 for(const t of a){
  if(['לא','בעצם','סליחה','טעיתי','רגע'].includes(t)){
   if(values.length){values=[];correcting=true}
   else if(t==='לא'&&!correcting)return 'unknown'
   continue
  }
  let n=nums.findIndex(l=>l.split(' ').includes(t.replace(/^ו/,'')))+1
  if(/^\d+$/.test(t)){n=+t;if(n<1||n>12)return 'unknown'}
  if(n){if(n!==values.at(-1))values.push(n)}
  else if(!allowed.includes(t))return 'unknown'
 }
 if(!values.length)return 'unknown'
 if(values.length===1)return values[0]
 if(values.every((n,i)=>i===0||n===values[i-1]+1))return values.at(-1)
 return 'unknown'
}

// One soft mallet note per visual count. Keep the spoken count separate.
function countNote(index){
 const hz=[392,440,493.88,523.25,587.33,659.25,698.46,783.99,880,987.77,1046.5,1174.66][index]
 const t=ac.currentTime
 for(const [multiple,volume,length] of [[1,.075,.27],[2,.011,.13]]){
  const tone=ac.createOscillator(),env=ac.createGain()
  tone.frequency.value=hz*multiple
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(volume,t+.012)
  env.gain.exponentialRampToValueAtTime(.0001,t+length)
  tone.connect(env);env.connect(ac.destination)
  tone.start(t);tone.stop(t+length+.01)
  tone.onended=()=>{tone.disconnect();env.disconnect()}
 }
}
