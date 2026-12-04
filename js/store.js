// Student data store. Logged in: Supabase (profiles, lesson_progress, checkpoint_attempts). Logged out: localStorage fallback.
(function(){
 const K="proto_progress",sb=window.SB;
 const local=()=>JSON.parse(localStorage.getItem(K)||'{"points":0,"done":{},"attempts":[]}');
 const save=d=>localStorage.setItem(K,JSON.stringify(d));
 async function uid(){if(!sb)return null;const {data:{session}}=await sb.auth.getSession();return session?session.user.id:null;}
 window.Store={
  async logAttempt(lessonId,idx,correct){
   const u=await uid();
   if(u){const {error}=await sb.from("checkpoint_attempts").insert({lesson_id:lessonId,checkpoint_index:idx,correct});if(error)console.error(error);return;}
   const d=local();d.attempts.push({lessonId,idx,correct,t:Date.now()});if(correct)d.points+=10;save(d);
  },
  async markDone(lessonId){
   const u=await uid();
   if(u){const {error}=await sb.from("lesson_progress").upsert({lesson_id:lessonId,completed:true,user_id:u});if(error)console.error(error);return;}
   const d=local();d.done[lessonId]=true;save(d);
  },
  async summary(){
   const u=await uid();if(!u)return local();
   const [p,a]=await Promise.all([sb.from("lesson_progress").select("lesson_id").eq("completed",true),sb.from("checkpoint_attempts").select("lesson_id,checkpoint_index").eq("correct",true)]);
   const done={};(p.data||[]).forEach(r=>done[r.lesson_id]=true);
   const solved=new Set((a.data||[]).map(r=>r.lesson_id+":"+r.checkpoint_index));
   return {points:solved.size*10,done,attempts:[]};
  }
 };
})();
