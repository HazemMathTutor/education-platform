// Bunny Stream provider (for later). Bunny's embed iframe works with player.js.
// To switch: set lesson.provider="bunny" and lesson.video_ref="<libraryId>/<videoGuid>". Nothing else changes.
window.Providers=window.Providers||{};
window.Providers.bunny=function(){
 let pl,h={},t=0;
 function loadLib(){return new Promise(r=>{if(window.playerjs)return r();const s=document.createElement("script");s.src="https://assets.mediadelivery.net/playerjs/player-0.1.0.min.js";s.onload=r;document.head.appendChild(s);});}
 return{
  async mount(el,ref,handlers){h=handlers;await loadLib();const f=document.createElement("iframe");
   f.src="https://iframe.mediadelivery.net/embed/"+ref+"?autoplay=false";f.allow="autoplay;fullscreen";el.appendChild(f);
   pl=new playerjs.Player(f);pl.on("ready",()=>{h.onReady&&h.onReady();});pl.on("timeupdate",d=>{t=d.seconds;});pl.on("ended",()=>{h.onEnded&&h.onEnded();});},
  play(){pl.play()},pause(){pl.pause()},getTime(){return t},seek(s){pl.setCurrentTime(s)}
 };
};
