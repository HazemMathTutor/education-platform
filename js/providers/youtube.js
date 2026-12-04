// Video provider interface (every provider implements the same 5 things):
//   mount(el, videoRef, handlers)   handlers={onReady,onEnded}
//   play() pause() getTime() seek(s)
window.Providers=window.Providers||{};
window.Providers.youtube=function(){
 let p,h={};
 function loadApi(){return new Promise(r=>{if(window.YT&&YT.Player)return r();const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";document.head.appendChild(s);window.onYouTubeIframeAPIReady=r;});}
 return{
  async mount(el,ref,handlers){h=handlers;await loadApi();const d=document.createElement("div");el.appendChild(d);
   p=new YT.Player(d,{videoId:ref,playerVars:{rel:0,modestbranding:1,playsinline:1},events:{onReady:()=>h.onReady&&h.onReady(),onStateChange:e=>{if(e.data===0&&h.onEnded)h.onEnded();}}});},
  play(){p.playVideo()},pause(){p.pauseVideo()},getTime(){return p&&p.getCurrentTime?p.getCurrentTime():0},seek(s){p.seekTo(s,true)}
 };
};
