const $=s=>document.querySelector(s)
const picture=$('figure'),action=$('#action'),back=$('#back'),copy=$('p'),bar=$('progress')
const volume=$('#volume'),size=$('#size')
const arabic=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])
const targets={
 key:['المفتاح',47,85.6,16,11], clock:['الساعة',10,20,15,30],
 coffee:['دلّة القهوة',10,64,12,30], lamp:['الفانوس',47,20,9,26],
 tower:['المنارة',35,28,8,14], chest:['الصندوق',34,70,24,22],
 books:['الكتب',57,35,10,32],boat:['القارب',31,38.5,10,10]
}
const puzzles=[
 null,
 ['المفتاح المفقود','تركت جدّتك مفتاح البيت بين أغراض الرحلة. هل تراه؟',['key'],'انظر إلى الخريطة أسفل البوصلة.'],
 ['نبض البيت','وجدتَ على الصندوق نقشًا يقول «لي عقربان ولا ألسع، لا أنام ولا أبرح مكاني».',['clock'],'ابحث عمّا يقيس الوقت على الجدار.'],
 ['طقوس المساء','المس أغراض جدّتك بالترتيب الذي وصفته «أُضيء عتمتي، وأصبّ قهوتي، ثم أقرأ حكايتي».',['lamp','coffee','books'],'ابدأ بالفانوس، ثم الدلّة، ثم الكتب.'],
 ['شفرة الجدّة','من اليسار، أدخل عدد الفناجين ثم ثمار الرمّان على الوسادة ثم الأقمار. المس الأرقام لتغييرها.',[],'فنجانان وثلاث رمّانات وقمر واحد. رتّبها من اليسار.'],
 ['درب البحّار','دلّ البحّار على طريق العودة. المس مركبه أولًا ثم الضوء الذي يرشده إلى الميناء.',['boat','tower'],'تأمّل القارب والمنارة خلف النافذة.'],
 ['نجمة من ذهب','قالت جدّتك «أودعتُ رسالتي عند نجمة لا تسكن السماء». أين خبّأتها؟',['chest'],'تأمّل النجمة على غطاء الصندوق.']
]
let step=0,index=0,saved=0,context
function read(k,f){try{return localStorage.getItem('pj3.'+k)??f}catch{return f}}
function save(k,v){try{localStorage.setItem('pj3.'+k,v)}catch{}}
saved=Number(read('step',0))
if(!Number.isInteger(saved)||saved<0||saved>7)saved=0
volume.value=read('volume',35)
size.value=read('size',1)
function scale(){document.body.style.setProperty('--scale',size.value)}
scale()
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
$('#settings').onclick=()=>$('dialog').showModal()
size.onchange=()=>{scale();save('size',size.value)}
volume.onchange=()=>{save('volume',volume.value);sound()}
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
 digits.hidden=true
 bar.value=step
 const lines=['','المفتاح بين يديك. حان وقت فتح باب بيت الجدّة.','دقّت الساعة، وتذكّرتَ كيف كانت جدّتك تبدأ أمسياتها.','بين الصفحات ورقة صغيرة عليها رسم لثلاث خانات.','استدارت تروس القفل وظهر رسم لقارب صغير.','عبر القارب الميناء، وتلألأ الذهب في الغرفة.','انفتح الصندوق. في داخله رسالة مطويّة بخطّ جدّتك.']
 $('h1').textContent=['','وجدت المفتاح','ساعة الجدّة','ورقة بين الكتب','الشفرة صحيحة','وصل البحّار','رسالة لك'][step]
 copy.textContent=lines[step]
 action.textContent=step===1?'افتح الباب':step===6?'اقرأ الرسالة':'تابع الرحلة'
 action.onclick=()=>show(saved)
}
function pick(id){
 const order=puzzles[step][2]
 if(order[index]!==id){
  copy.textContent='جرّب شيئًا آخر. '+puzzles[step][1]
  return
 }
 if(++index===order.length)return solved()
 sound(520+index*100)
 copy.textContent=step===5?'الآن ابحث عن الضوء الذي يرشد القارب.':index===1?'أضأتَ الغرفة. أين القهوة؟':'والآن، أين تقرأ جدّتك حكاياتها؟'
 if($('.hint'))highlight()
}
function show(n){
 step=n;index=0
 const play=n>0&&n<7
 picture.classList.toggle('room',n>=2)
 picture.setAttribute('aria-label',n>=2?'غرفة الجدّة':'مكتب الرحّال')
 picture.replaceChildren();digits.replaceChildren()
 digits.hidden=n!==4
 $('section').classList.toggle('play',play)
 back.hidden=!n
 bar.hidden=!play
 bar.value=Math.max(0,n-1)
 bar.setAttribute('aria-label','المراحل المكتملة')
 $('#label').textContent=play?'بيت الجدّة  ✦  '+arabic(n)+' من ٦':n?'اكتمل الفصل الأول':'الفصل الأول'
 $('h1').textContent=play?puzzles[n][0]:n?'يا صغيري':'رحلة الألغاز'
 copy.textContent=play?puzzles[n][1]:n?'«تركتُ لك مفتاح البيت كي تعرف أن لك هنا مكانًا، مهما طالت رحلتك. والفنجان الثاني لك دائمًا.» — جدّتك':'في آخر الطريق، ما زال ضوء بيت الجدّة مشتعلًا.'
 $('section').scrollTop=0
 if(!play){
  action.textContent=n?'أعد الرحلة':saved===7?'اقرأ الرسالة':saved?'تابع الرحلة':'اكتشف الفصل'
  action.onclick=()=>{sound();if(n){saved=0;save('step',0)}show(saved||1)}
  return
 }
 if(n===4){
  const values=[0,0,0]
  values.forEach((_,i)=>{
   const b=document.createElement('button')
   function update(){b.textContent=arabic(values[i]);b.setAttribute('aria-label',['الفناجين','الرمّان','الأقمار'][i]+' '+b.textContent)}
   update();digits.append(b)
   b.onclick=()=>{values[i]=(values[i]+1)%10;update();sound(390+values[i]*30)}
  })
  action.textContent='جرّب الشفرة'
  action.onclick=()=>{
   if(values.join('')==='231')solved()
   else copy.textContent=puzzles[4][3]
  }
  return
 }
 for(const [id,[name,x,y,w,h]] of Object.entries(targets)){
  if((id==='key')!==(n===1))continue
  const b=document.createElement('button')
  b.className='spot';b.id=id;b.setAttribute('aria-label',name)
  b.style.cssText='--x:'+x+';--y:'+y+';--w:'+w+';--h:'+h
  b.onclick=()=>pick(id)
  picture.append(b)
 }
 action.textContent='أحتاج تلميحًا'
 action.onclick=()=>{
  if($('.hint')){
   $('.hint').classList.remove('hint')
   action.textContent='أحتاج تلميحًا';copy.textContent=puzzles[n][1]
  }else{
   highlight();copy.textContent=puzzles[n][3];action.textContent='أخفِ التلميح'
  }
 }
}
back.onclick=()=>show(0)
document.onkeydown=e=>{if(e.key==='Escape'&&!$('dialog').open)show(0)}
show(0)
