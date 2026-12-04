// Sample content. Later this comes from the Supabase tables (see supabase/schema.sql).
// "provider" + "video_ref" are the ONLY video-specific fields: switching to Bunny = change provider to "bunny" and video_ref to the Bunny video GUID.
window.GRADES=["الصف الأول الثانوي","الصف الثاني الثانوي","الصف الثالث الثانوي"];
window.SUBJECTS=[{id:"ar",name:"اللغة العربية",image:"images/ar.svg",icon:"ع",color:"#0f766e"},{id:"en",name:"اللغة الإنجليزية",image:"images/en.svg",icon:"E",color:"#b45309"},{id:"math",name:"الرياضيات",image:"images/math.svg",icon:"∑",color:"#1d4ed8"},{id:"phys",name:"الفيزياء",image:"images/phys.svg",icon:"⚛",color:"#7c3aed"},{id:"chem",name:"الكيمياء",image:"images/chem.svg",icon:"⚗",color:"#be185d"},{id:"bio",name:"الأحياء",image:"images/bio.svg",icon:"✿",color:"#15803d"}];
window.COURSES=[
{id:"c1",grade:2,subject:"phys",title:"الفيزياء: الحركة والقوى",teacher:CONTENT.teacherName,lessons:[
 {id:"l1",title:"مقدمة في الحركة",provider:"youtube",video_ref:"M7lc1UVf-VE",duration:90,checkpoints:[
  {at:20,q:"إذا تحرك جسم بسرعة ثابتة، فإن عجلته تساوي:",opts:["صفر","سرعة الجسم","ضعف السرعة"],correct:0},
  {at:55,q:"وحدة قياس السرعة في النظام الدولي:",opts:["كم/ساعة","متر/ثانية","متر/ثانية²"],correct:1}]},
 {id:"l2",title:"قوانين نيوتن (بدون أسئلة)",provider:"youtube",video_ref:"M7lc1UVf-VE",duration:60,checkpoints:[]},
 {id:"l3",title:"حل مسائل على الحركة",provider:"youtube",video_ref:"M7lc1UVf-VE",duration:75,checkpoints:[
  {at:30,q:"القوة = الكتلة ×",opts:["السرعة","العجلة","الزمن"],correct:1}]}]},
{id:"c2",grade:2,subject:"math",title:"الرياضيات: التفاضل",teacher:CONTENT.teacherName,lessons:[]},
{id:"c3",grade:2,subject:"chem",title:"الكيمياء: الاتزان الكيميائي",teacher:CONTENT.teacherName,lessons:[]},
{id:"c4",grade:1,subject:"ar",title:"النحو: أساسيات الجملة",teacher:CONTENT.teacherName,lessons:[]},
{id:"c5",grade:0,subject:"en",title:"Grammar Basics",teacher:CONTENT.teacherName,lessons:[]},
{id:"c6",grade:2,subject:"bio",title:"الأحياء: الجهاز العصبي",teacher:CONTENT.teacherName,lessons:[]}];
