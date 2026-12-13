/* Modular pixel world: materials, independent scenery, animated actors and camera. */
(()=>{
 globalThis.SENAC_SPRITE_ENGINE=true;
 globalThis.SENAC_PIXEL_HEROES=true;
 const WIDTH=336,VIEW=ARENA_VIEW,ASSETS={},SPRITES={},TILES=[],BOSSES={},FX=[];
 let ready=false,ambient=0,renderTime=0;
 const animated={};
 const lightSources=[],shadowCache=new WeakMap(),reflection=document.createElement('canvas');
 const widthOf=ctx=>ctx.canvas.width/ctx.getTransform().a;
 const snap=n=>Math.round(n*4)/4;
 function light(ctx,x,y,r,color,power){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=power;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.25,color+'88');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
 function cast(ctx,image,x,y,w,h,stretch=.5){if(!image)return;let mask=shadowCache.get(image);if(!mask){mask=canvas(image.width,image.height);const g=mask.getContext('2d');g.drawImage(image,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#08152a';g.fillRect(0,0,mask.width,mask.height);shadowCache.set(image,mask)}ctx.save();ctx.globalAlpha=.19;ctx.translate(snap(x),snap(y));ctx.transform(1,0,-stretch,-.23,0,0);ctx.drawImage(mask,-w/2,-h,w,h);ctx.restore()}
 function groundEffects(w,camera,width){
  if(w.i===0){X.fillStyle="#10294755";X.beginPath();X.moveTo(65-camera,74);X.lineTo(134-camera,74);X.lineTo(145-camera,88);X.lineTo(58-camera,88);X.fill();}
  if(w.i===2&&!SET.reduced){
   const scaled=Math.ceil(width*2);
   if(reflection.width!==scaled||reflection.height!==200){reflection.width=scaled;reflection.height=200;}
   reflection.getContext("2d").drawImage(X.canvas,0,0,scaled,200);
   X.save();X.beginPath();
   for(const [wx,y,size] of [[37,86,18],[73,78,34],[140,86,21],[198,81,22],[258,89,25],[314,82,19]]){
    const x=wx-camera;X.rect(x+3,y,size-8,.6);X.rect(x+2,y+.6,size-6,1.1);X.rect(x+5,y+1.7,size-12,.85);
   }
   X.clip();X.globalAlpha=.22;X.translate(0,109);X.scale(1,-.52);X.drawImage(reflection,0,0,width,100);X.restore();
  }
  for(const o of w.scenery||[])if(o.h>12&&o.x>camera-50&&o.x<camera+width+50)cast(X,SPRITES[o.key],o.x-camera,o.y,o.w,o.h,w.i===3?.96:.48);
 }
 function finishingLights(w,camera,t){if(SET.reduced)return;
  for(const p of lightSources){const power=.15+.025*Math.sin(t/6+p.x);light(X,p.x,p.y,13,p.color,power);light(X,p.x,74,10,p.color,power*.55)}
  for(const o of w.scenery||[])if(['crystal','terminal','mushrooms'].includes(o.key))light(X,o.x-camera,o.y-o.h*.6,11,o.key==='mushrooms'?'#9effa3':'#59dfff',.16);
  if(w.portal?.open)light(X,w.portal.x-camera,81,23,'#57ffe2',.24);
  if(w.i===1||w.i===4){for(let j=0;j<16;j++){const depth=j%3+1,x=((j*29+t*(.06+depth*.025)-camera/depth)%180+180)%180-10,y=37+(j*19)%48+Math.sin(t/24+j)*3;const a=.35+.3*Math.sin(t/11+j);X.save();X.globalAlpha=a;X.fillStyle=w.i===1?'#dbff9a':'#b6daff';X.fillRect(snap(x),snap(y),.5,.5);X.restore();if(j%4===0)light(X,x,y,3,'#c4fba0',a*.1)}}
  // Low moving haze remains behind the feet and never blurs the actors.
  if(w.i===1||w.i===4){X.save();X.globalAlpha=.06;for(let j=0;j<3;j++){const x=((j*83+t*.08-camera*.35)%250+250)%250-45;const mist=X.createRadialGradient(x,67,0,x,67,43);mist.addColorStop(0,'#b1d9e8');mist.addColorStop(1,'#b1d9e800');X.fillStyle=mist;X.fillRect(x-43,60,86,13)}X.restore()}
 }
 const objects=['oak','cactus','mesa','mountain','cloud','pine','workshop','temple','laboratory','portal','lantern','grass','rock','crystal'];
 const manifest={idleSheet:'assets/sprites/team-idle.png',challengeUI:'assets/modular/challenge-ui.png?v=urban',motionSheet:'assets/sprites/team-motion.png',lifeFull:'assets/modular/life-full.svg',lifeEmpty:'assets/modular/life-empty.svg',deliveryTank:'assets/modular/fuel.png',crates:'assets/modular/crates.png',signal:'assets/modular/signal.png',streetPad:'assets/modular/street-pad.png',depthSheet:'assets/sprites/team-depth.png',hurdle:'assets/modular/hurdle.png',facades:"assets/modular/business-reference-v2.png",senacFront:"assets/modular/business-senac-front.png",cityDepth:'assets/modular/city-depth.png',forestDepth:'assets/modular/forest-depth.png',natureAnimation:'assets/modular/nature-animated.png',interactiveAnimation:'assets/modular/interactive-animated.png',terrain:'assets/modular/terrain.png',effects:'assets/modular/effects.png',legacyProps:'assets/sprites/props.png',icons:'assets/sprites/interface.png'};
 objects.forEach(key=>manifest[key]='assets/modular/'+key+'.png');
 // Storefronts from the left edge of each street up to its main landmark.
 const firstShops=[
  ['macliv','toni'],
  ['amigao'],
  ['uniao','boticario'],
  ['ecovale','zat'],
  ['arco-iris','nissei']
 ];
 for(const shop of firstShops.flat())manifest[shop]='assets/modular/business-'+shop+'.png';
 const shopHeight=60;
 const landmarkWidths=[93,114,70,87,112];
 const shopWidth=shop=>shopHeight*ASSETS[shop].naturalWidth/ASSETS[shop].naturalHeight;
 function landmarkCenter(i){
  return firstShops[i].reduce((left,shop)=>left+shopWidth(shop),0)+landmarkWidths[i]/2;
 }
 for(const item of CITY_PICKUPS)manifest[item.key]='assets/modular/pickup-'+item.key+'.png';
 manifest.detailSets='assets/modular/detail-sets.png';
 manifest.neighborhood='assets/modular/neighborhood-frontages.png';
 manifest.streetFill='assets/modular/street-fill.png';
 manifest.urbanDetails='assets/modular/urban-details.png';
 manifest.referenceStreet='assets/modular/reference-street.png';
 manifest.paving='assets/modular/paving.png';
 manifest.streetLamps='assets/modular/street-lamps.png';
 ['props','streets'].forEach(key=>manifest['business-'+key]='assets/modular/business-'+key+'.png');
 const loading=document.createElement('div');loading.id='art-loading';loading.innerHTML='<strong>SENAC SKILLS</strong><span>Carregando peças e animações dos mundos…</span>';document.body.appendChild(loading);
 const allLevels=[
  {name:'Campus das Possibilidades',skill:'Planejamento e comunicação',tile:0,path:1,sky:['#137cbd','#39b7ce','#8adbd6'],distant:'mountain',structure:'workshop',plants:'oak',accent:'#ffe17b',boss:'O Guardião do Tempo'},
  {name:'Bosque da Colaboração',skill:'Escuta e trabalho em equipe',tile:13,path:0,sky:['#103e52','#277b78','#69b393'],distant:'pine',structure:'oak',plants:'oak',accent:'#93e8ac',boss:'O Espírito da Escuta'},
  {name:'Gruta do Raciocínio',skill:'Lógica e autoconhecimento',tile:8,path:2,sky:['#17132f','#302451','#61427a'],distant:'mesa',structure:'crystal',plants:'crystal',accent:'#b9a7ff',boss:'O Golem dos Padrões'},
  {name:'Distrito da Inovação',skill:'Tecnologia e solução de problemas',tile:9,path:9,sky:['#171e48','#394778','#a06791'],distant:'laboratory',structure:'laboratory',plants:'crystal',accent:'#69f1e0',boss:'A Sentinela Digital'},
  {name:'Templo das Ideias',skill:'Criatividade e análise',tile:3,path:12,sky:['#087dbd','#26bdc7','#b5e5bf'],distant:'mesa',structure:'temple',plants:'cactus',accent:'#ffe087',boss:'A Esfinge das Ideias'},
  {name:'Porto da Adaptação',skill:'Resiliência e gestão de mudanças',tile:4,path:4,sky:['#8e5277','#e78d78','#ffd18c'],distant:'mountain',structure:'workshop',plants:'pine',accent:'#ffbf98',boss:'O Leviatã da Mudança'},
  {name:'Biblioteca dos Saberes',skill:'Aprendizagem e compartilhamento',tile:2,path:14,sky:['#181836','#3c315e','#a16a75'],distant:'temple',structure:'bookshelf',plants:'lantern',accent:'#e8a5f5',boss:'O Mestre dos Tomos'},
  {name:'Observatório do Futuro',skill:'Liderança e projeto profissional',tile:11,path:2,sky:['#0d1935','#253a69','#6275a3'],distant:'mountain',structure:'laboratory',plants:'pine',accent:'#a8d5fa',boss:'A Fênix do Amanhã'}
 ];
 const selected=[0,1,3,4,7],levels=selected.map(biome=>({...allLevels[biome],biome}));
 ['Primeiros Passos Profissionais','Jornada de Aprendizagem','Conhecimento em Prática','Conexões e Soluções','Habilidades em Ação'].forEach((name,i)=>levels[i].name=name);
 const chosenPhases=selected.map(index=>({...P[index]})),chosenQuestions=selected.map(index=>QS[index]),chosenStyles=selected.map(index=>({...WORLD_STYLE[index]}));
 P.splice(0,P.length,...chosenPhases);QS.splice(0,QS.length,...chosenQuestions);WORLD_STYLE.splice(0,WORLD_STYLE.length,...chosenStyles);
 P[0].k=4;P[1].t='c';P[1].k=4;P[2].k=3;P[3].t='t';P[4].k=8;
 levels[3].path=2;levels.forEach((l,i)=>l.boss=['O Mestre da Oficina','O Mentor do Senac','O Guardião dos Livros','O Mestre Marceneiro','O Guardião do Mercado'][i]);
 globalThis.SENAC_CAMPAIGN_VERSION='five-exploration-v1';
 const baseLoad=loadGame;loadGame=function(){
  const data=baseLoad();if(!data)return null;
  const five=data.campaign==='five-v1'||data.campaign==='five-exploration-v1';
  if(!five)data.ph=({0:0,1:1,2:2,3:2,4:3,5:3,6:4,7:4})[data.ph]??0;
  data.progress=clamp(Math.floor(Number(five?(data.progress??data.ph):data.ph)||0),0,P.length);
  data.ph=Math.min(data.progress,P.length-1);
  // Work missions no longer block exploration; keep completed phases and the hero.
  if(data.stageResume?.mission)data.stageResume=null;
  return data;
 };
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function extract(image,source,nativeW,nativeH,trim=true){
  const sample=canvas(Math.ceil(source.w),Math.ceil(source.h)),g=sample.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(image,source.x,source.y,source.w,source.h,0,0,sample.width,sample.height);
  if(image===ASSETS['business-streets']){const p=g.getImageData(0,0,sample.width,sample.height);for(let n=3;n<p.data.length;n+=4)if(p.data[n]<240)p.data[n]=0;g.putImageData(p,0,0)}
  let x0=0,y0=0,x1=sample.width-1,y1=sample.height-1;
  if(trim){const data=g.getImageData(0,0,sample.width,sample.height).data;x0=sample.width;y0=sample.height;x1=0;y1=0;for(let y=0;y<sample.height;y++)for(let x=0;x<sample.width;x++)if(data[(y*sample.width+x)*4+3]>48){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1<x0||y1<y0)throw Error('Sprite vazio')}
  const width=x1-x0+1,height=y1-y0+1;
  if(nativeW==null&&nativeH==null){const c=canvas(width,height);c.getContext('2d').drawImage(sample,x0,y0,width,height,0,0,width,height);c.spriteAspect=width/height;return c}
  const c=canvas(nativeW,nativeH),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(sample,x0,y0,width,height,0,0,nativeW,nativeH);const pixels=ctx.getImageData(0,0,nativeW,nativeH);for(let p=3;p<pixels.data.length;p+=4)pixels.data[p]=pixels.data[p]<64?0:255;ctx.putImageData(pixels,0,0);c.spriteAspect=(x1-x0+1)/(y1-y0+1);return c;
 }
 function whole(key,w,h){const im=ASSETS[key];return extract(im,{x:0,y:0,w:im.width,h:im.height},w,h)}
 function cell(key,index,cols,rows,w,h,trim=true){const im=ASSETS[key],cw=im.width/cols,ch=im.height/rows;return extract(im,{x:index%cols*cw,y:Math.floor(index/cols)*ch,w:cw,h:ch},w,h,trim)}
 function draw(key,x,foot,width,height,ctx=X,flip=false){const frames=animated[key],image=frames?frames[SET.reduced?0:Math.floor(renderTime/5+Math.abs(x)/20)%4]:SPRITES[key];if(!image)return;if(key==='lantern')width=Math.max(width,10);const density=ctx.getTransform().a;ctx.save();ctx.translate(Math.round(x*density)/density,Math.round(foot*density)/density);if(flip)ctx.scale(-1,1);ctx.drawImage(image,-width/2,-height,width,height);ctx.restore()}
 const outlineCache=new WeakMap();
 function edged(im,x,y,w,h,r=.45,color='#152131'){
  if(!im)return;
  let masks=outlineCache.get(im);if(!masks){masks=new Map();outlineCache.set(im,masks);}
  if(!masks.has(color)){const mask=canvas(im.width,im.height),g=mask.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,im.width,im.height);masks.set(color,mask);}
  const mask=masks.get(color);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])X.drawImage(mask,x+dx*r,y+dy*r,w,h);
  X.drawImage(im,x,y,w,h);
 }
 const heroOutlines=new WeakMap();
 function heroOutline(im){
  if(heroOutlines.has(im))return heroOutlines.get(im);
  const source=canvas(56,84),g=source.getContext('2d');g.imageSmoothingEnabled=false;
  const mask=canvas(60,88),m=mask.getContext('2d');
  g.drawImage(im,0,0,56,84);
  for(const [x,y] of [[0,2],[4,2],[2,0],[2,4]])m.drawImage(source,x,y);
  m.globalCompositeOperation='source-in';m.fillStyle='#fff0b9';m.fillRect(0,0,60,88);
  m.globalCompositeOperation='destination-out';m.drawImage(source,2,2);
  heroOutlines.set(im,mask);return mask;
 }
 function drawFrame(key,frame,x,y,size){const im=animated[key]?.[frame];if(im)X.drawImage(im,snap(x-size/2),snap(y-size),size,size)}
 function fx(index,x,y,w,h,alpha=1,ctx=X){const image=FX[index];if(!image)return;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(image,x-w/2,y-h/2,w,h);ctx.restore()}
 function shadow(x,y,w=11,alpha=.35,ctx=X){fx(12,x,y,w,3,alpha,ctx)}
 function rune(t,x,y,w=20,alpha=.7){fx(4+(SET.reduced?0:Math.floor(t/4)%4),x,y,w,w*.42,alpha)}
 function material(index,x,y,w,h,ctx=X){ctx.drawImage(TILES[index],x,y,w,h)}
 function floor(i,camera,t,ctx=X){const span=widthOf(ctx),b=levels[i].biome,urban=b===0||b===3||b===7;
  const palette=b===0?['#42664a','#9c9879','#d0c49a','#536650']:b===1?['#254d42','#777354','#a09669','#183b35']:b===3?['#22344c','#42536a','#718ca0','#102436']:b===4?['#bc854e','#dcac69','#f4cd88','#785744']:['#354e64','#78889a','#a3b5c4','#24384c'];
  ctx.fillStyle=palette[0];ctx.fillRect(0,58,span,42);
  // A broad traversable lane has a narrow garden edge, not alternating wallpaper strips.
  for(let wx=Math.floor(camera/4)*4;wx<camera+span+4;wx+=4){const x=wx-camera,edge=urban?73:73+Math.round(Math.sin(wx/26)*2);ctx.fillStyle=palette[3];ctx.fillRect(x,edge-2,4,2);ctx.fillStyle=palette[1];ctx.fillRect(x,edge,4,25);ctx.fillStyle=palette[2];ctx.fillRect(x,edge,4,1)}
  ctx.save();ctx.globalAlpha=.2;for(let wx=Math.floor(camera/16)*16;wx<camera+span+16;wx+=16){material(levels[i].tile,wx-camera,59,16,12,ctx);material(levels[i].path,wx-camera,75,16,22,ctx)}ctx.restore();
  if(urban){ctx.save();ctx.globalAlpha=.28;for(let row=0;row<5;row++){const y=75+row*5;ctx.fillStyle=palette[3];ctx.fillRect(0,y,span,.5);for(let wx=Math.floor(camera/9)*9;wx<camera+span+9;wx+=9)ctx.fillRect(wx-camera+(row%2?4:0),y,.5,5);ctx.fillStyle=palette[2];ctx.fillRect(0,y+.5,span,.5)}ctx.restore()}
  ctx.fillStyle=palette[3];ctx.fillRect(0,97,span,3);ctx.fillStyle=palette[2];ctx.fillRect(0,97,span,1);
  if(b===3){ctx.fillStyle='#58c6cb';for(let wx=Math.floor(camera/16)*16;wx<camera+span+16;wx+=16)ctx.fillRect(wx-camera,71,8,1)}
 }
 function forestScenery(camera,t,ctx){
  const sky=ctx.createLinearGradient(0,0,0,72);sky.addColorStop(0,'#1686af');sky.addColorStop(.7,'#6fc6c2');sky.addColorStop(1,'#d1e5bb');ctx.fillStyle=sky;ctx.fillRect(0,0,160,100);
  for(let j=-1;j<4;j++)draw('forest-cloud',j*88+30-camera*.06+(SET.reduced?0:Math.sin(t/120)*2),46,85,43,ctx);
  for(let j=-1;j<4;j++)draw('forest-far',j*100+45-camera*.13,62,112,30,ctx);
  for(let j=-1;j<5;j++)draw('forest-ridge',j*85+40-camera*.25,67,100,33,ctx);
  for(let j=-1;j<7;j++)draw('forest-line',j*57+24-camera*.42,70,68,27,ctx);
  floor(1,camera,t,ctx);
  for(const [x,h] of [[-8,69],[92,45],[181,61],[277,48],[351,66]])draw('forest-tree2',x-camera*.7,72,h*.67,h,ctx);
  for(let j=-1;j<15;j++)draw('forest-hedge',j*30+12-camera,75,37,13,ctx);
  for(const x of [32,143,265]){draw('forest-log',x-camera,76,19,10,ctx);draw('fern',x-camera+12,76,12,10,ctx)}
  draw('forest-sign',64-camera,76,10,15,ctx);
  for(let j=-1;j<14;j++)draw('forest-soil',j*32+16-camera,111,33,14,ctx);
 }
 function cityScenery(camera,t,ctx){
  const sky=ctx.createLinearGradient(0,0,0,70);sky.addColorStop(0,'#74a99e');sky.addColorStop(1,'#e5d4a5');ctx.fillStyle=sky;ctx.fillRect(0,0,160,100);
  for(let j=-1;j<4;j++)draw('city-cloud',j*85+35-camera*.06,43,95,35,ctx);
  for(let j=-1;j<5;j++)draw('city-far',j*73+25-camera*.13,62,88,47,ctx);
  for(let j=-1;j<6;j++)draw('city-mid',j*63+20-camera*.28,68,77,45,ctx);
  for(let j=-1;j<9;j++)draw('city-roofs',j*49+20-camera*.46,70,56,35,ctx);
  floor(2,camera,t,ctx);
  for(let j=-1;j<10;j++){const wx=j*40+20,x=wx-camera;draw('city-building'+((j+12)%4),x,73,38,47+(j%3)*3,ctx)}
  for(let j=0;j<7;j++){const x=j*61+9-camera;draw('city-lamp',x,76,8,26,ctx);if(x>-20&&x<180)lightSources.push({x:x+1,y:53,color:'#ffd492'})}
  draw('city-shelter',151-camera,76,25,19,ctx);draw('city-bench',47-camera,76,14,7,ctx);
  ctx.fillStyle='#253e47';ctx.fillRect(0,97,160,3);ctx.fillStyle='#d4c999';for(let x=-camera%19;x<160;x+=19)ctx.fillRect(x,99,10,.5);
 }
 const streetSkies=[['#60abc6','#f1d7a5'],['#2791c3','#d3efe3'],['#427eab','#efd3ac'],['#4c78a0','#f4bf90'],['#453d73','#eda988']];
 function streetBirds(ctx,camera,t){
  ctx.save();ctx.strokeStyle='#163c55';ctx.globalAlpha=.72;ctx.lineWidth=.37;
  for(let j=0;j<5;j++){
   const x=((t*.18+j*7-camera*.13+98)%194)-20,y=14+j%3*2.7+Math.sin(t*.035+j)*.75;
   const wing=Math.sin(t*.43+j*.85)*1.05;
   ctx.beginPath();ctx.moveTo(x-1.55,y-wing);ctx.quadraticCurveTo(x-.8,y-1,x,y);
   ctx.quadraticCurveTo(x+.9,y-.9,x+1.55,y-wing);ctx.stroke();
  }
  ctx.restore();
 }
 function streetSky(i,camera,t,ctx,opening=false){
  const span=widthOf(ctx),evening=i===4,sky=ctx.createLinearGradient(0,0,0,75);
  if(SET.reduced)t=0;
  sky.addColorStop(0,streetSkies[i][0]);sky.addColorStop(1,streetSkies[i][1]);ctx.fillStyle=sky;ctx.fillRect(0,0,span,100);
  if(i>=2)light(ctx,[0,0,122,34,37][i]-camera*.05,evening?37:19,evening?51:37,evening?'#ffc587':'#ffedba',.34);
  if(opening){
   light(ctx,span*.84-camera*.02,8,30,'#ffe8b1',.13+Math.sin(t*.012)*.025);
   ctx.save();ctx.globalAlpha=.28;
   const farDrift=t*.035%73;
   for(let j=-2;j<Math.ceil(span/73)+2;j++)draw('forest-cloud',j*73+18-camera*.07+farDrift,23,76,24,ctx);
   ctx.restore();
  }
  ctx.save();ctx.globalAlpha=evening?.34:.59;
  const drift=t*(opening?.11:.072)%86;
  for(let j=-2;j<Math.ceil(span/86)+2;j++)draw('forest-cloud',j*86+5-camera*.14+drift,36,94,33,ctx);
  ctx.restore();
  if(!SET.reduced&&!evening)streetBirds(ctx,camera,t);
 }
 function businessScenery(i,camera,t,ctx,opening=false){
  const span=widthOf(ctx),evening=i===4;
  streetSky(i,camera,t,ctx,opening);
  ctx.save();ctx.globalAlpha=.24;for(let j=-1;j<6;j++)draw('city-far',j*65+30-camera*.15,63,75,38,ctx);ctx.restore();
  ctx.save();ctx.globalAlpha=evening?.36:.46;for(let j=-1;j<7;j++)draw('city-mid',j*58+24-camera*.32,69,66,32,ctx);ctx.restore();
  // A continuous property boundary anchors the street across the entire camera route.
  const ground=['#718899','#91a7a0','#8f9699','#a49a91','#626573'][i];
  ctx.fillStyle=ground;ctx.fillRect(0,56,span,44);
  ctx.fillStyle=evening?'#858193':'#b7c8c1';ctx.fillRect(0,56,span,.6);
  ctx.save();ctx.globalAlpha=.22;ctx.fillStyle='#193640';for(let row=0;row<4;row++){ctx.fillRect(0,58+row*4,span,.3);for(let wx=Math.floor(camera/12)*12;wx<camera+span+12;wx+=12)ctx.fillRect(wx-camera+(row%2)*6,58+row*4,.3,4)}ctx.restore();
  ctx.save();ctx.globalAlpha=SET.contrast?.10:.34;
  for(let row=0;row<6;row++){const y=74+row*4;ctx.fillStyle=evening?'#354953':'#a5ada7';ctx.fillRect(0,y,span,.35);for(let wx=Math.floor(camera/12)*12;wx<camera+span+12;wx+=12){ctx.fillStyle=evening?'#294052':'#707e82';ctx.fillRect(wx-camera+(row%2)*6,y,.35,4)}}
  ctx.restore();
  // Ground pieces share world coordinates, so they never slide under the actors.
  ctx.save();ctx.globalAlpha=SET.contrast?.08:.14;for(let wx=Math.floor(camera/16)*16;wx<camera+span+16;wx+=16){draw('paving-sidewalk',wx-camera+8,97,16,24,ctx);draw('paving-asphalt',wx-camera+8,112,16,14,ctx)}
  for(const [x,key] of [[58,'manhole'],[304,'drain']])draw('paving-'+key,x-camera,95,10,9,ctx);ctx.restore();
  ctx.fillStyle=evening?'#778184':'#d0d0b9';ctx.fillRect(0,GROUND_TOP-1,span,1);ctx.fillRect(0,97,span,1);ctx.fillStyle=evening?'#253148':'#394954';ctx.fillRect(0,98,span,2);
  const center=landmarkCenter(i);
  const width=landmarkWidths[i];
  const landmark=['station','senac','bookshop','benoit','bahniuk'][i];
  const skylineCamera=camera*.62;
  for(let block=Math.floor((skylineCamera-40)/58);block*58<skylineCamera+span;block++){
   const variant=(block+i+6)%3,key='tower'+variant,height=[66,61,71][variant];
   draw(key,block*58+28-skylineCamera,73,height*SPRITES[key].spriteAspect,height,ctx);
  }
  // Solid masonry behind transparent edges keeps the street continuous.
  ctx.fillStyle='#857f74';ctx.fillRect(0,51,span,22);
  for(let x=Math.floor(camera/30)*30-30;x<camera+span+30;x+=30){
   draw('ref-wall',x-camera+15,73,34,23,ctx);
  }
  const neighbors=['shop0','corner0','street-homeA','shop1','corner1','neighbors','shop2','corner2','street-homeB','ref-house','ref-apartment'];
  let neighborLeft=center+width/2;
  for(let block=1;neighborLeft<camera+span;block++){
   const key=neighbors[(block-1+i*3)%neighbors.length];
   const height=key==='ref-apartment'?64:54;
   const frontage=height*SPRITES[key].spriteAspect;
   if(neighborLeft+frontage>=camera)draw(key,neighborLeft+frontage/2-camera,73,frontage,height,ctx);
   neighborLeft+=frontage;
  }
  let shopLeft=0;
  for(const shop of firstShops[i]){
   const frontage=shopWidth(shop);
   ctx.drawImage(ASSETS[shop],shopLeft-camera,73-shopHeight,frontage,shopHeight);
   shopLeft+=frontage;
  }
  const key='business-'+landmark;
  draw(key,center-camera,73,width,width/(SPRITES[key].spriteAspect||1.65),ctx);
  if(i===0){light(ctx,center-12-camera,65,17,'#ffdf9b',.23);}
  if(i===2){light(ctx,center+10-camera,64,16,'#ffc875',.19);}
  if(i===3){cast(ctx,SPRITES[key],center-camera,75,width,width/(SPRITES[key].spriteAspect||1.65),1.8);}
  if(evening){
   for(const offset of [-16,3,21])light(ctx,center+offset-camera,72,17,'#ffc67e',.23);
  }
  streetLife(i,center-camera,t,ctx);
  if(i===0)draw('ref-sign',center+48-camera,73,9,20,ctx);
  for(const x of (i===0?[176,320]:i===4?[99,246]:[18,235])){draw('street-lamp'+[0,0,1,2,1][i],x-camera,73,9,31,ctx);if(evening)lightSources.push({x:x-camera,y:43,color:'#ffd292'})}
  if(evening||i===2)lightSources.push({x:center+(i===2?11:17)-camera,y:i===2?65:57,color:'#ffc574'});
 }
 function streetLife(i,x,t,ctx){
  const complete=i<(S.progress||0), motion=SET.reduced?0:t;
  const rect=(a,b,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(snap(x+a),b,w,h)};
  ctx.save();
  if(i===0){
   const queueX=complete?48+Math.min(1,motion/38)*26:-55+Math.min(1,motion/26)*38;
   draw('ref-car',x+queueX,86,23,10,ctx);
   for(const cone of [14,20,26])draw('biz-cone',x+cone,80,5,6,ctx);
   for(const a of [-49,-36,-23]){rect(a,93,8,.6,'#ffe5a1');rect(a+7,92,1,2.6,'#ffe5a1');}
   for(const a of [-26,14]){rect(a,54.75,3,1.6,'#204439');rect(a+.45,55,2.1,.55,'#92edb3');rect(a+.3,56.9,2.6,.35,'#7cad80');}
   if(complete){const bx=25;rect(bx,57,15,3.3,'#182735');rect(bx,57,.45,3.3,'#92edb3');ctx.font='bold 1.6px monospace';ctx.textAlign='left';ctx.fillStyle='#eaf5e9';ctx.fillText('FILA ANDANDO',x+bx+1,59.35);}
  }
  if(i===1){
   if(complete){rect(10,35,6.8,4.1,'#593b38');rect(10.45,35.35,5.9,3.4,'#ffdd8d');rect(11.05,36.25,4.4,.4,'#1e7481');rect(11.05,37.2,2.5,.4,'#b06c46');}
  }
  if(i===2){
   if(complete){rect(-21,54,13,12,'#ffd08726');rect(-20,54.5,11,.5,'#ffe9b7');rect(-17.5,62,4.4,2.8,'#e8c98d');rect(-17,62.6,3.3,.35,'#784845');}
  }
  if(i===3){
   const sign=(a,y,width,label)=>{rect(a+.35,y+.4,width,2.9,'#402e2d');rect(a,y,width,2.8,'#872c23');rect(a,y,width,.3,'#d57b60');ctx.fillStyle='#fff0c5';ctx.font='bold 1.75px monospace';ctx.textAlign='center';ctx.fillText(label,x+a+width/2,y+2.15);};
   sign(-28,51,13,'VITRINE');
   rect(98,53,42,20,'#826d61');rect(99,54,40,18,'#b7a18b');rect(100,55,38,16,'#302926');
   const facade=SPRITES['business-benoit'];
   ctx.drawImage(facade,facade.width*.083,facade.height*.18,facade.width*.81,facade.height*.24,snap(x+100),55.7,38,14.7);
   rect(99,70.4,40,1.2,'#6c5446');sign(111,51,16,'EXPOSIÇÃO');
   rect(174,52,38,21,'#8d8072');rect(175,52.6,36,.9,'#b6a896');rect(177,54,32,19,'#2a3540');rect(178,55,30,12.5,'#576571');
   for(let y=57;y<68;y+=1.5){rect(178,y,30,.35,'#2e3c49');rect(178,y+.35,30,.25,'#788994');}
   rect(178,67.8,30,4.1,'#252d36');rect(178,72,30,1,'#6d6457');
   sign(185,51,15,'ENTREGAS');
  }
  if(i===4){
   if(complete){for(const a of [17,23,29]){rect(a,51.8,4.1,1.9,'#28524b');rect(a+.3,52.05,3.5,.48,'#badf9f');}rect(16.7,53.7,17,.6,'#e58c42');}
  }
  ctx.restore();
 }
 function scenery(i,camera,t,ctx=X,opening=false){const l=levels[i],biome=l.biome;lightSources.length=0;if(i>=0){businessScenery(i,camera,t,ctx,opening);return}
  for(let y=0;y<63;y++){const p=y/62*2,j=Math.min(1,Math.floor(p)),a=p-j,A=parseInt(l.sky[j].slice(1),16),B=parseInt(l.sky[j+1].slice(1),16);ctx.fillStyle='#'+[16,8,0].map(s=>Math.round(((A>>s)&255)*(1-a)+((B>>s)&255)*a).toString(16).padStart(2,'0')).join('');ctx.fillRect(0,y,160,1)}
  if(biome===7){ctx.save();ctx.globalAlpha=.8;for(let j=0;j<15;j++)ctx.drawImage(SPRITES.stars,(j*47)%170-6,(j*23)%42,12,12);ctx.restore()}
  if(biome!==2&&biome!==6&&biome!==7){for(let j=0;j<3;j++){const x=((j*79+t*.035-camera*.12)%245+245)%245-35;ctx.save();ctx.globalAlpha=.8;draw('cloud',x,15+j%2*9,26,7,ctx);ctx.restore()}}
  const mountain=l.distant,far=mountain==='mesa'?[[36,46,29],[123,69,48],[209,52,36]]:mountain==='mountain'?[[45,148,45],[203,137,36]]:Array.from({length:mountain==='pine'?11:6},(_,j)=>[j*(mountain==='pine'?23:43)-9,mountain==='pine'?27:36,36+(j*11)%20]);far.forEach(([wx,w,h],j)=>{ctx.save();ctx.globalAlpha=mountain==='pine'?.48:.55;draw(mountain,wx-camera*.18,61,w,h,ctx,j%2!==0);ctx.restore()});
  if(biome===2){for(let j=-1;j<8;j++)draw('mesa',j*42+20-camera*.35,64,50,49,ctx,j%2===0)}
  floor(i,camera,t,ctx);
  if(biome===1){for(let j=0;j<19;j++){ctx.save();ctx.globalAlpha=.6;draw(j%3?'pine':'oak',j*23-20-camera*.6,67,28,40+(j%3)*7,ctx,j%2===0);ctx.restore()}}
  const landmarks=biome===0?[[90,52,48],[247,44,41],[305,37,36]]:biome===4?[[108,47,60],[285,42,54]]:biome===3?[[65,43,54],[119,39,47],[251,54,60],[309,35,44]]:biome===1?[[52,42,57],[247,44,59]]:[[104,54,57],[282,44,48]];
  landmarks.forEach(([wx,w,h])=>{const x=wx-camera;shadow(x,70,w,.5,ctx);draw(l.structure,x,70,w,h,ctx);
   if(biome!==1){ctx.save();ctx.globalAlpha=.65;material(biome===4?12:2,x-8,70,16,4,ctx);ctx.restore();draw('lantern',x-w/2-4,73,5,16,ctx);draw('lantern',x+w/2+4,73,5,16,ctx);for(const lx of [x-w/2-4,x+w/2+4])if(lx>-20&&lx<180)lightSources.push({x:lx,y:60,color:'#ffc26b'})}
   if(biome===0){ctx.fillStyle='#133344';ctx.fillRect(x-12,48,24,5);ctx.fillStyle='#ffdc76';ctx.font='bold 3px monospace';ctx.textAlign='center';ctx.fillText('SENAC',x,52)}
  });
  // Contiguous planted borders anchor the separate sprites to the architecture.
  for(let wx=0;wx<WIDTH;wx+=6){const nearDoor=landmarks.some(([door])=>Math.abs(wx-door)<13);if(nearDoor)continue;const x=wx-camera;if(x< -15||x>175)continue;
   if(biome===0||biome===1){draw('grass',x,72,9,5,ctx,wx%12===0)}
   else if(biome===4&&wx%18===0){draw('rock',x,72,7,4,ctx);draw('grass',x+4,72,5,3,ctx)}
   else if((biome===3||biome===7)&&wx%24===0){draw('rock',x,72,9,5,ctx)}
  }
 }
 function decorations(i){const b=levels[i].biome,nodes=[];
  const add=(key,x,y,w,h)=>nodes.push({key,x,y:i>=0?73:y,w,h,solid:false});
  if(i>=0){
   const garden=[210,202,228,218,76][i];if(i!==1)add('detail-tree',garden,73,i===1?39:25,i===1?33:36);
   add('street-garden',i===4?313:330,73,25,23);
   if(i===1)add('urban-bikes',247,73,21,15);
   if(i===2)add('urban-shelter',190,73,33,25);
   if(i===0)add('urban-recycling',327,73,16,12);
   if(i===1)add('ref-sign',158,73,8,17);
   if(i===4)add('ref-traffic',306,73,6,23);
   for(const [j,x] of [[146],[38,143],[37],[29,151],[115,232]][i].entries()){
    const key=(j?'flowers':'planter')+((i+j)%3);
    add(key,x,73,5*SPRITES[key].spriteAspect,5);
   }
   if(i===3)add('urban-garden',187,73,22,25);
   if(i===0)add('detail-workshop',282,73,58,39);
   if(i===2)add('detail-books',143,75,21,17);
   if(i===4)add('detail-market',235,75,27,24);
   const sets={0:[['cone',69,6,8]],1:[['kiosk',22,11,18]],2:[],3:[],4:[]};
   for(const [key,x,w,h] of sets[i])add('biz-'+key,x,75,w,h);
   return nodes;
  }
  const gardens=b===0?[20,160,211,333]:b===1?[4,74,263,320]:b===3?[12,181,333]:b===4?[22,191,328]:[20,192,327];
  gardens.forEach((x,j)=>{const plant=b===4?'cactus':b===3?'crystal':b===7?'pine':j%2?'pine':'oak';
   add(plant,x,71,plant==='cactus'?17:plant==='crystal'?9:27,plant==='cactus'?36:plant==='crystal'?17:44);
   if(b!==3){add(plant,x+12,70,plant==='cactus'?9:19,plant==='cactus'?23:31);add('grass',x-8,73,13,6);add('grass',x+12,73,12,5)}
   add('rock',x+5,73,7,5);
   if(b===0){add('fern',x-11,73,10,9);add('flowers',x+17,73,6,9)}
   if(b===1){add('fern',x-9,74,13,10);add('mushrooms',x+15,74,7,7)}
   if(b===4)add('flowers',x+15,73,7,11);
  });
  if(b===0){add('statue',144,73,10,17);add('crate',264,73,8,8)}
  if(b===1){add('mushrooms',111,72,6,6);add('fern',203,72,10,8)}
  if(b===3){add('terminal',153,73,8,14);add('crate',135,73,8,8);add('barrel',143,73,5,8)}
  if(b===4){add('statue',73,73,10,17);add('statue',140,73,10,17)}
  if(b===7){add('terminal',68,73,9,15);add('statue',143,73,10,17)}
  for(const x of [3,48,145,230,314]){add(b===4?'rock':'grass',x,99,13,6);add('grass',x+7,99,8,4)}
  if(i===1)return [{key:'forest-tree',x:1,y:76,w:37,h:69},{key:'forest-tree',x:308,y:75,w:41,h:72},...nodes.filter(n=>!['oak','pine','rock'].includes(n.key)),{key:'forest-rock',x:83,y:75,w:16,h:11},{key:'forest-flowers',x:45,y:76,w:12,h:5},{key:'forest-flowers',x:221,y:76,w:13,h:6}];
  if(i===2)return [15,95,207,320].flatMap(x=>[{key:'city-tree',x,y:76,w:12,h:18},{key:'city-cabinet',x:x+12,y:76,w:8,h:10}]);
  return nodes;
 }
 function cameraFor(w,instant=false){
  const view=w.viewWidth||VIEW, limit=Math.max(0,WIDTH-view);
  const subject=[107,88,88,105,174][w.i];
  const hero=w.visual?.x??w.px;
  const dt=w.visual?.dt??40;
  const vx=w.visual?.vx??w.vx??0;
  w.lookAhead=instant?0:lerp(w.lookAhead||0,clamp(vx*4,-6,6),1-Math.exp(-dt/145));
  const follow=hero-view*.44+w.lookAhead;
  const opening=subject-view*.55;
  const weight=!instant&&w.introTicks>0?clamp(w.introTicks/28,0,1):0;
  const target=clamp(lerp(follow,opening,weight),0,limit);
  const old=clamp(w.camera??target,0,limit);
  w.camera=instant||Math.abs(target-old)>view*.47?target:lerp(old,target,1-Math.exp(-dt/98));
  return w.camera;
 }
 const baseMkObs=mkObs;mkObs=function(w,list,keep=[]){if(!w.modular)return baseMkObs(w,list,keep);w.scenery=decorations(w.i);w.ob=[];
 };
 const baseMkEn=mkEn;mkEn=function(w,list){
  baseMkEn(w,list);if(!w.modular)return;
  w.en.forEach((o,j)=>{
   const guard=!!BOSS_ATTACKS[o.t];
   o.x=guard?(P[w.i].t==='m'?226:80+w.i*8):139+j*62;
   if (guard && w.i === 3) o.x = 147;
   o.home=o.x;o.y=guard?(w.i===3?78:82):91;o.y0=o.y;
   o.baseSpeed=.43+(w.i%3)*.08;
   if(guard)o.combat={phase:'patrol',remaining:12,attack:null};
  });
 };
 function onPixel(value){const scale=X.getTransform().a;return Math.round(value*scale)/scale}
 function drawPickup(w,item,t){
  const near=Math.hypot(w.px-item.x,w.py-item.y)<24;
  if(near&&!item.near)item.litAt=t;
  item.near=near;
  shadow(item.x,item.y,10,.65);
  const age=t-item.litAt;
  if(!SET.reduced&&near&&age>=0&&age<16)light(X,item.x,item.y-6,10,'#ffe598',.65*(1-age/16));
  const bob=SET.reduced?0:Math.sin(t/6+item.x)*.6;
  edged(SPRITES[item.key||P[w.i].it],onPixel(item.x-5),onPixel(item.y-12-bob),10,10,.45,SET.contrast?'#fff3be':'#ffe3a1');
 }
 function actor(w,t,outlineOnly=false){
  const {x,y,z}=w.visual||{x:w.px,y:w.py,z:w.z};
  if(!outlineOnly)shadow(x,y,12-z*.45,.65-z*.055);
  const mode=w.motion,moving=mode==='walk'||mode==='run'||mode==='sprint'||(mode==='crouch'&&w.mv),side=w.vw==='s';
  const phase=w.visual?.stride??w.stride;
  const dash=mode==='dash';
  const weight=w.visual?.gaitWeight??w.gaitWeight??Number(moving);
  const landing=(w.visual?.land??w.landTicks??0)/6;
  const action=SET.reduced?(moving?'walk':'idle'):dash?'dash':w.interactTicks&&!moving?'interact':mode==='jump'?'jump':mode==='sprint'?'run':mode==='crouch'?(moving?'walk':'idle'):mode;
  const frame=dash?3:mode==='jump'?(w.vz>0?2:1):moving?1+Math.floor(phase%4):0;
  if(!outlineOnly&&!SET.reduced&&dash){
   X.save();X.lineWidth=.35;X.strokeStyle='#a1e8ff';
   for(let j=0;j<3;j++){
    const behind=4+j*3;
    X.globalAlpha=.51-j*.12;X.beginPath();
    X.moveTo(x-w.dashX*behind,y-z-w.dashY*behind-3-j*2);
    X.lineTo(x-w.dashX*(behind+9),y-z-w.dashY*(behind+9)-3-j*2);X.stroke();
   }
   X.restore();
  }
  if(!outlineOnly&&!SET.reduced&&landing>.05){
   X.save();X.fillStyle='#e6caa0';X.globalAlpha=landing*.38;
   for(const direction of [-1,1])for(let j=0;j<3;j++)X.fillRect(x+direction*(3+(1-landing)*7+j*1.8),y-j*.7,.72,.52);
   X.restore();
  }
  X.save();
  if(w.inv>0&&w.inv<=36&&!SET.reduced&&((t>>2)&1))X.globalAlpha=.45;
  const stepLength=w.visual?.stepLength??w.stepLength??WALK_STEP;
  const crouch=w.visual?.crouch??w.crouch??0;
  const spriteIndex=mode==='jump'?(z>3?4:1):dash?0:crouch>.65?5:moving?Math.floor(phase)%4:-1;
  const depthIndex=mode==='jump'&&z>3?2:dash?Math.floor(phase)%2:-1;
  const sprite=side?movementFrames[w.ch]?.[spriteIndex]:
   depthIndex>=0?depthFrames[w.ch]?.[(w.vw==='b'?3:0)+depthIndex]:null;
  const striding=!side&&!sprite&&(moving||weight>.01)&&!dash&&mode!=='jump';
  const gait=striding&&depthStride(w.ch,w.vw,phase,weight,stepLength,crouch);
  // Always use a complete profile frame, including the first frame after braking.
  const profile=side&&(sprite||idleFrames[w.ch]);
  const im=profile||sprite||gait||heroPose(w.ch,w.vw||'s',frame,action,phase,weight,stepLength,
   (w.gaitX??1)*(side?w.dir:1),w.gaitY??0,!SET.reduced,
   Math.max(w.visual?.crouch??w.crouch??0,SET.reduced?0:.32*Math.sin(Math.PI*landing)));
  X.translate(x,y-z+(im.groundOffset||0));
  if(side&&w.dir<0)X.scale(-1,1);
  const width=HERO_WIDTH,height=HERO_HEIGHT;
  if(outlineOnly){heroOutlines.delete(im);X.globalAlpha=.96;X.drawImage(heroOutline(im),-width/2-.5,-height-.5,width+1,height+1);}
  else {
   X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';
   if(SET.contrast){outlineCache.delete(im);edged(im,-width/2,-height,width,height,.5,'#fff7c7');}
   else X.drawImage(im,-width/2,-height,width,height);
  }
  X.restore();
 }
 function boss(o,t,alpha,world){
  if(o.t==='spike'){if((t>>5)&1)rune(t,o.x,o.y,11,.3);else draw('crystal',o.x,o.y,8,9);return}
  const im=BOSSES[o.t];if(!im)return;
  const c=o.combat,phase=c?.phase,windup=phase==='windup',active=phase==='active',recover=phase==='recover';
  const x=lerp(o.prevX??o.x,o.x,alpha),y=lerp(o.prevY??o.y,o.y,alpha);
  const charge=windup?1-c.remaining/c.attack.pattern.windup:0;
  const step=SET.reduced?0:Math.sin(t*.43)*.65;
  const height=(o.t==='fenix'?31:28)*(windup?1-charge*.085:active?1.045:recover?.96:1);
  const width=height*im.width/im.height;
  shadow(x,y,Math.min(25,width*.75),.5);
  if(windup&&!SET.reduced)light(X,x,y-height*.5,13,'#ffb968',.12+charge*.3);
  X.save();X.translate(onPixel(x),onPixel(y-(phase==='patrol'?Math.abs(step):0)));
  if(o.d<0)X.scale(-1,1);
  if(!SET.reduced){const lean=windup?-.16*charge:active?.16:recover?-.06:step*.025;X.transform(1,0,-lean,1,0,0)}
  X.drawImage(im,-width/2,-height,width,height);
  if(world===0&&x>=67&&x<=142&&!SET.reduced){
   if(!pumpTints.has(im)){const mask=canvas(im.width,im.height),g=mask.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';const rim=g.createLinearGradient(0,0,im.width,0);rim.addColorStop(0,'#83dabb');rim.addColorStop(.42,'#83dabb00');g.fillStyle=rim;g.fillRect(0,0,im.width,im.height);pumpTints.set(im,mask);}
   X.globalCompositeOperation='screen';X.globalAlpha=.35;X.drawImage(pumpTints.get(im),-width/2,-height,width,height);
  }
  X.restore();
  if(windup){
   X.fillStyle='#091120';X.fillRect(x-7,y-height-4,14,2);
   X.fillStyle='#ffdc80';X.fillRect(x-6.5,y-height-3.5,13*charge,1);
  }
  if(active&&!SET.reduced){
   const {attack:a,remaining}=c;
   const p=1-remaining/8;
   const ix=a.pattern.shape==='dash'?x:a.x,iy=a.pattern.shape==='dash'?y:a.y;
   fx(8+Math.min(3,Math.floor(p*4)),ix,iy-3,14+p*13,12+p*9,1-p*.75);
  }
 }
 function ambientEffects(w,t,camera){if(SET.reduced)return;const i=levels[w.i].biome;
  for(let j=0;j<(i===1||i===7?14:6);j++){const x=((j*31+t*.13-camera*.25)%180+180)%180-10,y=(j*17-t*.08+100)%100;if(i===4||i===1)fx(13,x,y,2,3,.6);else fx(8+Math.floor(t/5+j)%4,x,y,1.5,1.5,.6)}
  if([0,4,5].includes(i))for(let j=0;j<3;j++)fx(14+Math.floor(t/4+j)%2,((j*61+t*.45-camera*.3)%190+190)%190-12,16+j*8,5,3,.9);
  if(i===5)for(let j=0;j<12;j++)fx(8+Math.floor(t/5+j)%4,((j*21-camera*.5)%180+180)%180,65+(j%2)*3,4,1,.4);
 }
 function updateStatus(w){
  const hud = $('.city-objective');
  if (!hud) return;
  const [counter, detail, keys] = $('.city-stage-status',hud).children, help=$('#slow-sequence',hud);
  const text = w.objective || P[w.i].obj;
  if (counter.textContent !== text) counter.textContent = text;
  const learning=w.i===0&&w.play&&(w.px<=63||!w.items?.[0]?.g);
  const hint = (w.respawnTicks > 0 ? 'Corações recuperados. Seus objetivos continuam salvos.' : '') ||
    (learning?postoHint(w):w.hint) || P[w.i].obj;
  if (detail.textContent !== hint) detail.textContent = hint;
  const keyboard = w.dashCooldown ? 'Esquiva recarregando' : w.i === 0 && !w.items?.[0]?.g ? 'Setas / WASD para mover' : '';
  keys.classList.toggle('cooldown', !!w.dashCooldown);
  if (keys.textContent !== keyboard) keys.textContent = keyboard;
  help.hidden = !(w.memoryState && w.play);
  const prompt=$('.city-danger',hud),attack=w.play?w.en.find(o=>o.combat?.phase==='windup')?.combat.attack:null;
  if(prompt){
   const warning=attack?bossWarning(attack.pattern):null;
   prompt.hidden=!warning;
   if(warning&&prompt.dataset.kind!==warning.kind){prompt.dataset.kind=warning.kind;prompt.textContent=warning.label;}
  }
 }
 const pumpTints=new WeakMap();
 function sceneLabel(text, x, y, color='#ffe3a3', offset=0) {
  X.save();if(offset)X.translate(offset,0);X.font=`bold ${SET.contrast?4.3:3.3}px monospace`;X.textAlign='center';
  const width=X.measureText(text).width*1.32+6;
  x=clamp(x,width/2+2,widthOf(X)-2-width/2);
  const height=SET.contrast?10:8;
  X.drawImage(SPRITES.plaque,x-width/2,y-height/2-1.2,width,height);
  X.fillStyle=SET.contrast?'#fff6a9':color;X.fillText(text,x,y);X.restore();
 }
 drawScene=function(w,t){const span=widthOf(X);if(!ready){X.clearRect(0,0,span,100);return}renderTime=t;w.viewWidth=span;const camera=cameraFor(w),i=w.i;
  X.save();scenery(i,camera,t);
  groundEffects(w,camera,span);
  X.save();X.translate(-camera,0);w.draw&&w.draw(t);
  if(w.play)w.en.forEach(o=>paintBossZone(X,o));
  const list=(w.scenery||decorations(i)).map(o=>({y:o.y,draw:()=>{if(o.x<camera-50||o.x>camera+span+50)return;draw(o.key,o.x,o.y,o.w,o.h)}}));

  const propKeys={tree:'oak',rock:'rock',rockT:'rock',rockP:'rock',crysB:'crystal',crysP:'violet-crystal',cactus:'cactus',crate:'crate',barrel:'barrel',statue:'statue'};
  w.ob.forEach(o=>{if(!o.collisionOnly)list.push({y:o.y,draw:()=>{shadow(o.x,o.y,9,.35);const key=propKeys[o.n]||'rock',size=key==='oak'?[18,29]:key==='cactus'?[11,24]:key==='statue'?[10,17]:key==='crystal'||key==='violet-crystal'?[10,15]:[10,10];edged(SPRITES[key],o.x-size[0]/2,o.y-size[1],...size,SET.contrast?.85:.4,SET.contrast?'#fff3be':'#152131')}})});
  if(w.tank)list.push(w.tank);
  w.en.forEach(o=>list.push({y:o.y,draw:()=>boss(o,t,w.visual?.enemyAlpha??1,i)}));
  for(const item of w.items||[]){
   if(!item.g)list.push({y:item.y,draw:()=>drawPickup(w,item,t)});
  }
  for(const p of w.beacons||[])list.push({y:p.y,draw:()=>{
   rune(t,p.x,p.y,16,p.on?.9:.25);
   if(p.on)drawFrame('beacon',3,p.x,p.y,18);
   else drawPickup(w,p,t);
  }});
  list.push({y:w.visual?.y??w.py,draw:()=>actor(w,t)});list.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
  w.fx.forEach(f=>{
   if(f.c==='#ff4d6d'&&!SET.reduced){X.save();X.strokeStyle='#ff758b';X.globalAlpha=1-f.t/14;X.lineWidth=.8;X.beginPath();X.ellipse(f.x,f.y,3+f.t,2+f.t*.65,0,0,Math.PI*2);X.stroke();X.restore()}
   fx(8+Math.min(3,Math.floor(f.t/4)),f.x,f.y,10,10,1-f.t/16);
  });
  X.restore();
  // Foreground moves faster than the walk plane, giving real layered parallax.
  const hero=w.visual||{x:w.px,y:w.py,z:w.z};
  let covered=(w.scenery||[]).some(o=>o.y>hero.y&&Math.abs(o.x-hero.x)<o.w*.42&&o.y-o.h<hero.y-hero.z-4);
  covered||=w.en.some(o=>o.y>hero.y&&o.y-hero.y<24&&Math.abs(o.x-hero.x)<11);
  if(i>=0){for(const wx of (i===1?[]:i===0||i===2?[]:[8,170,326])){const x=wx-camera*1.12;if(x<-25||x>span+24)continue;X.save();if(Math.abs(x-(hero.x-camera))<11){covered=true;X.globalAlpha=.52;}draw(wx===170?'ref-planter':'street-lamp'+[0,0,1,2,1][i],x,111,wx===170?24:11,wx===170?22:47);X.restore();}}
  else for(let j=0;j<3;j++){const wx=j*205-17,x=wx-camera*1.18;if(x< -55||x>215)continue;const biome=levels[i].biome,key=biome===3?'lantern':biome===4?'cactus':biome===7?'pine':'oak';X.save();if(Math.abs(x-(w.px-camera))<25)X.globalAlpha=.22;draw(key,x,112,key==='cactus'?20:biome===3?7:39,key==='cactus'?51:biome===3?35:65);X.restore();if(biome!==3)draw('grass',x+12,104,21,9)}
  if(covered&&w.play&&SET.contrast){X.save();X.translate(-camera,0);actor(w,t,true);X.restore();}
  ambientEffects(w,t,camera);finishingLights(w,camera,t);
  if(!SET.reduced){
   const night=i===4;
   X.save();X.globalCompositeOperation='screen';
   const haze=X.createLinearGradient(0,35,0,78);haze.addColorStop(0,'#8bdfff00');haze.addColorStop(.6,night?'#739de512':'#fff3c91a');haze.addColorStop(1,'#8bdfff00');X.fillStyle=haze;X.fillRect(0,35,span,43);
   for(let j=0;j<3;j++){const x=28+j*56-camera*.12+Math.sin(t/60+j)*2;X.fillStyle=night?'#8abfff09':'#ffe4a410';X.beginPath();X.moveTo(x,0);X.lineTo(x+5,0);X.lineTo(x-12,76);X.lineTo(x-30,76);X.fill()}
   X.restore();
   const shade=X.createRadialGradient(span/2,53,span*.25,span/2,53,span*.73);shade.addColorStop(0,'#03102600');shade.addColorStop(1,'#03102640');X.fillStyle=shade;X.fillRect(0,0,span,100);
  }
  X.restore();
  if(w.play){
   w.challengeLabel?.(camera);
   const warning = w.en.find(o=>o.combat?.phase==='windup')?.combat.attack;
   if(warning && warning.x-camera>-5 && warning.x-camera<span+5){
    const cue=bossWarning(warning.pattern);
    sceneLabel(cue.symbol+' '+cue.title,warning.x-camera,warning.y>83?warning.y-9:warning.y+11,'#ffdea6');
   }
  }
  if(w.hp!=null&&!SET.peace){
   X.save();X.imageSmoothingEnabled=false;
   for(let k=0;k<3;k++){
    const icon=k<w.hp?ASSETS.lifeFull:ASSETS.lifeEmpty;
    const x=onPixel(span-21+k*6.4);
    if(SET.contrast)edged(icon,x,4,5.42,5,.28,'#fff3be');
    else X.drawImage(icon,x,4,5.42,5);
   }
   X.restore();
  }
  if(w.cf)for(let j=0;j<20;j++)fx(8+(j%4),(j*31+t*.3)%span,(j*17+t*.2)%100,3,3,.7);
  updateStatus(w);
 };
 cCollect=function(w,k,it,done){
  if(w.i===1||w.i===2)return streetChallenge(w,done);
  let n=0;
  w.px=32;w.spawnX=32;w.items=[];
  // The pump occupies the upper lane. Leave the lower lane free for delivery.
  const tank={x:294,y:86,fw:20,fd:20,collisionOnly:true};
  w.ob.push(tank);
  const distance=196;
  for(let j=0;j<k;j++){
   const x=42+j*distance/Math.max(1,k-1),y=j%2?77:91;
   w.ob=w.ob.filter(o=>Math.abs(o.x-x)>12||Math.abs(o.y-y)>12);
   w.items.push({x,y,g:false,key:it});
  }
  const up=()=>{
   w.objective=n===k?'Entrega • '+Math.floor(delivery*100/30)+'%':'Combustível • '+n+'/'+k;
   const next=w.items.find(p=>!p.g);
   w.hint=next?(next.x<w.px?'← ':'→ ')+'Galão na faixa de '+(next.y<85?'cima':'baixo')+'.':'Fique ao lado ou na frente do tanque azul até completar a entrega.';
  };
  let delivery=0;
  w.hint='';
  if(w.i===0)w.practice=1;
  w.tank=tank;
  tank.draw=()=>{
   X.drawImage(ASSETS.deliveryTank,tank.x-tank.fw,tank.y-tank.fd,40,20);
   gauge(tank.x,tank.y-11,23,n===k?delivery/30:n/k,n===k?'#5fffd7':'#ffb645');
  };
  up();w.draw=()=>{
   if(w.i!==0||!w.play||w.practice===3)return;
   X.fillStyle='#ffe4a0';for(let x=30;x<63;x+=5)X.fillRect(x,95,3,1);
   X.fillStyle='#fff2bd';X.fillRect(53,82,2,13);X.fillRect(53,82,9,3);
  };
  w.restoreItems=(flags)=>{w.items.forEach((o,j)=>o.g=!!flags?.[j]);n=w.items.filter(p=>p.g).length;up();if(n)w.hint=P[w.i].obj;};
  w.tick=()=>{w.items.forEach(o=>{
   if(!o.g&&Math.abs(w.px-o.x)<9&&Math.abs(w.py-o.y)<9){
    o.g=true;n++;citySound('collect');w.fx.push({x:o.x,y:o.y-5,t:0,c:'#ffe09a'});w.happy=30;w.interactTicks=9;up();
    w.checkpoint={x:w.px,y:w.py};
    w.hint=P[w.i].obj;
    saveStage(w);
   }
  });
  if(n===k){
   const dx=Math.abs(w.px-tank.x);
   const inside=!w.z&&!blk(w,w.px,w.py)&&dx<=tank.fw+8&&w.py>=tank.y-12;
   delivery=clamp(delivery+(inside?1:-1),0,30);
   if(delivery===30){citySound('collect');done();return;}
  }
  up();
  };
  w.challengeLabel=camera=>{
   if(n===k&&294-camera<widthOf(X)+8)sceneLabel('ENTREGAR',tank.x-camera,61,'#91eaff');
  };
 };
 function gauge(x,y,width,fraction,color){
  X.save();
  const n=12, step=width/n, amount=n*clamp(fraction,0,1);
  for(let i=0;i<n;i++){
   const left=x-width/2+i*step;
   X.fillStyle='#314960';X.fillRect(left,y,step-.25,2);
   if(i>=amount)continue;
   const size=(step-.25)*Math.min(1,amount-i);
   X.fillStyle=color;X.fillRect(left,y,size,2);
   X.fillStyle='#ffffff75';X.fillRect(left,y,size,.4);
  }
  X.restore();
 }
 function marketCrate(id,x,bottom,size){
  const left=x-size/2;
  X.drawImage(ASSETS.crates,id%2*256+18,Math.floor(id/2)*256,220,103,left+size*.06,bottom-size,size*.88,size*.4);
  X.drawImage(SPRITES.hiddenCrate,left,bottom-size*.67,size,size*.67);
 }
 cMem=function(w,k,done){
  const pads=[{x:112,color:'#ff9dc5',symbol:'●'},{x:144,color:'#ffe699',symbol:'▲'},{x:176,color:'#8cdffa',symbol:'■'},{x:208,color:'#a2e79d',symbol:'◆'}];
  pads.forEach(p=>p.y=81);
  const sequence=[rnd(pads.length)];
  while(sequence.length<k){
   const previous=sequence.at(-1), next=rnd(pads.length-1);
   sequence.push(next>=previous?next+1:next);
  }
  let pos=0,locked=true,standing=-1,elapsed=0,pace=22,delay=0;
  w.px=w.spawnX=159;w.py=w.spawnY=94;cameraFor(w,true);w.lit=-1;
  w.ob=w.ob.filter(o=>o.x<95||o.x>225);w.scenery=w.scenery.filter(o=>o.y<76||o.x<95||o.x>225);
  const updatePace=()=>{pace=w.calm||SET.calm?32:22;};
  const inputHint=()=>{
   w.hint=pos>0&&sequence[pos]===sequence[pos-1]?'Saia da caixa e volte a pisar nela.':'Toque na próxima caixa da sequência. Use a faixa de baixo para passar entre elas.';
  };
  const play=(wait=0)=>{
   locked=true;w.lit=-1;elapsed=0;updatePace();delay=wait;
   w.hint=wait?'Coruja: vamos rever a ordem.' : 'Observe a ordem das caixas.';
  };
  const advance=()=>{
   if(!locked) return;
   if(delay>0){delay--;return}
   if(elapsed===0)w.hint='Observe a ordem das caixas.';
   const frame=elapsed++ - 15;
   if(frame<0)return;
   const index=pos+Math.floor(frame/pace);
   if(index>=(pos<3?3:k)){w.lit=-1;locked=false;inputHint();return}
   w.lit=frame%pace<Math.ceil(pace*.65)?sequence[index]:-1;
  };
  w.challengeLabel=camera=>{
   const first=pos<3, start=first?0:3, total=first?3:5, mid=widthOf(X)/2;
   sceneLabel((first?'RODADA 1/2':'RODADA 2/2')+(locked?' · OBSERVE':' · REPITA'),mid,40);
   X.save();X.textAlign='center';X.font='bold 4px monospace';
   for(let i=0;i<total;i++){
    const x=mid+(i-(total-1)/2)*12, pad=pads[sequence[start+i]];
    const lit=locked&&w.lit>=0&&i===pos-start+Math.floor((elapsed-16)/pace);
    const revealed=i+start<pos||lit;
    if(revealed){
     const id=sequence[start+i];
     marketCrate(id,x,55,11);
     X.fillStyle='#071c36';X.font='bold 2.5px monospace';X.fillText(pad.symbol,x,52);
    }else X.drawImage(SPRITES.hiddenCrate,x-5.5,47.63,11,7.37);
   }
   X.restore();
   if(w.lit>=0)sceneLabel(String(w.lit+1)+' '+pads[w.lit].symbol,pads[w.lit].x-camera,60,pads[w.lit].color);
  };
  const currentPad=()=>pads.findIndex(p=>Math.abs(w.px-p.x)<8&&Math.abs(w.py-84)<4);
  w.memoryState={sequence,pads,advance,
   slow:()=>{w.calm=true;play();},setTempo:()=>{if(locked)play();},get locked(){return locked},get position(){return pos},
   snapshot:()=>({sequence,pos,locked,calm:w.calm}),restore:s=>{
    if(s?.sequence?.length===4&&k===8){w.px=w.spawnX;w.py=w.spawnY;play();return;}
   if(!s||s.sequence?.length!==k||!s.sequence.every(j=>Number.isInteger(j)&&j>=0&&j<pads.length))return;
    sequence.splice(0,k,...s.sequence);pos=clamp(s.pos||0,0,k);w.calm=!!s.calm;standing=currentPad();
    w.objective=`Sequência: ${pos}/${k}`;
    if(s.locked)play();else{locked=false;inputHint();}
   }};
  w.draw=t=>pads.forEach((p,j)=>{
   const lit=w.lit===j, lift=lit&&!SET.reduced?2:0;
   shadow(p.x,86,21,.65);
   if(lit)rune(t,p.x,85,28,1);
   X.save();
   if(lit){X.shadowColor=p.color;X.shadowBlur=16;}
   marketCrate(j,p.x,89-lift,22);
   X.shadowBlur=0;
   X.fillStyle='#071c36';
   X.font='bold 3.6px monospace';
   X.textAlign='center';X.fillText((j+1)+' '+p.symbol,p.x,83.2-lift);X.restore();
  });
  w.tick=()=>{
   const index=currentPad();
   if(index===standing)return;
   standing=index;
   if(index<0||locked)return;
   if(index!==sequence[pos]){
    play(24);
    w.hint='Coruja: vamos rever as caixas que faltam.';
    saveStage(w);
   }else{
    w.fx.push({x:pads[index].x,y:76,t:0,c:'#ffe09a'});w.interactTicks=9;
    citySound('collect');w.objective='Sequência: '+(++pos)+'/'+k;
    if(pos===k){locked=true;done()}else{if(pos===3)play(22);else inputHint();saveStage(w);}
   }
  };w.objective='Sequência: 0/'+k;play();
 };
 const challenges=[
  '', 'Salte as quatro barreiras com J ou Pular. Avance para a direita.',
  'Carregue três zonas em ordem. Acompanhe as plataformas móveis.',
  'Passe pelos portões de cima e de baixo. Pare no vermelho e cruze a linha de chegada.'
 ];
 function streetChallenge(w,done){
  const jump=w.i===1, capture=w.i===2;
  const marks=jump?[82,151,218,288]:capture?[77,171,265]:[110,206,310];
  const lanes=[79,92,79];
  const heights=[2,4,5,6];
  let motion=0;
  const center=j=>marks[j]+(capture&&j===count&&!SET.reduced?Math.sin(motion*.045)*j*(SET.calm?4:8):0);
  const greenTime=()=>SET.calm?76:52-Math.min(count,2)*6;
  w.px=w.spawnX=32;
  w.ob=[];
  w.en=[];

  let count=0,charge=0,clock=0,stopX=null,stopY=0,notice=0,signalIndex=0;
  const colors=['#58ffbf','#ffdc65','#ff6579'];
  const signals=['AVANCE','FREIE','PARE'];
  const safeX=()=>count?marks[count-1]+5:32;
  function update(){
   const target=center(count);
   const direction=w.px>target+10?'←':'→';
   if(jump){
    w.objective='Barreiras • '+count+'/4';
    w.hint=count?'Segure J ou Pular na faixa dourada para superar a altura '+heights[count]+'.':'Avance e segure J ou Pular antes da barreira.';
   }else if(capture){
    w.objective='Zonas concluídas • '+count+'/3';
    w.hint=charge?'Acompanhe a plataforma até completar a carga.':direction+' Zona '+(count+1)+' na faixa de '+(lanes[count]<85?'cima':'baixo')+'.';
   }else{
    w.objective='Percurso · '+clamp(Math.floor((w.px-32)/278*100),0,100)+'%';
    w.hint=notice?'Voltou ao último portão. Espere o verde.':signalIndex===2?'Fique parado até o sinal abrir.':signalIndex===1?'Solte as setas agora!':count===2?'Cruze a chegada à direita.':count?'Passe pela abertura de baixo.':'Passe pela abertura de cima.';
   }
  }
  w.challenge={
   snapshot:()=>({count,charge}),
   restore:data=>{
    count=Number.isInteger(data?.count)?clamp(data.count,0,marks.length-1):0;
    charge=clamp(Number(data?.charge)||0,0,44);
    if(!data){w.px=32;w.py=88;w.checkpoint=null;}
    update();
   }
  };
  function pass(){
   citySound('collect');charge=0;count++;
   w.fx.push({x:w.px,y:w.py-5,t:0,c:colors[0]});
   if(count===marks.length){done();return;}
   w.checkpoint={x:safeX(),y:w.py};
   saveStage(w);
  }
  // Test each crossing at physics frequency, before the gait consumes displacement.
  const railX=()=>marks[count]+(w.py-86)/2.2;
  let crossed=false;
  if(!capture)w.limitX=x=>{
   const target=jump?railX():marks[count];
   if(x<target||crossed)return x;
   if(jump?w.z>=heights[count]:count===2||Math.abs(w.py-lanes[count])<=6){
    crossed=true;
    return x;
   }
   w.dash=0;
   return target-.01;
  };
  w.tick=()=>{
   motion++;
   const target=jump?railX():center(count);
   if(jump){
    if(crossed||w.px>=target){
     if(crossed||w.z>=heights[count])pass();
     else {w.px=target-.01;w.vx=0;w.dash=0;}
    }
   }else if(capture){
    if(!w.z&&Math.hypot((w.px-target)/10,(w.py-lanes[count])/6)<=1){
     if(++charge>=45)pass();
    }else charge=Math.max(0,charge-2);
   }else{
    const green=greenTime();
    clock=(clock+1)%(green+52);
    signalIndex=clock<green?0:clock<green+20?1:2;
    if(notice)notice--;
    if(signalIndex===2){
     if(stopX===null){stopX=w.px;stopY=w.py;}
     if(Math.hypot(w.px-stopX,w.py-stopY)>1){
      w.px=stopX=safeX();stopY=w.py;w.vx=w.vy=0;w.dash=0;notice=32;
     }
    }else{
     stopX=null;
     if(w.px>=target){
      if(crossed||count===2||Math.abs(w.py-lanes[count])<=6){clock=0;signalIndex=0;pass();}
      else {w.px=target-1;w.vx=0;w.dash=0;}
     }
    }
   }
   crossed=false;
   if(w.play)update();
  };
  w.draw=()=>{
   X.save();
   marks.forEach((x,j)=>{
    const active=j===count, color=j<count?colors[0]:active?'#ffb344':'#a3bdd2';
    if(capture){
     const y=lanes[j];x=center(j);
     X.save();
     if(j>count)X.globalAlpha=.62;
     if(active)light(X,x,y,15,'#55ddff',.26+.08*Math.sin(motion*.12));
     X.drawImage(SPRITES.streetPad,x-12,y-6,24,12);
     if(active&&charge){
      X.beginPath();X.ellipse(x,y-.4,10.7,4.6,0,-Math.PI/2,-Math.PI/2+Math.PI*2*charge/45);
      X.strokeStyle='#ffb02e';X.lineWidth=.65;X.stroke();
     }
     X.font='bold 5px monospace';X.textAlign='center';X.fillStyle=j<count?'#83ffc8':active?'#fff':'#bcd6e8';
     X.fillText(j<count?'✓':String(j+1),x,y+1);
     X.restore();
    }else{
     if(jump&&j>=count){
      const h=heights[j];
      // The rail spans the depth of the lane. Both posts stay vertical.
      const rail=ASSETS.hurdle, top=75-h-7;
      for(const sign of [-1,1]){
       const foot=x+sign*5, y=86+sign*11;
       shadow(foot,y,4,.6);
       X.drawImage(rail,sign<0?14:257,39,29,113,foot-1.7,y-5-h,3.4,5+h);
      }
      X.save();X.translate(x-6,top-4.2);X.transform(1,2.2,0,1,0,0);
      X.drawImage(rail,0,0,300,43,0,0,12,6);
      X.restore();
      if(active)for(let d=6;d<=14;d+=4){
       X.strokeStyle='#ffd25c';X.lineWidth=.9;X.beginPath();X.moveTo(x-d,93);X.lineTo(x-d+2,95);X.lineTo(x-d,97);X.stroke();
      }
     }else if(!jump){
      for(let row=0;row<12;row++){
       const y=74+row*2;
       if(j<2&&Math.abs(y+1-lanes[j])<=6)continue;
       for(let col=0;col<2;col++){
        X.fillStyle=(row+col)%2?'#17243a':'#fff5dc';
        X.fillRect(x-2+col*2,y,2,2);
       }
      }
     }
    }
   });
   X.restore();
  };
  w.challengeLabel=camera=>{
   if(capture){
    if(charge>0&&count<3)sceneLabel('ZONA '+(count+1)+' · '+Math.floor(charge*100/45)+'%',center(count)-camera,lanes[count]-30,'#96faff');
    return;
   }
   if(!jump){
    const g=greenTime(),mid=widthOf(X)/2;
    X.save();X.drawImage(ASSETS.signal,mid-17.5,23,35,15);
    const cx=mid+(signalIndex-1)*9,cy=30.5;
    const lens=X.createRadialGradient(cx-1,cy-1,0,cx,cy,3.4);
    lens.addColorStop(0,'#fff');lens.addColorStop(.45,colors[signalIndex]);lens.addColorStop(1,colors[signalIndex]+'99');
    X.fillStyle=lens;X.beginPath();X.arc(cx,cy,3.4,0,Math.PI*2);X.fill();
    const remaining=signalIndex===0?1-clock/g:signalIndex===1?1-(clock-g)/20:1-(clock-g-20)/32;
    X.beginPath();X.arc(cx,cy,3.85,-Math.PI/2,Math.PI*2*remaining-Math.PI/2);
    X.strokeStyle=colors[signalIndex];X.lineWidth=.42;X.stroke();
    X.restore();
    const route=count===2?'CHEGADA →':count?'↓ BAIXO':'↑ CIMA';
    sceneLabel(signals[signalIndex]+' · '+route,mid,43,colors[signalIndex]);
   }else sceneLabel('↑ PULE',marks[count]-camera,50,'#ffc259');
  };
  update();
 }
 cGoal=streetChallenge;
 const previousStage=stage;stage=function(cv,...args){const w=previousStage(cv,...args);w.modular=true;w.bounds={maxX:WIDTH-7};w.biome=levels[w.i].biome;w.camera=0;w.scenery=decorations(w.i);

  w.brain=t=>{

   if(w.i!==0||w.px>63)w.en.forEach(o=>{if(o.combat)bossTick(w,o)});w.memoryState?.advance()};return w;
 };
 function bind(source,im){globalThis.SENAC_BIND_SPRITE(source,im,{x:0,y:0,w:im.width,h:im.height})}
 const movementFrames=[],depthFrames=[],idleFrames=[];
 function motionRow(sheet,row,cuts,depth=false){
  return cuts.slice(0,-1).map((left,col)=>{
   const sprite=extract(sheet,{x:left,y:row*256,w:cuts[col+1]-left,h:256});
   const out=canvas(256,320),g=out.getContext('2d');
   const scale=288/256, width=sprite.width*scale,height=sprite.height*scale;
   const x=(256-width)/2,y=318-height;
   // Alternate the leading foot without reversing the lettering on the shirt.
   if(depth&&col%3===1){
    g.translate(256,0);g.scale(-1,1);
    g.drawImage(sprite,x,y,width,height);
    if(col===1){
     g.setTransform(1,0,0,1,0,0);
     g.drawImage(sprite,sprite.width/2-25,86,50,32,128-25*scale,y+86*scale,50*scale,32*scale);
    }
   }else g.drawImage(sprite,x,y,width,height);
   return out;
  });
 }
 function prepare(){
  for(let row=0;row<4;row++){
   const sheet=ASSETS.idleSheet, cell=sheet.width/4;
   const art=extract(sheet,{x:row*cell,y:0,w:cell,h:sheet.height});
   const out=canvas(256,320),g=out.getContext('2d');
   const scale=270/art.height;
   g.drawImage(art,(256-art.width*scale)/2,318-art.height*scale,art.width*scale,art.height*scale);
   idleFrames[row]=out;
   movementFrames[row]=motionRow(ASSETS.motionSheet,row,[0,315,535,808,1026,1270,1536]);
   depthFrames[row]=motionRow(ASSETS.depthSheet,row,[0,285,525,765,1005,1250,1536],true);
  }
  SPRITES.streetPad=whole('streetPad',360,144);
  SPRITES.plaque=extract(ASSETS.challengeUI,{x:5,y:110,w:1245,h:390},480,144);
  SPRITES.slot=extract(ASSETS.challengeUI,{x:15,y:630,w:530,h:510},128,128);
  SPRITES.hiddenCrate=extract(ASSETS.challengeUI,{x:570,y:630,w:680,h:520},128,128);
  ['tower','shop','planter','corner','flowers'].forEach((group,row)=>{
   for(let column=0;column<3;column++)SPRITES[group+column]=cell('neighborhood',row*3+column,3,5);
  });
  for(const item of CITY_PICKUPS)SPRITES[item.key]=ASSETS[item.key];
  for(let j=0;j<3;j++)SPRITES['street-lamp'+j]=cell('streetLamps',j,3,1,96,256);
  ['sidewalk','asphalt','manhole','drain'].forEach((key,j)=>SPRITES['paving-'+key]=cell('paving',j,2,2,64,64,false));
  const ref=ASSETS.referenceStreet,refRows=[0,.365,.67,1];
  ['apartment','paper','house','wall','fence','traffic','car','planter','sign'].forEach((key,j)=>{const row=Math.floor(j/3);SPRITES['ref-'+key]=extract(ref,{x:j%3*ref.width/3,y:refRows[row]*ref.height,w:ref.width/3,h:(refRows[row+1]-refRows[row])*ref.height},192,192)});
  ['shelter','bikes','recycling','garden'].forEach((key,j)=>SPRITES['urban-'+key]=cell('urbanDetails',j,2,2,192,192));
  const streetFill=ASSETS.streetFill;
  [['homeA',0,0,.5,.6],['homeB',.5,0,.5,.6],['gate',0,.6,.55,.4],['garden',.55,.6,.45,.4]].forEach(([key,x,y,w,h])=>SPRITES['street-'+key]=extract(streetFill,{x:x*streetFill.width,y:y*streetFill.height,w:w*streetFill.width,h:h*streetFill.height},256,256));
  ['workshop','campus','books','furniture','market','tree'].forEach((key,j)=>SPRITES['detail-'+key]=cell('detailSets',j,2,3,192,192));
  SPRITES.neighbors=cell('business-streets',7,2,4,384,256);
  const streetAtlas=ASSETS['business-streets'];
  ['pumpRed','pumpYellow','canopy','price','bookshelf','table','chairs','books','fruit','cart','bread','boxes','kiosk','bench','flowers','cone'].forEach((key,j)=>SPRITES['biz-'+key]=cell('business-props',j,4,4,128,128,true));
  SPRITES['business-senac']=whole('senacFront');
  ['station','bookshop','benoit','bahniuk'].forEach((key,index)=>{
   SPRITES['business-'+key]=cell('facades',index,2,2);
  });
  const cityRows=[0,.325,.51,.75,1],city=ASSETS.cityDepth;
  ['building0','building1','building2','building3','far','mid','cloud','roofs','lamp','bench','tree','shelter','tank','antenna','car','cabinet'].forEach((key,j)=>{const row=Math.floor(j/4);SPRITES['city-'+key]=extract(city,{x:j%4*city.width/4,y:cityRows[row]*city.height,w:city.width/4,h:(cityRows[row+1]-cityRows[row])*city.height})});
  ['tree','tree2','canopyL','canopyR','far','ridge','line','cloud','hedge','log','rock','sign','soil','ledge','flowers','vines'].forEach((key,j)=>SPRITES['forest-'+key]=cell('forestDepth',j,4,4));
  // Keep complete equal cells: independent trimming would make animation frames wobble.
  [['natureAnimation',['fern','mushrooms','lantern','flowers']],['interactiveAnimation',['beacon','terminal','chest','gear']]].forEach(([sheet,names])=>names.forEach((key,row)=>{
    const size=key==='chest'?128:64;
    animated[key]=Array.from({length:4},(_,f)=>cell(sheet,row*4+f,4,4,size,size,false));
  }));
  const dimensions={oak:[48,64],cactus:[32,64],mesa:[64,48],mountain:[96,48],cloud:[64,16],pine:[32,64],workshop:[48,48],temple:[48,64],laboratory:[48,48],bookshelf:[32,48],portal:[32,48],lantern:[16,48],grass:[32,16],rock:[32,24],crystal:[24,40]};
  objects.forEach(key=>SPRITES[key]=whole(key,...dimensions[key]));
  [['crate',2,24,24],['barrel',3,16,24],['statue',7,24,40],['violet-crystal',6,24,40],['fern',9,32,24],['mushrooms',13,24,24],['flowers',4,24,32],['terminal',10,24,40]].forEach(([key,id,w,h])=>SPRITES[key]=cell('legacyProps',id,4,4,w,h));
  [['heart',4],['gem',5],['key',6],['scroll',7]].forEach(([key,id])=>SPRITES[key]=cell('icons',id,4,2,64,64));
  for(let j=0;j<16;j++){TILES.push(cell('terrain',j,4,4,32,32,false));FX.push(cell('effects',j,4,4,24,24,false))}
  SPRITES.stars=canvas(32,32);const starContext=SPRITES.stars.getContext('2d');starContext.drawImage(TILES[15],0,0);const stars=starContext.getImageData(0,0,32,32);for(let p=0;p<stars.data.length;p+=4)if(Math.max(stars.data[p],stars.data[p+1],stars.data[p+2])<120)stars.data[p+3]=0;starContext.putImageData(stars,0,0);
  P.forEach(({boss:key},j)=>{
   const row=Math.floor(j/2),top=[.23,.478,.74][row],bottom=[.47,.732,.99][row];
   const im=BOSSES[key]=extract(streetAtlas,{x:(j%2)*streetAtlas.width/2,y:top*streetAtlas.height,w:streetAtlas.width/2,h:(bottom-top)*streetAtlas.height});
   bind(SPR[key+'0'],im);bind(SPR[key+'1'],im);
  });
  Object.entries({tree:'oak',rock:'rock',rockP:'rock',rockT:'rock',crysB:'crystal',crysP:'violet-crystal',crate:'crate',barrel:'barrel',cactus:'cactus',statue:'statue',heart:'heart',gemB:'gem',key:'key',scroll:'scroll'}).forEach(([key,value])=>bind(SPR[key],SPRITES[value]));
  const bossList=$('#ar .lg');if(bossList)bossList.innerHTML=P.map((p,i)=>{if(i===2||i===4)return '';const cv=canvas(112,112),ctx=cv.getContext('2d'),im=BOSSES[p.boss],scale=112/Math.max(im.width,im.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(im,(112-im.width*scale)/2,112-im.height*scale,im.width*scale,im.height*scale);return '<li><img src="'+cv.toDataURL()+'" alt=""><span>'+BOSS[p.boss].name+'<small>'+levels[i].skill+'</small></span></li>'}).join('');side();
 }
 levels.forEach((l,i)=>{
  const phase=P[i], guard=BOSS[phase.boss];
  phase.n=l.name;phase.it=CITY_PICKUPS[i].key;
  phase.obj=challenges[i]||(i===0?'Reúna '+phase.k+' galões e complete a entrega no tanque azul à direita.':'Repita duas sequências de caixas, primeiro três e depois cinco.');
  phase.i='{nome}, sua próxima missão é '+l.name+'.';
  WORLD_STYLE[i].tip=phase.obj;
  WORLD_STYLE[i].label='SENAC · '+l.skill.toUpperCase();
  if(i===2||i===4){
   phase.en=[];l.boss=null;
   QS[i].boss=null;
   QS[i].q=QS[i].q.replace(/^[^.?!]+[.]\s*/, '');
   return;
  }
  QS[i].q=QS[i].q.replace(guard.name,l.boss);
  guard.name=l.boss;guard.t=l.skill;
 });
 function facade(i,cv){
  const g=cv.getContext('2d'), key=['station','senac','bookshop','benoit','bahniuk'][i], im=SPRITES['business-'+key];
  const scale=Math.min(202/im.width,109/im.height),w=Math.round(im.width*scale),h=Math.round(im.height*scale);
  g.imageSmoothingEnabled=false;
  g.clearRect(0,0,cv.width,cv.height);
  if(!cv.classList.contains('street-facade')){g.fillStyle=streetSkies[i][0];g.fillRect(0,0,cv.width,cv.height);}
  if(cv.classList.contains('street-facade')){
   g.save();
   g.globalAlpha=.23;
   draw('city-far',112,116,224,53,g);
   g.restore();
   draw(i%2?'city-tree':'street-lamp0',10,118,i%2?24:9,i%2?33:43,g);
  }
  g.fillStyle='#4e5865';g.fillRect(0,117,cv.width,19);g.fillStyle='#9fa8a4';g.fillRect(0,117,cv.width,3);
  g.fillStyle='#e7d9a7';g.fillRect(0,131,43,2);g.fillRect(112,131,43,2);
  g.drawImage(im,(cv.width-w)>>1,117-h,w,h);
  if(i<(S.progress||0)){
   if(i===0){g.fillStyle='#eecc75';for(let x=36;x<189;x+=22){g.fillRect(x,125,14,2);g.fillRect(x+12,123,2,6);}}
   if(i===1){g.fillStyle='#ffdc8d';g.fillRect(103,96,19,10);g.fillStyle='#407987';g.fillRect(107,99,11,1);g.fillRect(107,102,8,1);}
   if(i===2)draw('biz-books',133,126,16,13,g);
   if(i===3)draw('biz-table',115,128,21,16,g);
   if(i===4){for(let j=0;j<2;j++){g.fillStyle='#d89964';g.fillRect(123+j*16,103,11,13);g.fillStyle='#ffdfaa';g.fillRect(125+j*16,109,7,2);}}
  }
 }
 globalThis.SENAC_MODULAR_DEBUG={facade,landmarkCenter,width:WIDTH,viewport:VIEW,levels,terrain:TILES,bosses:BOSSES,objects:SPRITES,animated,cameraFor,render:scenery,sky:streetSky};
 globalThis.SENAC_WORLD_ART_READY=Promise.all(Object.entries(manifest).map(([key,url])=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{ASSETS[key]=im;resolve()};im.onerror=()=>reject(Error('Falha ao carregar '+url));im.src=url}))).then(()=>{prepare();ready=true;globalThis.SENAC_ART_REPORT={renderer:'modular',worlds:levels.length,bosses:Object.keys(BOSSES).length,individualObjects:objects.length,tiles:16,width:WIDTH,viewport:VIEW,backgroundImages:0,files:Object.values(manifest)};document.body.classList.add('modular-art');loading.remove();document.querySelectorAll('canvas.logo').forEach(paintLogo);if(document.body.classList.contains('splash'))splash();return true}).catch(error=>{console.error(error);loading.innerHTML='<strong>Falha ao carregar as peças</strong><span>'+esc(error.message)+'</span><button class="btn" id="retry-art">Tentar novamente</button>';$('#retry-art').onclick=()=>location.reload();return false});
})();
