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
 const fallback=chFrame,frames=new Map();
 chFrame=function(character,view,frame,expression){
  return frames.get([character.id,view,frame%6].join('/'))||fallback(character,view,frame,expression);
 };
 globalThis.SENAC_HERO_ART_READY=(async()=>{
  const sheet=new Image();sheet.src='assets/sprites/belena-miscovicz.png';await sheet.decode();
  ['belena','miscovicz'].forEach((id,hero)=>['f','s','b'].forEach((view,direction)=>{
   for(let f=0;f<6;f++){
    const cell=document.createElement('canvas');cell.width=256;cell.height=320;
    cell.getContext('2d').drawImage(sheet,f*256,(hero*3+direction)*320,256,320,0,0,256,320);
    // Use the opaque silhouette, rather than the padded cell, to set standing height.
    const ctx=cell.getContext('2d'),data=ctx.getImageData(0,0,256,320).data;
    let left=256,top=320,right=-1,bottom=-1;
    for(let y=0;y<320;y++)for(let x=0;x<256;x++){
     if(data[(y*256+x)*4+3]<96)continue;
     left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const width=right-left+1,height=bottom-top+1;
    if(!width||height<=0)throw Error('Pose vazia: '+id);
    const targetHeight=f===5?238:278;
    const scale=Math.min(targetHeight/height,256/width);
    const pose=document.createElement('canvas');pose.width=256;pose.height=320;
    const out=pose.getContext('2d');out.imageSmoothingEnabled=false;
    out.drawImage(cell,left,top,width,height,Math.round((256-width*scale)/2),318-Math.round(height*scale),Math.round(width*scale),Math.round(height*scale));
    frames.set([id,view,f].join('/'),pose);
   }
  }));
  const walk=new Image();
  walk.src='assets/sprites/illustrated-walk.png';
  await walk.decode();
  ['belena','miscovicz'].forEach((id,hero)=>{
   const character=CH.find(entry=>entry.id===id);
   if(!character)return;
   character.walkFrames={};
   ['f','s','b'].forEach((view,direction)=>{
    character.walkFrames[view]=Array.from({length:4},(_,frame)=>{
     const pose=document.createElement('canvas');pose.width=256;pose.height=320;
     pose.getContext('2d').drawImage(walk,frame*256,(hero*3+direction)*320,256,320,0,0,256,320);
     return pose;
    });
   });
  });
  return true;
 })();
 const sidePortrait=$('#sh');if(sidePortrait){sidePortrait.width=144;sidePortrait.height=216;const sideContext=sidePortrait.getContext('2d');sideContext.setTransform(12,0,0,12,0,0);sideContext.imageSmoothingEnabled=false}
})();
