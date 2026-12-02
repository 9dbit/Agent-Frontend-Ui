import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const catalog=JSON.parse(readFileSync('public/data.json','utf8'));
const script=readFileSync('public/playground.js','utf8').replace(/^export /gm,'')+'\n globalThis.testConnect=connect;';

function setup(games,pages=[]){
 const manifest={games,pages,capabilities:{}};
 const sandbox={
  localStorage:{getItem:()=>null,setItem:()=>{}},
  crypto:{randomUUID:()=> 'test-device'},
  fetch:async url=>{
   assert.equal(url,'/api/storefront');
   return {ok:true,json:async()=>manifest};
  }
 };
 runInNewContext(script,sandbox);
 return sandbox.testConnect;
}

test('connected 64COR retains six XD Play cards even when storefront registers only three',async()=>{
 const originals=catalog.games.filter(g=>g.provider==='soft-tech');
 assert.equal(originals.length,6);
 const data={games:[...catalog.games],providers:[...catalog.providers],promotions:[],banners:[...catalog.banners],sports:[],exclusive:[]};
 const connect=setup(originals.slice(0,3).map((g,i)=>({
  id:'backend-'+i,name:g.title,slug:'registered-'+i,readiness:'ready',status:'published'
 })));
 await connect(data);
 const after=data.games.filter(g=>g.provider==='soft-tech');
 assert.deepEqual(Array.from(after,g=>g.title),Array.from(originals,g=>g.title));
 assert.equal(after.length,6);
 const legend=after.find(g=>g.title==='Legend Ball X1000');
 assert.equal(legend.image,'/assets/xd-play/legend-ball-x1000-art-20261128.webp');
 assert.equal(legend.hero,'/assets/xd-play/legend-ball-x1000-art-20261128.webp');
 assert.equal(legend.heroAspect,'square');
 const atlantis=after.find(g=>g.title==='Empire of Atlantis');
 assert.equal(atlantis.image,'/assets/xd-play/empire-of-atlantis-gold-border.webp');
 assert.equal(atlantis.hero,'/assets/xd-play/empire-of-atlantis-detail-square-lofi.webp');
 assert.equal(atlantis.heroAspect,'square');
 assert.equal(data.banners[0].id,'soft-tech-legend-ball-x1000');
 assert.equal(data.banners[0].image,'/assets/xd-play/legend-ball-x1000-hero-3x1-20261202.webp');
 assert.equal(data.banners[1].id,'soft-tech-empire-of-atlantis');
 for(const g of after.slice(0,3))assert.ok(g.backendId);
 for(const g of after.slice(3))assert.equal(g.backendId,undefined);
 assert.equal(after.find(g=>g.title==='Empire of Atlantis').comingSoon,true);
 assert.equal(after.find(g=>g.title==='Empire of Atlantis').launchUrl,undefined);
 assert.equal(after.find(g=>g.title==='Gachamon').staging,true);
});

test('an empty storefront does not erase XD Play card thumbnails',async()=>{
 const data={games:[...catalog.games],providers:[],promotions:[],banners:[...catalog.banners],sports:[],exclusive:[]};
 await setup([])(data);
 assert.equal(data.games.filter(g=>g.provider==='soft-tech').length,6);
});

test('additional registered titles are still preserved without hiding local originals',async()=>{
 const data={games:[...catalog.games],providers:[],promotions:[],banners:[...catalog.banners],sports:[],exclusive:[]};
 await setup([{id:'additional-id',slug:'additional-game',name:'Newly registered game',status:'published'}])(data);
 assert.equal(data.games.length,7);
 assert.ok(data.games.some(g=>g.backendId==='additional-id'));
});

test('Legend hero stays first with Atlantis and published banners without duplicates',async()=>{
 const data={games:[...catalog.games],providers:[],promotions:[],banners:[...catalog.banners],sports:[],exclusive:[]};
 const pages=[
  {slug:'home',title:'64COR Home',banner_url:'/assets/remote-home.webp',link_url:'/'},
  {slug:'banner-atlantis',title:'Empire of Atlantis',banner_url:'/assets/remote-atlantis.webp',link_url:'/play/originals/xdplay-empire-of-atlantis'},
  {slug:'banner-legend',title:'Featured original',banner_url:'/assets/remote-legend.webp',link_url:'/play/originals/xdplay-legend-ball-x1000'},
  {slug:'banner-legend-promo',title:'Legend Ball X1000 · Main sekarang',banner_url:'/assets/remote-legend-promo.webp',link_url:'/games/legend'},
  {slug:'banner-atlantis-promo',title:'Empire of Atlantis · Preview',banner_url:'/assets/remote-atlantis-promo.webp',link_url:'/games/atlantis'},
  {slug:'banner-other',title:'Another game',banner_url:'/assets/remote-other.webp',link_url:'/games/other'}
 ];
 await setup([],pages)(data);
 assert.equal(data.banners[0].image,'/assets/xd-play/legend-ball-x1000-hero-3x1-20261202.webp');
 assert.equal(data.banners[1].image,'/assets/xd-play/empire-of-atlantis-hero-3x1.webp');
 assert.equal(data.banners.filter(b=>b.path==='/play/originals/xdplay-legend-ball-x1000').length,1);
 assert.equal(data.banners.filter(b=>b.path==='/play/originals/xdplay-empire-of-atlantis').length,1);
 assert.equal(data.banners.length,4);
 assert.ok(data.banners.some(b=>b.image==='/assets/remote-home.webp'));
 assert.ok(data.banners.some(b=>b.image==='/assets/remote-other.webp'));
});
