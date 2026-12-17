const $=s=>document.querySelector(s), seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const svg=(box,body,cls='')=>`<svg class="${cls}" viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`
const star='M50 6 Q55 5 59 14 L69 32 L91 36 Q102 39 94 49 L78 65 L81 86 Q82 98 71 93 L50 83 L29 93 Q17 98 19 85 L22 65 L6 49 Q-2 38 10 36 L32 32 L43 11 Q46 5 50 6'
const bean=(w)=>svg('0 0 100 104',[
'<path fill="#c13954" d="M11 48C9 8 93 8 89 48Q85 80 56 98Q43 104 26 81Z"/><path fill="#ff5862" d="M11 45C12 11 89 12 85 46Q80 72 50 94Q27 86 11 45"/><path fill="#359665" d="M50 23Q43 7 22 8L34 23Q20 22 13 37L40 32L50 47L62 32L85 36Q81 25 66 21L77 6Q57 7 50 23"/><path fill="#77ce65" d="M26 11L48 29L72 11L50 37Z"/>'+[29,50,71,39,61,50].map((x,i)=>`<ellipse fill="#ffe595" cx="${x}" cy="${[48,55,48,68,68,82][i]}" rx="3" ry="5"/>`).join(''),
'<path d="M50 98C-41 37 20 -12 50 24C80 -12 141 37 50 98" fill="#c33e84"/><path d="M50 90C-36 33 19 -9 50 24C81 -9 136 33 50 90" fill="#ff71a8"/><path d="M19 39Q20 24 33 25" stroke="#ffcee1" stroke-width="8" fill="none" stroke-linecap="round"/>',
`<path d="${star}" fill="#ed8a31" transform="translate(0 5)"/><path d="${star}" fill="#ffce44"/><path d="M38 36L49 17" stroke="#fff6a7" stroke-width="8" stroke-linecap="round"/>`][w],'item')
let faceId=0
function friend(w){
const shade="shade"+(++faceId)
const fur=['#fff7ed','#fff9ff','#94f0da'][w],edge=['#f5c7ae','#d5bcff','#39bcb9'][w]
return svg('0 0 300 344',`
<defs><radialGradient id="${shade}" cx="43%" cy="30%" r="73%"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".62" stop-color="${fur}" stop-opacity="0"/><stop offset="1" stop-color="${edge}" stop-opacity=".83"/></radialGradient></defs>
<ellipse cx="150" cy="320"  rx="105" ry="14" fill="#241354" opacity=".2"/>
<g class="bob" stroke="${edge}" stroke-width="4">
<ellipse cx="150" cy="250" rx="77" ry="70" fill="${fur}"/>
<ellipse cx="150" cy="268" rx="44" ry="41" fill="#fff" stroke="none"/>
 ${['<g fill="#fff7ed" stroke-linejoin="round"><g class="ear ear0"><path d="M72 128C56 100 33 64 48 41C63 18 99 31 108 101Z"/><path fill="#ffb5bb" stroke="none" d="M78 117Q42 50 64 47Q83 43 95 105Z"/><path fill="#eca180" opacity=".32" stroke="none" d="M48 51Q68 47 87 72L63 103Z"/><path d="M83 36C55 14 18 42 11 82C5 112 29 120 46 97C60 78 56 54 76 53" stroke-linecap="round"/><path fill="#ffe7da" stroke="none" d="M15 94Q32 106 48 72C43 98 21 117 15 94Z"/></g><g class="ear ear1"><path d="M176 103C173 60 200 5 223 9C253 14 242 91 213 129Z"/><path fill="#ffb5bb" stroke="none" d="M189 97C189 69 207 24 220 28C237 34 218 93 205 107Z"/></g></g>',
'<path fill="#aa70dd" d="M176 72Q300 57 277 264Q258 320 199 288Z"/><path fill="#ff94cd" d="M68 145Q4 12 96 82L194 80Q287 5 235 146Z"/><path fill="#d493ea" d="M206 88Q290 89 258 226Q266 150 206 88Z"/><path class="horn" fill="#ffd663" stroke="#f7a551" d="M120 105L146 12Q150 1 156 12L181 105Z"/><path d="M134 56L159 43M127 80L168 60" stroke="#ffab39"/>',
'<circle cx="150" cy="162" r="135" fill="#99dcff" fill-opacity=".33" stroke="#d8fbff" stroke-width="8"/><path d="M66 77Q94 44 138 44" stroke="white" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M150 113V65" stroke-width="9"/><circle class="antenna" cx="150" cy="65" r="17" fill="#ffca44"/>'][w]}
<g class="face"><path fill="${fur}" d="M36 169C36 54 264 54 264 169C283 289 17 289 36 169Z"/><path fill="url(#${shade})" stroke="none" d="M36 169C36 54 264 54 264 169C283 289 17 289 36 169Z"/>
${w==1?'<path fill="#be8bfd" stroke="none" d="M68 112Q108 53 194 89Q235 123 197 145Q185 130 171 121Q149 155 99 133Q120 128 129 110Q81 138 68 112"/>':''}
${[97,203].map(x=>`<g stroke="none"><ellipse cx="${x}" cy="171" rx="13" ry="18" fill="#382449" class="eye"/><circle cx="${x-4}" cy="165" r="5" fill="white"/><ellipse cx="${x+(x<150?-17:17)}" cy="199" rx="19" ry="10" fill="#ff9fa7"/></g><ellipse cx="${x}" cy="303" rx="40" ry="22" fill="${fur}"/>`).join('')}
<path d="M134 196Q150 214 166 196" stroke="#492744" fill="none" stroke-width="6" stroke-linecap="round"/>
<ellipse class="mouth" cx="150" cy="202" rx="14" ry="10" fill="#863e61" stroke="none"/>
</g><g class="paws" fill="${fur}"><ellipse cx="83" cy="254" rx="20" ry="31" transform="rotate(-37 83 254)"/><ellipse cx="225" cy="250" rx="20" ry="32" transform="rotate(42 225 250)"/></g>
<g stroke="none" transform="translate(150 267)">
${w===2?'<g transform="rotate(-25)"><circle r="16" fill="#8e65d8"/><ellipse rx="25" ry="6" stroke="#ef9d59" fill="none" stroke-width="4"/></g>':w===1?'<path d="M-20 8A20 20 0 0 1 20 8" stroke="#ed99bb" stroke-width="7" fill="none"/><path d="M-12 8A12 12 0 0 1 12 8" stroke="#89cad6" stroke-width="7" fill="none"/>':'<path d="M0 0Q-32 -28 -24 6Q-22 19 0 5Q26 20 25 0Q26 -20 0 0" fill="#e56383"/><circle r="7" fill="#f39696"/>'}
</g>
</g>`,'friend hero'+w)}
function backdrop(w){
const sky=[['#ffada1','#ffdfad','#91c9ac','#468b84'],['#8162d6','#f5bce7','#b193ed','#7856bc'],['#191841','#6553b9','#56469f','#302968']][w]
document.body.style.background='linear-gradient('+sky[0]+','+sky[1]+')'
$('#bg').innerHTML=svg('0 0 1440 900',`
${seq(65,i=>`<path d="M0 -8Q1 -1 6 0Q1 1 0 8Q-1 1 -6 0Q-1 -1 0 -8" fill="white" opacity="${.3+i%6*.11}" transform="translate(${i*313%1440} ${i*179%760}) scale(${.3+i%4*.37})"/>`)}
${w===2?'<g transform="translate(1234 192) rotate(-22)"><circle r="83" fill="#f29f9d"/><path d="M-82 -15Q0 8 82 -15M-60 53Q0 68 60 53" fill="none" stroke="#ffc38d" stroke-width="14"/><path d="M-86 -17C-286 45 291 45 86 -17" fill="none" stroke="#ffe199" stroke-width="16"/></g>':w===1?seq(5,i=>`<circle cx="170" cy="433" r="${278-i*21}" fill="none" stroke="${['#ffc4cf','#ffdfa4','#fff8c2','#b2eddd','#aedbff'][i]}" stroke-width="22" opacity=".77"/>`):seq(17,i=>`<path d="M${90*i-45} 0h90v75a45 45 0 0 1 -90 0Z" fill="${i%2?'#fff2d7':'#ef7275'}"/>`)}
${w!==2?seq(3,i=>`<path d="M0 50Q-5 16 41 20Q80 -37 120 15Q171 5 180 50Z" fill="#fff" opacity=".6" transform="translate(${[18,980,1250][i]} ${[280,114,370][i]})"/>`):''}
<path fill="${sky[2]}" d="M0 582Q220 444 650 732Q1190 458 1440 549V900H0"/>
<path fill="${sky[3]}" d="M0 725Q170 635 574 744T1440 655V900H0"/>
${seq(38,i=>`<ellipse cx="${i*533%1440}" cy="${785+i*47%122}" rx="${6+i%6}" ry="5" fill="white" opacity=".2"/>`)}`).replace('<svg','<svg preserveAspectRatio="xMidYMid slice"')
}
