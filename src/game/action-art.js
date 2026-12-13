/* Street characters remain available independently of the former work missions. */
function paintAna(ctx,x,y,scale,mood=0) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const px=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  px(-4,-19,8,10,'#2e253a');px(-5,-17,10,9,'#342943');px(-3,-17,6,6,'#cd905f');
  px(-3,-18,5,2,'#342943');px(-3,-15,1,1,'#282437');px(2,-15,1,1,'#282437');
  if(mood===2){px(-2,-13,4,1,'#f8cf98');px(-1,-12,2,1,'#ac5245');}
  else if(mood===3){px(-2,-12,1,1,'#7f463e');px(-1,-13,3,1,'#7f463e');}
  else px(-1,-13,2,1,'#9a594b');
  px(-4,-11,8,7,'#517f86');px(-2,-11,3,1,'#e2cc99');px(3,-10,2,7,'#b58a66');
  px(-5,-8,1,5,'#cd905f');px(-3,-4,3,3,'#324456');px(1,-4,3,3,'#324456');
  px(-4,-1,4,1,'#312f3d');px(1,-1,4,1,'#312f3d');ctx.restore();
}

/* Align the atlas poses by the torso and soles before animating them. */
const heroPoses=new Map();
const heroTransitions=new Map();
SENAC_HERO_ART_READY.then(()=>{heroPoses.clear();heroTransitions.clear();});

function poseCanvas(){
  const cv=document.createElement('canvas');
  cv.width=256;cv.height=320;
  return cv;
}

function alignedHeroPose(index,direction,frame){
  const key=[index,direction,frame].join('/');
  if(heroPoses.has(key))return heroPoses.get(key);
  const raw=poseCanvas(),ctx=raw.getContext('2d');
  ctx.drawImage(chFrame(CH[index],direction,frame,0),32,32,192,288);
  const pixels=ctx.getImageData(0,0,256,320).data;
  let top=320,bottom=-1;
  for(let y=0;y<320;y++)for(let x=0;x<256;x++){
    if(pixels[(y*256+x)*4+3]<128)continue;
    top=Math.min(top,y);bottom=y;break;
  }
  if(bottom<top)return raw;
  let centerSum=0,rows=0;
  const height=bottom-top+1;
  for(let y=top+Math.floor(height*.18);y<=top+height*.32;y++){
    let left=256,right=-1;
    for(let x=0;x<256;x++)if(pixels[(y*256+x)*4+3]>=128){
      left=Math.min(left,x);right=x;
    }
    if(right>=left){centerSum+=(left+right)/2;rows++;}
  }
  const anchor=rows?centerSum/rows:128;
  const aligned=poseCanvas(),g=aligned.getContext('2d');
  g.drawImage(raw,Math.round(128-anchor),318-bottom);
  heroPoses.set(key,aligned);
  return aligned;
}

// Follow the transparent gap between the shoes, which is off-center in
// several profile poses. Split the artwork once, before moving either leg.
const legLayers=new WeakMap();
function walkingLegs(source){
  if(legLayers.has(source))return legLayers.get(source);
  const hip=211,height=source.height-hip;
  const data=source.getContext('2d').getImageData(0,hip,256,height);
  const left=poseCanvas(),right=poseCanvas(),a=left.getContext('2d'),b=right.getContext('2d');
  let split=128;
  for(let y=0;y<height;y++){
    const runs=[];
    for(let x=0;x<256;x++){
      if(data.data[(y*256+x)*4+3]<32)continue;
      const start=x;
      while(x+1<256&&data.data[(y*256+x+1)*4+3]>=32)x++;
      if(x-start>=2)runs.push([start,x]);
    }
    if(runs.length>=2){
      const nearest=runs.slice(1).map(([start],j)=>(runs[j][1]+start)/2)
        .reduce((best,mid)=>Math.abs(mid-split)<Math.abs(best-split)?mid:best);
      split=Math.round(nearest);
    }else if(y<height*.48&&runs.length){
      split=Math.round((runs[0][0]+runs[0][1])/2);
    }
    a.drawImage(source,0,hip+y,split,1,0,hip+y,split,1);
    b.drawImage(source,split,hip+y,256-split,1,split,hip+y,256-split,1);
  }
  const layers=[left,right].map(image=>{
    const pixels=image.getContext('2d').getImageData(0,hip,256,height).data;
    let i=pixels.length-1;
    while(i>=3&&pixels[i]<128)i-=4;
    return {image,length:Math.max(1,Math.floor(i/(256*4)))};
  });legLayers.set(source,layers);return layers;
}

function heroPose(index,direction,frame,action,phase=0,weight=1,stepLength=action==='run'?RUN_STEP:WALK_STEP,
  dx=direction==='s'?1:0,dy=direction==='f'?1:direction==='b'?-1:0,lean=true,bend=0){
  const walking=action==='walk'||action==='run'||(action==='idle'&&weight>.01);
  if(!walking&&!bend)return alignedHeroPose(index,direction,action==='jump'||action==='dash'?1:0);
  const key=index+'/'+direction;
  let pose=heroTransitions.get(key);
  if(!pose){pose=poseCanvas();heroTransitions.set(key,pose);}
  const g=pose.getContext('2d');
  g.clearRect(0,0,256,320);
  const cycle=((phase%4)+4)%4;
  const side=direction==='s',source=alignedHeroPose(index,direction,side&&walking?1:0);
  const hip=211,sole=318,legs=walkingLegs(source);
  const run=clamp((stepLength-WALK_STEP)/(RUN_STEP-WALK_STEP),0,1);
  // Each half-cycle covers one step. Only the recovering shoe lifts.
  const feet=legs.map((leg,i)=>{
    const t=(cycle/2+1-i)%2,u=t-1;
    const along=weight*Math.min(stepLength,5.7)*(t>1?-.5+u*u*(3-2*u):.5-t);
    const lift=t>1?weight*Math.sin(Math.PI*u)**2*(.9+.5*run):0;
    return {x:along*dx*256/HERO_WIDTH+(side?(i?-32:32):0),
      y:(along*dy*.42-lift)*320/HERO_HEIGHT};
  });
  // Normalize to the lowest sole for the pose canvas and restore its
  // world position in the scene, including when walking in depth.
  const offset=Math.max(feet[0].y,feet[1].y);
  pose.groundOffset=offset*HERO_HEIGHT/320;
  // Move the hips and flex each knee while the supporting sole stays planted.
  const drop=34*bend+(lean?5*weight*Math.cos(cycle*Math.PI)**2:0);
  g.save();g.translate(0,-offset);
  legs.forEach(({image,length},i)=>{
    const ankleX=feet[i].x, ankleY=sole+feet[i].y;
    const kneeX=ankleX*.5+bend*(side?16:i?11:-11);
    const kneeY=(hip+drop+ankleY)*.5, half=length/2;
    g.save();g.translate(0,hip+drop);
    g.transform(1,0,kneeX/half,(kneeY-hip-drop)/half,0,0);
    g.drawImage(image,0,hip,256,half,0,0,256,half);g.restore();
    g.save();g.translate(kneeX,kneeY);
    g.transform(1,0,(ankleX-kneeX)/half,(ankleY-kneeY)/half,0,0);
    g.drawImage(image,0,hip+half,256,half+2,0,0,256,half+2);g.restore();
  });
  g.translate(0,hip+drop);
  if(lean)g.transform(1,0,-.075*run*dx-(side?.08*bend:0),1-.025*run*Math.abs(dy),0,0);
  g.drawImage(source,0,0,256,hip,0,-hip,256,hip);
  g.restore();
  if(weight<1&&!bend){
    g.save();g.globalCompositeOperation='destination-in';g.globalAlpha=weight;g.fillRect(0,0,256,320);
    g.globalCompositeOperation='lighter';g.globalAlpha=1-weight;
    g.drawImage(alignedHeroPose(index,direction,0),0,0);g.restore();
  }
  return pose;
}

// Keep hands separate from trousers in front and rear views. The two male
// rear views have one raised sole, so use the planted leg for both sides.
function depthStride(index,direction,phase,weight,stepLength,bend){
  const source=alignedHeroPose(index,direction,0),rear=direction==='b';
  const key='depth/'+index+'/'+direction;
  let pose=heroTransitions.get(key);
  if(!pose){pose=poseCanvas();heroTransitions.set(key,pose)}
  const g=pose.getContext('2d');
  g.clearRect(0,0,256,320);
  const wave=Math.cos(phase*Math.PI/2)*weight;
  const run=clamp((stepLength-WALK_STEP)/(RUN_STEP-WALK_STEP),0,1);
  const hip=rear?218:224, drop=weight*(4*wave*wave-2)+bend*31;
  const half=[37,42,35,35][index];
  const sway=wave*(2+run);
  const mirror=rear&&index<2;
  for(const sign of [-1,1]){
    const stride=wave*sign*(rear?-1:1);
    const lift=Math.max(0,-stride)*(19+run*17);
    const sx=sign<0||mirror?128-half:128;
    const bottom=mirror?307:318;
    g.save();
    g.translate(128+sway,hip+drop);
    if(sign>0&&mirror)g.scale(-1,1);
    g.transform(1,0,(sign>0&&mirror?1:-1)*sway/94,1,0,0);
    const scale=(320-hip-drop-lift)/(bottom-hip+2);
    g.scale(1,scale);
    const split=mirror?124:128;
    const start=sign<0||mirror?128-half:split;
    const end=sign<0||mirror?split:128+half;
    g.drawImage(source,sx,hip-2,half,31,sx-128,-2,half,31);
    const left=sign<0||mirror?62:start,right=sign<0||mirror?end:194;
    g.drawImage(source,left,hip+28,right-left,bottom-hip-28,left-128,28,right-left,bottom-hip-28);
    g.restore();
  }
  g.save();g.translate(sway,drop);
  // Draw the central torso and head, then swing each arm from its shoulder.
  g.drawImage(source,0,0,256,166,0,0,256,166);
  g.drawImage(source,128-half,166,half*2,hip-166,128-half,166,half*2,hip-166);
  for(const sign of [-1,1]){
    const sx=sign<0?50:128+half;
    const advance=Math.max(0,wave*sign);
    const height=84-advance*(18+run*16);
    g.save();g.translate(sx,165);
    g.transform(1,0,-sign*advance*.1,1,0,0);
    g.drawImage(source,sx,165,78-half,84,0,0,78-half,height);
    g.restore();
  }
  g.restore();
  return pose;
}
