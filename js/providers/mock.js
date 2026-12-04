// Fake player (a timer). Used for testing the checkpoint logic without internet: course.html?provider=mock
window.Providers=window.Providers||{};
window.Providers.mock=function(){
 let t=0,iv=null,el,h={},dur=90,lab;
 const draw=()=>{lab.textContent=String(Math.floor(t/60)).padStart(2,"0")+":"+String(Math.floor(t%60)).padStart(2,"0");};
 return{
  async mount(e,ref,handlers){h=handlers;dur=handlers.duration||90;el=document.createElement("div");el.className="mock";
   el.innerHTML='<div>▶ فيديو تجريبي</div><div class="t">00:00</div><div class="meta" style="color:#9fb3c2">(بديل عن يوتيوب للاختبار)</div>';e.appendChild(el);lab=el.querySelector(".t");setTimeout(()=>h.onReady&&h.onReady(),0);},
  play(){if(iv)return;iv=setInterval(()=>{t+=0.25;draw();if(t>=dur){this.pause();h.onEnded&&h.onEnded();}},250/(window.MOCK_SPEED||1));},
  pause(){clearInterval(iv);iv=null;},getTime(){return t},seek(s){t=s;draw();}
 };
};
