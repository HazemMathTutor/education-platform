// Auth helpers + nav link (login / logout) using Supabase email code.
(function(){
 const sb=window.SB;
 window.Auth={
  async user(){if(!sb)return null;const {data:{session}}=await sb.auth.getSession();return session?session.user:null;},
  async sendCode(email,name){
   const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true,data:name?{full_name:name}:{}}});
   return error;
  },
  async verify(email,token){
   const {data,error}=await sb.auth.verifyOtp({email,token,type:"email"});
   return {user:data&&data.user,error};
  },
  async logout(){await sb.auth.signOut();location.href="index.html";}
 };
 document.addEventListener("DOMContentLoaded",async()=>{
  const a=document.getElementById("authlink");if(!a)return;
  const u=await Auth.user();
  if(u){a.textContent="خروج ("+u.email+")";a.href="#";a.onclick=e=>{e.preventDefault();Auth.logout();};}
  else{a.textContent="تسجيل الدخول";a.href="login.html";}
 });
})();
