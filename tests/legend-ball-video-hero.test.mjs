import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const catalog=JSON.parse(readFileSync('public/data.json','utf8'));
const game=catalog.games.find(g=>g.id==='xdplay-legend-ball-x1000');
const server=readFileSync('server.mjs','utf8');
const app=readFileSync('public/app.js','utf8');
const css=readFileSync('public/liquid.css','utf8');

test('Legend Ball square detail shows approved Kling 3.0 video while thumbnail stays unchanged',()=>{
 assert.ok(game);
 assert.equal(game.video,'https://d2ol7oe51mr4n9.cloudfront.net/user_3IjqYUczuG9elCX3y0j3snqLYXf/196d4bfd-ce3d-4baf-a9d9-9a49f13b7356.mp4');
 assert.equal(game.heroAspect,'square');
 assert.equal(game.videoPoster,game.hero);
 assert.equal(game.image,'/assets/xd-play/legend-ball-x1000-art-20261128.webp');
 assert.ok(app.includes('class="original-hero original-video" autoplay muted loop playsinline'));
});

test('CDN media load permitted by CSP only for videos',()=>{
 assert.ok(server.includes("media-src 'self' blob: https://chatvice.app https://d2ol7oe51mr4n9.cloudfront.net;"));
 assert.ok(!server.includes("script-src 'self' https://d2ol7oe51mr4n9.cloudfront.net"));
});

test('Animated detail hero has 1:1 responsive frame without cropping',()=>{
 assert.ok(css.includes('.original-detail--square .original-video'));
 assert.ok(css.includes('width:min(100%,720px)'));
 assert.ok(css.includes('.original-video-frame'));
 assert.ok(readFileSync('public/index.html','utf8').includes('/hero-video.js'));
 assert.ok(css.includes('object-fit:contain'));
});

test('Home banner remains a separate 3:1 static asset',()=>{
 const banner=catalog.banners.find(b=>b.id==='soft-tech-legend-ball-x1000');
 assert.ok(banner);
 assert.equal(banner.image,'/assets/xd-play/legend-ball-x1000-hero-3x1-20261202.webp');
 assert.equal(banner.path,'/play/originals/xdplay-legend-ball-x1000');
});
