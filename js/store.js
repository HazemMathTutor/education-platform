// Student data store. Supabase when configured, otherwise localStorage (so the prototype works with no backend).
(function(){
 const C=window.APP_CONFIG,K="proto_progress";
 const sb=(C.SUPABASE_URL&&window.supabase)?window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY):null;
 const local=()=>JSON.parse(localStorage.getItem(K)||'{"points":0,"done":{},"attempts":[]}');
 const save=d=>localStorage.setItem(K,JSON.stringify(d));
 window.Store={
  async logAttempt(lessonId,idx,correct){
   if(sb){const {data:{user}}=await sb.auth.getUser();if(user)await sb.from("checkpoint_attempts").insert({lesson_id:lessonId,checkpoint_index:idx,correct});return;}
   const d=local();d.attempts.push({lessonId,idx,correct,t:Date.now()});if(correct)d.points+=10;save(d);
  },
  async markDone(lessonId){
   if(sb){const {data:{user}}=await sb.auth.getUser();if(user)await sb.from("lesson_progress").upsert({lesson_id:lessonId,completed:true,user_id:user.id});return;}
   const d=local();d.done[lessonId]=true;save(d);
  },
  async summary(){return local();}
 };
})();
