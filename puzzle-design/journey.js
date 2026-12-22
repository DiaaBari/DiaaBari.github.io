const $=s=>document.querySelector(s)
const picture=$('figure'),action=$('#action'),back=$('#back'),copy=$('p'),bar=$('progress')
const volume=document.createElement("input")
const english=read('lang','ar')==='en'
const tr=(ar,en)=>english?en:ar
const arabic=String
const targets={
 key:[tr("المفتاح","Key"),47,85.6,16,11], clock:[tr("الساعة","Clock"),10,20,15,30],
 coffee:[tr("دلّة القهوة","Coffee pot"),10,64,12,30], lamp:[tr("الفانوس","Lantern"),47,20,9,26],
 tower:[tr("المنارة","Lighthouse"),35,28,8,14], chest:[tr("الصندوق","Chest"),34,70,24,22],
 books:[tr("الكتب","Books"),57,35,10,32],boat:[tr("القارب","Boat"),31,38.5,10,10]
}
const scenes=[
 'attic.webp','attic.webp','room.webp','art/ritual.webp','art/code.webp','art/harbor.webp','art/chest.webp','art/chest.webp'
]
const sceneTargets={
 1:{key:[47,85.6,16,12]},
 3:{lamp:[15,51,20,72],coffee:[36,52,20,73],books:[62,66,28,43]},
 5:{boat:[19,68,15,28],tower:[39,40,10,24]},
 6:{chest:[35,34,23,30]}
}
const puzzles=[
 null,
 [tr("المفتاح المفقود","The lost key"),tr("تركت جدّتك مفتاح البيت بين أغراض الرحلة. هل تراه؟","Grandma left the key among your things. Can you find it?"),['key'],tr("انظر إلى الخريطة أسفل البوصلة.","Look on the map below the compass.")],
 [tr("نبض البيت","The heartbeat"),tr("وجدتَ على الصندوق نقشًا يقول «لي عقربان ولا ألسع، لا أنام ولا أبرح مكاني».","A riddle on the chest reads “I have two hands but never clap. I never sleep or leave my place.”"),['clock'],tr("ابحث عمّا يقيس الوقت على الجدار.","What tells time on the wall?")],
 [tr("طقوس المساء","Evening rituals"),tr("المس أغراض جدّتك بالترتيب الذي وصفته «أُضيء عتمتي، وأصبّ قهوتي، ثم أقرأ حكايتي».","Follow Grandma’s routine in order. “I light the room, pour coffee, then read a story.”"),['lamp','coffee','books'],tr("ابدأ بالفانوس، ثم الدلّة، ثم الكتب.","Start with the lantern, then the coffee pot, then the books.")],
 [tr("شفرة الجدّة","Grandma’s code"),tr("من اليسار، أدخل عدد الفناجين ثم ثمار الرمّان على الوسادة ثم الأقمار. المس الأرقام لتغييرها.","From the left, count the cups, pomegranates on the cushion and moons. Tap the digits to change them."),[],tr("فنجانان وثلاث رمّانات وقمر واحد. رتّبها من اليسار.","Two cups, three pomegranates, one moon. Start from the left.")],
 [tr("درب البحّار","Homeward bound"),tr("دلّ البحّار على طريق العودة. المس مركبه أولًا ثم الضوء الذي يرشده إلى الميناء.","Help the sailor get home. Touch his boat, then the light that guides him to port."),['boat','tower'],tr("تأمّل القارب والمنارة خلف النافذة.","Look through the window for the boat and lighthouse.")],
 [tr("نجمة من ذهب","A golden star"),tr("قالت جدّتك «أودعتُ رسالتي عند نجمة لا تسكن السماء». أين خبّأتها؟","Grandma said “I left my letter with a star that lives far from the sky.” Where is it?"),['chest'],tr("تأمّل النجمة على غطاء الصندوق.","Look at the star on the chest.")]
]
let step=0,index=0,saved=0,context
function read(k,f){try{return localStorage.getItem('pj3.'+k)??f}catch{return f}}
function save(k,v){try{localStorage.setItem('pj3.'+k,v)}catch{}}
saved=Number(read('step',0))
if(!Number.isInteger(saved)||saved<0||saved>7)saved=0
volume.value=read('volume',35)
function sound(note=660){
 if(!Number(volume.value)||!window.AudioContext)return
 context??=new AudioContext()
 const t=context.currentTime,o=context.createOscillator(),g=context.createGain()
 o.frequency.value=note
 g.gain.setValueAtTime(volume.value*.001,t)
 g.gain.exponentialRampToValueAtTime(.0001,t+.45)
 o.connect(g).connect(context.destination)
 o.start();o.stop(t+.5)
}
const digits=document.createElement('div')
digits.id='digits'
action.before(digits)
function highlight(){
 picture.querySelectorAll('button').forEach(b=>b.classList.toggle('hint',b.id===puzzles[step][2][index]))
}
function solved(){
 saved=step+1;save('step',saved)
 sound(880)
 picture.replaceChildren()
 window.chapterSolved?.()
 digits.hidden=true
 bar.value=step
 const lines=['',tr("المفتاح بين يديك. حان وقت فتح باب بيت الجدّة.","You have the key. Time to open Grandma’s door."),tr("دقّت الساعة، وتذكّرتَ كيف كانت جدّتك تبدأ أمسياتها.","The clock chimed. You remember how Grandma spent her evenings."),tr("بين الصفحات ورقة صغيرة عليها رسم لثلاث خانات.","A slip of paper between the pages shows three empty boxes."),tr("استدارت تروس القفل وظهر رسم لقارب صغير.","The lock clicked and revealed a tiny drawing of a boat."),tr("عبر القارب الميناء، وتلألأ الذهب في الغرفة.","The boat reached the harbor. Something golden glimmered in the room."),tr("انفتح الصندوق. في داخله رسالة مطويّة بخطّ جدّتك.","Inside the chest is a folded letter in Grandma’s handwriting.")]
 $('h1').textContent=['',tr("وجدت المفتاح","Key found"),tr("ساعة الجدّة","Grandma’s clock"),tr("ورقة بين الكتب","A hidden note"),tr("الشفرة صحيحة","Code accepted"),tr("وصل البحّار","Safe in port"),tr("رسالة لك","A letter for you")][step]
 copy.textContent=lines[step]
 action.textContent=step===1?tr("افتح الباب","Open the door"):step===6?tr("اقرأ الرسالة","Read the letter"):tr("تابع الرحلة","Continue")
 action.onclick=()=>show(saved)
}
function pick(id){
 if(haptic.checked)navigator.vibrate?.(18)
 const order=puzzles[step][2]
 if(order[index]!==id){
  copy.textContent=tr("جرّب شيئًا آخر. ","Try again. ")+puzzles[step][1]
  return
 }
 window.recordMove?.()
 if(++index===order.length)return solved()
 sound(520+index*100)
 copy.textContent=step===5?tr("الآن ابحث عن الضوء الذي يرشد القارب.","Now find the light guiding the boat."):index===1?tr("أضأتَ الغرفة. أين القهوة؟","The room is lit. Where’s the coffee?"):tr("والآن، أين تقرأ جدّتك حكاياتها؟","Where does Grandma find her stories?")
 if($('.hint'))highlight()
}
function show(n){
 window.chapterFrame?.(n)
 step=n;index=0
 const play=n>0&&n<7
 picture.dataset.stage=n
 picture.style.backgroundImage='url('+scenes[n]+')'
 if(n>0&&n<6)new Image().src=scenes[n+1]
 picture.setAttribute('aria-label',n>=3?puzzles[Math.min(n,6)][0]:n===2?tr("غرفة الجدّة","Grandma’s room"):tr("مكتب الرحّال","The traveler’s desk"))
 picture.replaceChildren();digits.replaceChildren()
 digits.hidden=n!==4
 $('section').classList.toggle('play',play)
 back.hidden=!n
 bar.hidden=!play
 bar.value=Math.max(0,n-1)
 bar.setAttribute('aria-label',tr("المراحل المكتملة","Stages completed"))
 $('#label').textContent=play?tr("بيت الجدّة  ✦  ","Grandma’s house  ✦  ")+arabic(n)+tr(" من 6"," of 6"):n?tr("اكتمل الفصل الأول","Chapter complete"):tr("الفصل الأول","Chapter one")
 $('h1').textContent=play?puzzles[n][0]:n?tr("يا صغيري","My dear child"):tr("رحلة الألغاز","Puzzle Journey")
 copy.textContent=play?puzzles[n][1]:n?tr("«تركتُ لك مفتاح البيت كي تعرف أن لك هنا مكانًا، مهما طالت رحلتك. والفنجان الثاني لك دائمًا.» — جدّتك","“I left you the key so you’d know there’s always a place for you here, however far you travel. The second cup is always yours.” — Grandma"):tr("في آخر الطريق، ما زال ضوء بيت الجدّة مشتعلًا.","At the end of the road, a light still shines in Grandma’s window.")
 $('section').scrollTop=0
 if(!play){
  action.textContent=n?tr("أعد الرحلة","Play again"):saved===7?tr("اقرأ الرسالة","Read the letter"):saved?tr("تابع الرحلة","Continue"):tr("اكتشف الفصل","Explore chapter")
  action.onclick=()=>{sound();if(n)return replay();show(saved||1)}
  return
 }
 if(n===4){
  const values=[0,0,0]
  digits.restore=nums=>{nums.forEach((v,i)=>{values[i]=v;digits.children[i].refresh()})}
  values.forEach((_,i)=>{
   const b=document.createElement('button')
   function update(){b.textContent=arabic(values[i]);b.setAttribute('aria-label',[tr("الفناجين","Cups"),tr("الرمّان","Pomegranates"),tr("الأقمار","Moons")][i]+' '+b.textContent)}
   b.refresh=update;update();digits.append(b)
   b.onclick=()=>{window.recordMove?.();values[i]=(values[i]+1)%10;update();sound(390+values[i]*30)}
  })
  action.textContent=tr("جرّب الشفرة","Try code")
  action.onclick=()=>{
   if(values.join('')==='231')solved()
   else copy.textContent=puzzles[4][3]
  }
  return
 }
 for(const [id,[name,x,y,w,h]] of Object.entries(targets)){
  if(sceneTargets[n]?!sceneTargets[n][id]:id==='key')continue
  const [cx,cy,width,height]=sceneTargets[n]?.[id]||[x,y,w,h]
  const b=document.createElement('button')
  b.className='spot';b.id=id;b.setAttribute('aria-label',name)
  b.style.cssText='--x:'+cx+';--y:'+cy+';--w:'+width+';--h:'+height
  b.onclick=()=>pick(id)
  picture.append(b)
 }
 action.textContent=tr("أحتاج تلميحًا","Show hint")
 action.onclick=()=>{
  if($('.hint')){
   $('.hint').classList.remove('hint')
   action.textContent=tr("أحتاج تلميحًا","Show hint");copy.textContent=puzzles[n][1]
  }else{
   highlight();copy.textContent=puzzles[n][3];action.textContent=tr("أخفِ التلميح","Hide hint")
  }
 }
}
back.onclick=()=>show(0)
document.onkeydown=e=>{if(e.key==='Escape'&&!$('dialog[open]'))show(0)}
show(0)
