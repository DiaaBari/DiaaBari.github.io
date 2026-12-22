const prefs=$('#prefs'), notice=$('#notice'),rows=$('.rows')
document.documentElement.lang=english?'en':'ar'
document.documentElement.dir=english?'ltr':'rtl'
document.title=tr('رحلة الألغاز | بيت الجدّة','Puzzle Journey | Grandma’s house')
$('#back').textContent=tr('العودة إلى البيت','Back home')
$('#prefsTitle').textContent=$('#settings').ariaLabel=tr('الإعدادات','Settings')
$('.close').ariaLabel=tr('إغلاق','Close')
$('.done').textContent=tr('تمّ','Done')
$('#settings').onclick=()=>prefs.showModal()
$('.close').onclick=$('.done').onclick=()=>prefs.close()
function add(parent,tag,text='',cls=''){
 const e=document.createElement(tag)
 e.textContent=text;e.className=cls;parent.append(e);return e
}
function message(title,text,confirm,fn){
 $('#question').textContent=title
 $('#notice p').textContent=text
 const f=$('#notice footer')
 f.replaceChildren()
 add(f,'button',confirm||tr('حسنًا','OK'),'done').onclick=()=>{notice.close();fn?.()}
 if(confirm)add(f,'button',tr('إلغاء','Cancel'),'secondary').onclick=()=>notice.close()
 notice.showModal()
}
function replay(){
 message(tr('إعادة الرحلة؟','Play again?'),tr('ستعود إلى لغز المفتاح ويبدأ تقدّمك من جديد.','This resets your progress to the first puzzle.'),tr('ابدأ من جديد','Restart'),()=>{for(let n=1;n<=6;n++)save('hint'+n,0);save('seen',0);saved=0;save('step',0);show(1)})
}
function row(name){
 const r=add(rows,'label')
 add(r,'span',name)
 return r
}
function slider(id,name,input,value){
 const r=row(name),box=add(r,'span','','range')
 input.type='range';input.id=id;input.value=value;box.append(input)
 const out=add(box,'b',input.value)
 input.oninput=()=>{out.textContent=input.value;save(id,input.value)}
 return input
}
const music=slider('music',tr('الموسيقى','Music'),document.createElement('input'),read('music',0))
slider('volume',tr('المؤثرات','Effects'),volume,volume.value).onchange=()=>sound()
let melody=0
function play(){
 clearInterval(melody)
 if(!+music.value||document.hidden||!window.AudioContext)return
 context??=new AudioContext()
 context.resume()
 let i=0
 function note(){
  const t=context.currentTime,o=context.createOscillator(),g=context.createGain()
  o.frequency.value=[196,293.66,392,440,329.63,293.66,246.94,293.66,220,329.63,392,493.88,440,392,329.63,293.66][i++%16]
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(music.value*.00055,t+.09)
  g.gain.exponentialRampToValueAtTime(.0001,t+2.2)
  o.connect(g).connect(context.destination);o.start();o.stop(t+2.3)
 }
 note();melody=setInterval(note,710)
}
music.onchange=play
document.addEventListener('click',play,{once:true})
document.addEventListener('visibilitychange',play)
function toggle(id,name,initial=false){
 const c=add(row(name),'input')
 c.type='checkbox';c.id=id;c.setAttribute('role','switch')
 c.checked=read(id,String(initial))==='true'
 c.onchange=()=>{save(id,c.checked);document.body.classList.toggle(id,c.checked)}
 c.onchange()
 return c
}
const haptic=toggle('haptic',tr('الاهتزاز','Vibration'))
if(!navigator.vibrate){haptic.disabled=true;haptic.parentElement.firstChild.textContent+=tr(' (غير مدعوم)',' (unavailable)')}
const group=add(rows,'div','','sizes')
add(group,'span',tr('حجم النص','Text size'))
const choices=add(group,'div')
function resize(v){
 document.body.style.setProperty('--scale',v)
 for(const b of choices.children)b.setAttribute('aria-pressed',String(b.value===v))
}
;[tr('صغير','Small'),tr('متوسط','Medium'),tr('كبير','Large')].forEach((name,i)=>{
 const b=add(choices,'button',name)
 b.value=['0.85','1','1.25'][i]
 b.onclick=()=>{resize(b.value);save('size',b.value)}
})
const previous=read('size','1')
resize(['1.15','1.3'].includes(previous)?'1.25':previous)
toggle('still',tr('تقليل الحركة','Reduce motion'),matchMedia('(prefers-reduced-motion: reduce)').matches)
const wave=toggle('wave',tr('تنبيه الهدهد','Hoopoe reminder'),true)
const lang=add(row(tr('اللغة','Language')),'select')
lang.add(new Option('العربية','ar'));lang.add(new Option('English','en'))
lang.value=english?'en':'ar'
lang.onchange=()=>{
 save('lang',lang.value)
 location.reload()
}
function link(name,fn){
 const b=add(rows,'button',name,'secondary')
 b.onclick=fn
}
const privacy=tr('يحفظ النموذج التقدّم والتفضيلات في هذا المتصفح. لا يرسل بيانات قياس من اللعبة.','The demo saves progress and preferences in this browser. It sends no game analytics.')
link(tr('خيارات الخصوصية','Privacy options'),()=>message(tr('التخزين المحلي','Local storage'),privacy))
link(tr('استعادة المشتريات','Restore purchases'),()=>message(tr('المشتريات','Purchases'),tr('المتجر غير متصل بهذه النسخة التجريبية.','The store is not connected to this demo.')))
link(tr('حذف بيانات القياس','Delete analytics data'),()=>message(tr('حذف بيانات القياس؟','Delete analytics data?'),tr('هذه معاينة للتأكيد فقط. لا توجد بيانات قياس ولن يتغيّر تقدّمك.','Confirmation preview only. No analytics are stored. Your progress is safe.'),tr('تأكيد','Confirm')))
link(tr('سياسة الخصوصية','Privacy policy'),()=>message(tr('خصوصية النموذج','Demo privacy'),privacy))
link(tr('تواصل معنا','Contact us'),()=>message(tr('تواصل معنا','Contact us'),tr('لم يُحدَّد بريد الدعم بعد.','No support address is configured yet.')))
const gallery=add(rows,'a',tr('معرض الرسوم ↗','Art gallery (Arabic) ↗'))
gallery.href='gallery.html';gallery.target='_blank';gallery.rel='noopener'
const guide=add(rows,'a',tr('دليل الألوان والمكوّنات ↗','Design reference ↗'))
guide.href='guide.html';guide.target='_blank';guide.rel='noopener'
add(rows,'small',tr('نسخة تجريبية 9','Preview 9'))
const uid=read('uid',crypto.randomUUID?.()||'')
if(uid){
 save('uid',uid)
 const id=add(rows,'button',tr('معرّف المتصفح','Browser ID')+' · '+uid,'uid')
 id.onclick=async()=>{try{await navigator.clipboard.writeText(uid);message(tr('تم النسخ','Copied'),uid)}catch{message(tr('انسخ المعرّف','Copy ID'),uid)}}
}
