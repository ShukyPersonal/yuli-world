const voiceMap=require('./voice-map.json')
const fs=require('fs'),assert=require('assert'),root=__dirname+'/public/',lines=JSON.parse(fs.readFileSync(root+'lines.json'))
const skills=['count','digit','compare','add','sub'],stats={},rand=n=>Math.floor(Math.random()*n),choose=a=>a[rand(a.length)]
let order,questions,w,q,mode='play'
const plan=eval(fs.readFileSync(root+'lessons.js','utf8')+';planRounds')
const audio=fs.readFileSync(root+'audio.js','utf8')
const parse=eval(audio.slice(audio.indexOf('const nums='),audio.indexOf('// One soft'))+';interpret')
q={}
for(const [s,n] of Object.entries({'אחת שתיים שלוש ארבע':4,'אני יודעת ארבע':4,'זיגי, ארבע':4,'תעזור לי':'help','תפסיק':'stop','שלוש לא בעצם ארבע':4,'אני לא יודעת':'help','שלוש או ארבע':'unknown','קשת חמש':5,'אני חושבת שיש כאן שישה כוכבים':6,'שבע שמונה תשע עשר':10})){assert.equal(parse(s),n,s)}
mode='end';for(const [s,n] of Object.entries({'כן שוב':'yes','לא רוצה':'no','אני רוצה עוד':'yes'}))assert.equal(parse(s),n)
const tally={};let smaller=0,larger=0
for(let i=0;i<15000;i++){
 w=i%3;stats.sessions=i;stats.practice.forEach(t=>t.stage=i<1000?0:rand(5))
 plan()
 assert.equal(questions.length,6);assert(questions[0].i<=2&&!questions[0].variant&&questions[0].ans<=7)
 assert.equal(questions.filter(t=>t.ans>=5&&t.ans<=10).length,4);assert(questions.filter(t=>t.ans>10).length<=1)
 assert.equal(new Set(questions.filter(t=>!t.variant).map(t=>t.i)).size,5)
 questions.forEach((t,j)=>{
 const type=t.variant||skills[t.i];tally[type]=(tally[type]||0)+1
 assert(Object.hasOwn(voiceMap,(w?'v'+w+'k':'')+t.prompt+'.mp3'),t.prompt)
 assert(t.ans>=1&&t.ans<=12)
 if(t.i===2&&!t.variant){
  assert(t.b>=1&&t.b<=12&&t.b!==t.n)
  if(t.smaller){smaller++;assert(t.ans<t.b&&t.prompt==='smaller')}
  else {larger++;assert(t.ans>t.b&&t.prompt==='compare')}
 }
 if(t.i>=3&&!t.variant){
 assert(j>0&&t.start===questions[j-1].ans&&!questions[j-1].variant)
 assert(t.b>=1&&t.b<=3+Number(stats.practice[t.i].stage>=2))
 assert(t.ans===t.start+(t.i===3?t.b:-t.b))
 }
 })
}
console.log(tally,{smaller,larger});assert(Math.abs(smaller-larger)<1200)
for(const s of ['אני רוצה לנוח','אני לא רוצה לשחק יותר','די'])assert(['stop','no'].includes(parse(s)))
assert.equal(parse('לא יודעת'),'unknown')
mode='play';q={variant:'estimate',n:8,b:2,left:2}
for(const [s,n] of Object.entries({'אני לא רוצה לשחק יותר':'stop','אני רוצה לנוח':'stop','תספרי איתי':'help','באדום לא בכחול':8,'בכחולים':8,'באדומים':2,'אדום או כחול':'unknown'}))assert.equal(parse(s),n,s)
for(const s of ['לא כחול','לא אדום','זה לא כחול','לא באדום','אדום או כחול'])assert.equal(parse(s),'unknown',s)
assert.equal(parse('באדום, לא, בכחול'),8)
q={}
for(const [s,n] of Object.entries({'היו שלושה':3,'יש שם ארבעה':4,'המספר שחסר זה שבע':7,'ראיתי ארבע':4,'שלוש או ארבע':'unknown'}))assert.equal(parse(s),n,s)
mode='end'
for(const s of ['לא להפסיק','לא לנוח','אני רוצה הביתה','אני רוצה ללכת לישון','כן אבל אחר כך','לא, להפסיק'])assert(['stop','no'].includes(parse(s)),s)
for(const s of ['אני לא רוצה להפסיק','לא רוצה להפסיק','כן','כן שוב','עוד פעם','אני רוצה עוד','כן בבקשה'])assert.equal(parse(s),'yes',s)
for(const s of ['אני רוצה','כן או לא','לא בטוחה','אולי','אני רוצה מים'])assert.equal(parse(s),'unknown',s)
for(const stage of [0,4]){
 const opening=[0,0,0],counts={},total=12000
 let chain=0,reverse=0,large=0
 stats.practice.forEach(t=>t.stage=stage)
 Object.values(stats.memory).forEach(t=>t.stage=stage)
 for(let i=0;i<total;i++){
  stats.sessions=i;plan()
  opening[questions[0].i]++
  const groups=questions.filter(x=>x.i===0&&!x.variant&&x.ans>5)
  if(i%6===2)assert(groups.length)
  if(groups.length)large++
  for(const t of groups)counts[t.ans]=(counts[t.ans]||0)+1
  if([3,4].includes(order[1])&&[3,4].includes(order[2])){chain++;if(questions[2].ans===questions[0].ans)reverse++}
  for(const t of questions.filter(t=>t.variant==='estimate'))assert(t.b>0&&t.b<t.n)
 }
 console.log({stage,opening,large,counts,chain,reverse})
}

mode='play';q={}
for(const [s,n] of Object.entries({'אחת עשרה':11,'אחד עשר':11,'אחת-עשרה':11,'שתים עשרה':12,'שתיים עשרה':12,'שנים עשר':12,'שניים עשר':12,'עשר אחת עשרה ושתים עשרה':12,'יש פה שנים עשר כוכבים':12,'12':12,'11':11,'13':'unknown'}))assert.equal(parse(s),n,s)
