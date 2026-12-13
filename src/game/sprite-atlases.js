/* Real PNG sprite atlas; the original art remains available while loading. */
(()=>{
 const atlas=new Image(),regions=new WeakMap(),heroRegions=new WeakMap(),nativeDraw=CanvasRenderingContext2D.prototype.drawImage;
 const heroSheets=new Map();
 let ready=false;
 const externalRegions=new WeakMap();
 globalThis.SENAC_BIND_SPRITE=(source,image,rect)=>externalRegions.set(source,{image,rect});
 function region(source,col,row){regions.set(source,{col,row})}
 CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
  const external=externalRegions.get(source);
  if(external&&(args.length===2||args.length===4)){const r=external.rect;return nativeDraw.call(this,external.image,r.x,r.y,r.w,r.h,args[0],args[1],args.length===4?args[2]:source.width,args.length===4?args[3]:source.height)}
  const hero=heroRegions.get(source);
  const sheet=hero&&heroSheets.get(hero.id);
  if(sheet&&(args.length===2||args.length===4)){
   const art=globalThis.SENAC_PIXEL_HEROES?sheet.pixel:sheet.image,[x,y]=args;
   return nativeDraw.call(this,art,sheet.centers[hero.col]-sheet.width/2,sheet.y,sheet.width,sheet.height,x,y,args.length===4?args[2]:source.width,args.length===4?args[3]:source.height);
  }
  const rect=regions.get(source);
  if(!ready||!rect||args.length!==2&&args.length!==4)return nativeDraw.call(this,source,...args);
  const cellW=atlas.naturalWidth/4,cellH=atlas.naturalHeight/4;
  const [x,y]=args,w=args.length===4?args[2]:source.width,h=args.length===4?args[3]:source.height;
  return nativeDraw.call(this,atlas,rect.col*cellW,rect.row*cellH,cellW,cellH,x,y,w,h);
 };
 atlas.onload=()=>{
  [['slime0',0,1],['slime1',0,1],['bat0',1,1],['bat1',1,1],['relogio0',2,1],['relogio1',2,1],['drone0',3,1],['drone1',3,1],['ia0',3,1],['ia1',3,1],['tree',0,2],['crysB',1,2],['crate',2,2],['crysP',3,2],['gemB',0,3],['key',1,3],['scroll',2,3],['heart',3,3]].forEach(([key,c,r])=>{if(SPR[key])region(SPR[key],c,r)});
  ready=true;
 };
 atlas.onerror=()=>console.warn('Não foi possível carregar assets/sprites/adventure-atlas.png.');
 atlas.src='assets/sprites/adventure-atlas.png';
 const originalFrame=chFrame;
 chFrame=function(ch,v,fr,ex){
  const sprite=originalFrame(ch,v,fr,ex),walk=fr>=1&&fr<=4;
  const col=v==='b'?5:v==='s'?(walk?4:3):(walk?(fr%2?1:2):0);
  heroRegions.set(sprite,{id:ch.id,col});
  return sprite;
 };
 async function loadHeroSheet(file, ids){
  const image=new Image();image.src=file;
  try{await image.decode()}catch{console.warn('Falha ao carregar '+file);return false}
  const pixel=document.createElement('canvas');
  pixel.width=image.naturalWidth;pixel.height=image.naturalHeight;
  const ctx=pixel.getContext('2d');
  ctx.drawImage(image,0,0);
  const width=184,height=pixel.height/ids.length;
  const centers=[167,406,644,884,1122,1367];
  ids.forEach((id,row)=>id && heroSheets.set(id,{image,pixel,width,height,centers,y:row*height}));
  return true;
 }
 globalThis.SENAC_HERO_ART_READY=loadHeroSheet('assets/sprites/team-blue.png',['adrian','marco-antonio','nina','eliane']);
 const sidePortrait=$('#sh');if(sidePortrait){sidePortrait.width=144;sidePortrait.height=216;const sideContext=sidePortrait.getContext('2d');sideContext.setTransform(12,0,0,12,0,0);sideContext.imageSmoothingEnabled=false}
})();
