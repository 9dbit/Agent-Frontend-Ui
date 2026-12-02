import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const script=readFileSync('public/hero-video.js','utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(t,play){
 const dom=new JSDOM('<!doctype html><main><section class="original-detail original-detail--square"><video class="original-hero original-video" autoplay muted loop playsinline poster="/poster.webp"><source src="https://example.test/video.mp4" type="video/mp4"></video></section></main>',{url:'https://example.test/play/originals/xdplay-legend-ball-x1000',runScripts:'outside-only',pretendToBeVisual:true});
 t.after(()=>dom.window.close());
 const w=dom.window;
 let count=0;
 w.HTMLMediaElement.prototype.play=function(){count++;return play()};
 w.eval(script);
 return {w,video:w.document.querySelector('video'),get count(){return count}};
}
test('initial loader uses only 64COR branding, skeleton and progress bar',()=>{
 const html=readFileSync('public/index.html','utf8');
 assert.match(html,/boot-brand/);
 assert.match(html,/boot-hero-skeleton/);
 assert.match(html,/boot-loading-progress/);
 assert.match(html,/\/hero-video\.js/);
 assert.doesNotMatch(html,/Memuat Playground/);
});
test('video shows skeleton until real playback event and is configured for Safari',async t=>{
 const f=fixture(t,()=>Promise.resolve());
 await tick();
 const frame=f.video.closest('.original-video-frame');
 assert.ok(frame);
 assert.ok(f.video.classList.contains('is-awaiting-playback'));
 assert.ok(frame.querySelector('.original-video-loading'));
 assert.equal(f.video.muted,true);
 assert.ok(f.video.hasAttribute('webkit-playsinline'));
 assert.ok(f.count>=1);
 f.video.dispatchEvent(new f.w.Event('playing'));
 assert.ok(frame.classList.contains('is-playing'));
 assert.equal(f.video.classList.contains('is-awaiting-playback'),false);
 assert.equal(frame.querySelector('.original-video-loading').hidden,true);
 assert.equal(frame.querySelector('button').hidden,true);
});
test('blocked autoplay offers a visible tap-to-play fallback',async t=>{
 let allowed=false;
 const f=fixture(t,()=>allowed?Promise.resolve():Promise.reject(new Error('autoplay blocked')));
 await tick();await tick();
 const frame=f.video.closest('.original-video-frame');
 const button=frame.querySelector('.original-video-play');
 assert.equal(button.hidden,false);
 allowed=true;
 button.click();
 assert.ok(f.count>=2);
 f.video.dispatchEvent(new f.w.Event('playing'));
 assert.equal(button.hidden,true);
 assert.ok(frame.classList.contains('is-playing'));
});
