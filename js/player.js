// Checkpoint engine. It only talks to the provider interface, so it does not care if the video is YouTube or Bunny.
const qs=new URLSearchParams(location.search);
const course=COURSES.find(c=>c.id===(qs.get("id")||"c1"))||COURSES[0];
const forced=qs.get("provider");           // ?provider=mock for offline tests
if(qs.get("speed"))window.MOCK_SPEED=+qs.get("speed");
let cur=null,prov=null,solved=new Set(),active=false,timer=null,lesson=null;
document.getElementById("ctitle").textContent=course.title;
function drawLessons(done){
 const el=document.getElementById("lessons");el.innerHTML="";
 course.lessons.forEach((l,i)=>{const d=document.createElement("div");d.className="lesson"+(lesson&&lesson.id===l.id?" on":"")+(done[l.id]?" done":"");
  d.innerHTML=`<div class="ic">${done[l.id]?"✓":i+1}</div><div><div>${l.title}</div><div class="meta">${l.checkpoints.length?l.checkpoints.length+" أسئلة":"بدون أسئلة"}</div></div>`;
  d.onclick=()=>open(l);el.appendChild(d);});
}
async function refresh(){const s=await Store.summary();document.getElementById("pts").textContent=s.points;drawLessons(s.done);}
async function open(l){
 clearInterval(timer);lesson=l;solved=new Set();active=false;
 const P=document.getElementById("player");[...P.children].forEach(c=>{if(c.id!=="quiz")c.remove();});
 document.getElementById("quiz").classList.remove("show");
 document.getElementById("ltitle").textContent=l.title;
 const bar=document.getElementById("bar");bar.querySelectorAll("u").forEach(u=>u.remove());
 l.checkpoints.forEach(c=>{const u=document.createElement("u");u.style.right=(c.at/l.duration*100)+"%";bar.appendChild(u);});
 prov=Providers[forced||l.provider]();
 await prov.mount(P,l.video_ref,{duration:l.duration,onReady(){if(forced==="mock"&&qs.get("autoplay"))prov.play();},onEnded(){Store.markDone(l.id).then(refresh);}});
 timer=setInterval(tick,300);refresh();
}
function tick(){
 if(!lesson)return;const t=prov.getTime();
 document.getElementById("fill").style.width=Math.min(100,t/lesson.duration*100)+"%";
 document.getElementById("dbg").textContent="مزود الفيديو: "+(forced||lesson.provider)+" · الوقت: "+Math.floor(t)+" ث";
 if(active)return;
 const i=lesson.checkpoints.findIndex((c,k)=>!solved.has(k)&&t>=c.at);
 if(i>=0){active=true;prov.pause();prov.seek(lesson.checkpoints[i].at);ask(i);}
}
function ask(i){
 const c=lesson.checkpoints[i];
 qn.textContent="سؤال "+(i+1)+" من "+lesson.checkpoints.length+" · حله علشان تكمل";qq.textContent=c.q;fb.textContent="";qo.innerHTML="";
 c.opts.forEach((o,k)=>{const b=document.createElement("button");b.className="opt";b.textContent=o;
  b.onclick=async()=>{const ok=k===c.correct;Store.logAttempt(lesson.id,i,ok);
   if(ok){b.classList.add("ok");fb.style.color="var(--ok)";fb.textContent="إجابة صحيحة! +10 نقاط";solved.add(i);refresh();
    setTimeout(()=>{quiz.classList.remove("show");active=false;prov.play();},900);}
   else{b.classList.add("bad");fb.style.color="var(--bad)";fb.textContent="مش صح، جرب تاني";}};
  qo.appendChild(b);});
 quiz.classList.add("show");
}
open(course.lessons[0]);
document.getElementById("brand").innerHTML=CONTENT.brand;
