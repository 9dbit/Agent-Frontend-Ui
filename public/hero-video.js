/* 64COR Legend Ball video: mobile autoplay, honest skeleton, and a tap-to-play fallback. */
(() => {
  'use strict';
  const selector='.original-detail--square video.original-video';
  const mounted=new WeakSet();
  const resumes=new WeakMap();
  const reducedMotion=()=>Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  function attach(video){
    if(mounted.has(video))return;
    mounted.add(video);
    const frame=document.createElement('div');
    frame.className='original-video-frame';
    const loading=document.createElement('div');
    loading.className='original-video-loading';
    loading.setAttribute('role','status');
    loading.setAttribute('aria-label','Menyiapkan animasi Legend Ball X1000');
    loading.innerHTML='<span class="original-video-bar" aria-hidden="true"></span>';
    const retry=document.createElement('button');
    retry.type='button';
    retry.className='original-video-play';
    retry.textContent='Putar animasi';
    retry.hidden=true;
    video.before(frame);
    frame.append(video,loading,retry);
    video.classList.add('is-awaiting-playback');
    video.muted=true;
    video.defaultMuted=true;
    video.setAttribute('muted','');
    video.playsInline=true;
    video.setAttribute('playsinline','');
    video.setAttribute('webkit-playsinline','');
    video.loop=true;
    video.preload='auto';

    const timer=window.setTimeout(()=>{
      if(frame.isConnected && !frame.classList.contains('is-playing'))showRetry();
    },9000);

    function onPlaying(){
      if(!frame.isConnected)return;
      window.clearTimeout(timer);
      frame.classList.add('is-playing');
      frame.classList.remove('is-needs-play');
      video.classList.remove('is-awaiting-playback');
      loading.hidden=true;
      retry.hidden=true;
    }
    function showRetry(){
      if(!frame.isConnected || frame.classList.contains('is-playing'))return;
      loading.hidden=true;
      retry.hidden=false;
      frame.classList.add('is-needs-play');
    }
    function start(){
      if(!frame.isConnected || document.hidden)return;
      video.muted=true;
      video.playsInline=true;
      if(!video.paused && video.readyState>=2){onPlaying();return;}
      try{
        const result=video.play();
        if(result && typeof result.catch==='function')result.catch(showRetry);
      }catch{showRetry();}
    }
    video.addEventListener('playing',onPlaying);
    video.addEventListener('timeupdate',()=>{
      if(video.currentTime>0.05 && !video.paused)onPlaying();
    });
    video.addEventListener('error',()=>{
      frame.classList.remove('is-playing');
      video.classList.add('is-awaiting-playback');
      showRetry();
    });
    video.addEventListener('loadeddata',()=>{
      if(!video.paused)onPlaying();
    });
    retry.addEventListener('click',()=>{
      retry.hidden=true;
      loading.hidden=false;
      frame.classList.remove('is-needs-play');
      if(video.error)video.load();
      start();
    });
    resumes.set(video,start);
    if(reducedMotion())showRetry();
    else Promise.resolve().then(start);
  }
  function scan(){document.querySelectorAll(selector).forEach(attach);}
  const observer=new MutationObserver(scan);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan,{once:true});
  else scan();
  function resume(){
    if(document.hidden)return;
    document.querySelectorAll(selector).forEach(video=>{
      const start=resumes.get(video);
      if(start && video.paused && !reducedMotion())start();
    });
  }
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',resume);
})();
