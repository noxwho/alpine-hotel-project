const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const header=$('header'),menu=$('#menu'),motion=matchMedia('(prefers-reduced-motion: reduce)')
function toggle(open){
 header.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'×':'☰'
}
menu.onclick=()=>toggle(!header.classList.contains('open'))
header.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)})
document.onkeydown=e=>{if(e.key==='Escape')toggle(false)}
const form=$('form'),[start,end,guests,category]=form.elements
const local=d=>new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
start.min=end.min=local(new Date())
start.oninput=()=>{
 end.min=start.value?new Date(start.valueAsNumber+86400000).toISOString().slice(0,10):start.min
}
form.oninput=()=>form.querySelector('output').value=''
form.onsubmit=e=>{
 e.preventDefault()
 const result='Проверка пройдена. Ночей: '+(end.valueAsNumber-start.valueAsNumber)/86400000+'. '+category.value+' · гостей: '+guests.value+'. Данные удалены. Бронь не создана.'
 form.reset()
 form.querySelector('output').value=result
 start.oninput()
}
function slider(selector,photos){
 let index=0,x
 const root=$(selector),img=root.querySelector('img'),output=root.querySelector('output')
 function show(n){
  index=(n+photos.length)%photos.length
  img.src=photos[index]+'.webp'
  if(!motion.matches)img.animate([{opacity:.3},{opacity:1}],{duration:650})
  output.value='0'+(index+1)
 }
 root.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>show(index+(i?1:-1)))
 root.addEventListener('touchstart',e=>x=e.touches[0].clientX,{passive:true})
 root.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>55)show(index-Math.sign(dx))},{passive:true})
 return list=>{photos=list;show(0)}
}
slider('#top',['hotel3','hotel7','hotel0'])
const rooms=slider('#rooms',['std','r10']),tabs=all('.tabs button')
tabs.forEach((b,i)=>b.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',t===b))
 $('#rooms img').alt=$('#rooms h2').textContent=b.textContent
 $('#rooms strong').textContent=(i?25:18)+' м² · до 3 гостей'
 $('#rooms p').textContent=(i?'Просторная спальня с высокими окнами. ':'Спальня с панорамными окнами. ')+'Одна двуспальная или две односпальные кровати, для третьего гостя — дополнительное место.'
 category.selectedIndex=i
 form.oninput()
 rooms(i?['r22','r20']:['std','r10'])
})
const canvas=$('canvas'),ctx=canvas.getContext('2d')
let flakes=[],last=0,frame
function snow(t){
 if(t-last>32){
 last=t
 ctx.clearRect(0,0,canvas.width,canvas.height)
 for(const f of flakes){
 f.y=(f.y+f.r*.5)%canvas.height
 f.x=(f.x+.25+Math.sin(t/1500+f.r)*.35+canvas.width)%canvas.width
 ctx.fillStyle='rgba(255,255,255,'+f.a+')'
 ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,7);ctx.fill()
 }
 }
 frame=requestAnimationFrame(snow)
}
const clamp=v=>Math.min(1,Math.max(0,v))
function scrollScene(){
 header.classList.toggle('dark',scrollY>45)
 const h=innerHeight
 if(!motion.matches&&scrollY<h&&!frame)frame=requestAnimationFrame(snow)
 if((motion.matches||scrollY>=h)&&frame){cancelAnimationFrame(frame);frame=null}
 for(const el of all('.back,figure img,.split article')){
 const r=(el.matches('img')?el.parentNode:el).getBoundingClientRect()
 const p=clamp((h-r.top)/(h+r.height)),v=clamp((h-r.top)/(.4*h))
 let effect=el.matches('.back')?'translateY('+((p-.5)*17)+'%) scale(1.09)':el.matches('img')?'translateY('+((p-.5)*10)+'%) scale('+(1.16-.1*p)+')':'translateY('+(1-v)*42+'px)'
 el.style.transform=motion.matches?'':effect
 if(el.matches('article'))el.style.opacity=motion.matches?1:.25+.75*v
 if(el.matches('img'))el.parentNode.style.clipPath=motion.matches?'':'inset(0 0 '+(1-v)*35+'% 0)'
 }
 $('#spa').style.setProperty('--mask',motion.matches?'0%':12*clamp($('#spa').getBoundingClientRect().top/h)+'%')
}
function resize(){
 canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight
 flakes=Array.from({length:Math.min(innerWidth*.12,200)},()=>({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:.4+2*Math.random(),a:.18+.57*Math.random()}))
 scrollScene()
}
addEventListener('resize',resize)
motion.onchange=resize
addEventListener('scroll',scrollScene,{passive:true})
resize()
