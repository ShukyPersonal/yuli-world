const namesOfPets=['חתלתול','כלבלב','פנדה','שועל','ארנבון','אפרוח','קואלה','נמר','פינגווין','חד קרן','דרקון','חתול מכונף']
const furColors=['#ffb455','#cc8956','#fffdf8','#ff8254','#fff8fb','#ffdf64','#aab9d2','#ffd36a','#425682','#fff6fb','#5ddac1','#c49bff']
function animal(id){
 const fur=furColors[id],dark='#382541',pink='#ff9eaa'
 const ellipse=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`
 const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
 const pair=body=>body+'<g transform="translate(200 0) scale(-1 1)">'+body+'</g>'
 const wing=path('M65 138 Q35 99 4 96 Q3 114 19 122 Q0 120 23 139 Q8 139 32 154 L66 161Z',id===10?'#8f72d8':'#fffdf4')
 const magic=id>=9?pair(`<path d="${star}" transform="translate(9 32) scale(.29)" fill="#ffbf24"/>`):''
 let ears=pair(path('M37 87 Q27 18 43 25 L90 59Z',fur)+path('M44 69 L43 38 L70 56Z',pink))
 if([2,6,7].includes(id))ears=pair(ellipse(46,61,30,30,id===2?dark:fur)+ellipse(46,61,19,19,id===2?'#55445e':'#ffd4c1'))
 if(id===4)ears=pair(ellipse(69,47,18,43,fur)+ellipse(69,47,9,33,pink))
 if(id===1)ears=pair(path('M75 51 Q19 10 16 100 Q21 138 52 115Z','#844a40'))
 if(id===5||id===8)ears=path('M86 57Q60 7 95 36Q102 5 109 36Q156 13 116 57Z',fur)
 if(id===10)ears=pair(path('M71 67Q31 55 33 15Q67 37 79 39Z','#ffe678')+path('M59 91L14 52L18 94Z',fur))
 let mask=''
 if(id===2)mask=pair(ellipse(66,102,22,26,dark))
 if(id===8||id===3)mask=pair(ellipse(77,107,34,39,'#fff6e2'))
 if(id===0||id===7)mask=pair(path('M49 66L63 76L57 58M41 80L57 86L39 74M75 50L88 71L90 48','#a96337'))
 if(id===9)mask=path('M79 48L100 3L121 48Z','#ffc245')+path('M45 72Q64 24 128 44Q155 52 139 80L118 69Q94 94 73 71L92 57Z','#ef89bc')
 if(id===10)mask=path('M88 53L100 36L112 53L100 69Z','#fff18d')
 const nose=id===5||id===8?path('M84 116Q100 99 116 116L100 129Z','#ff9236'):id===6?ellipse(100,113,11,17,dark):
 path('M92 113Q100 107 108 113L100 121Z',dark)+'<path d="M88 123Q94 130 100 121Q106 130 112 123" fill="none" stroke="#382541" stroke-width="3" stroke-linecap="round"/>'
 return svg('0 0 200 200',magic+ellipse(100,181,62,9,'#40205d1a')+(id>=10?pair(wing):'')+ellipse(100,141,49,41,fur)+ellipse(100,148,31,30,'#fff8ea')+ears+
 path('M36 99C36 22 164 22 164 99C174 166 26 166 36 99',fur)+mask+pair(ellipse(68,99,10,13,id===2?'#130e26':dark)+ellipse(65,95,4,4,'white')+ellipse(54,118,10,5,pink)+ellipse(66,174,19,11,fur))+nose+
 (id>=9?`<path d="${star}" transform="translate(86 144) scale(.28)" fill="#f8b72a"/>`:''),'pet')
}
function egg(rare=false){
 const fill=rare?'#ffdc6b':'#bda8ff',spot=rare?'#ff9850':'#8566d9'
 return svg('0 0 200 220',`<ellipse cx="100" cy="203" rx="70" ry="10" fill="#49246424"/><g class="shell">
 <path d="M100 12C160 12 226 200 100 200C-26 200 40 12 100 12" fill="${fill}" stroke="white" stroke-width="7"/>
 <g fill="${spot}"><circle cx="58" cy="111" r="12"/><circle cx="110" cy="54" r="13"/><circle cx="142" cy="90" r="9"/><circle cx="80" cy="166" r="14"/><circle cx="145" cy="151" r="13"/></g>
 <path d="M58 78Q66 52 81 43" fill="none" stroke="white" stroke-opacity=".7" stroke-width="10" stroke-linecap="round"/>
 <path d="${star}" fill="#fff6be" transform="translate(77 88) scale(.52)"/>
 <path class="crack" d="M27 127L63 108L87 139L119 113L146 129L172 107" stroke="white" stroke-width="8" fill="none"/></g>`,'egg')
}
