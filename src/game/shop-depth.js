// The room atlas supplies the walls and counters. These loose sprites sit in front of it.
const roomDisplays={
  0:['biz-boxes','biz-cart'],1:['sacks','pallet'],2:['biz-boxes','biz-bread'],
  4:['biz-fruit','biz-cart'],5:['biz-bookshelf','biz-books'],9:['biz-boxes','biz-fruit'],
  10:['bottles','bottles'],11:['biz-bookshelf','biz-books'],13:['urban-recycling','biz-boxes'],
  14:['biz-boxes','pallet'],15:['biz-table','biz-chairs'],16:['biz-boxes','pallet'],
  17:['bottles','biz-boxes'],18:['biz-bread','biz-cart']
};
const roomSpriteCache=new Map();
function roomSprite(key,variant=0,frame=0){
  const id=[key,variant,frame].join('/');
  if(roomSpriteCache.has(id))return roomSpriteCache.get(id);
  const sheet=document.createElement('canvas');sheet.width=24;sheet.height=28;
  const g=sheet.getContext('2d');
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const ink='#283348',wood='#946343',gold='#dfa859',cream='#f7d891';
  if(key==='npc'){
    const skin=['#b97655','#e3aa80','#9e634c'][variant%3];
    const shirt=['#397f8a','#bb654e','#69854c','#735c86'][variant%4];
    const hand=[0,1,3,1][frame],book=variant===5,perfume=variant===10;
    r(8,24,4,4,ink);r(14,24,4,4,ink);r(7,26,5,2,'#473d42');r(14,26,5,2,'#473d42');
    r(8,19,10,6,'#425368');r(7,10,12,11,ink);r(8,10,10,10,shirt);
    r(9,2,8,8,skin);r(8,1,9,3,ink);r(8,3,2,5,ink);r(16,5,1,1,ink);
    r(11,9,4,2,skin);r(8,12,2,4,'#ddd1a1');r(10,15,6,5,'#ddd1a1');
    r(6,12,3,6,shirt);r(7,17-hand,5,2,skin);r(17,11,3,5,shirt);
    r(18,14-hand,3,3,skin);
    if(book){r(11,13-hand,9,4,ink);r(12,13-hand,3,3,cream);r(16,12-hand,3,4,'#f1e5c8')}
    else if(perfume){r(18,10-hand,3,4,'#cc88a1');r(19,9-hand,1,1,gold);r(9,14,3,3,'#7fb8aa')}
    else {r(12,12-hand,7,5,wood);r(13,12-hand,5,4,gold);r(15,12-hand,1,2,cream)}
  }else if(key==='bottles'){
    for(const [x,y] of [[2,14],[9,10],[16,13]]){r(x,y,5,8,'#814f73');r(x+1,y-2,3,2,gold);r(x+1,y+2,2,3,'#f7c5ce')}
    r(0,22,24,2,cream);r(1,24,22,3,wood)
  }else{
    if(key==='sacks'){for(const [x,y] of [[1,14],[12,14],[7,6]]){r(x,y+2,10,8,wood);r(x+1,y+2,8,6,gold);r(x+3,y,4,2,cream);r(x+2,y+5,6,1,wood)}}
    for(let y=22;y<27;y+=3){r(0,y,24,2,wood);r(1,y,22,1,gold)}
    for(const x of [2,11,20])r(x,26,2,2,ink)
  }
  roomSpriteCache.set(id,sheet);return sheet;
}

// A small pixel display is shared by the task dialog and the actual workstation.
function drawTaskResult(g,row,done,progress,firstSort=false){
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  r(0,0,56,16,'#253349');r(1,1,54,14,'#33485a');
  if(row===13){
    const bin=firstSort?34:46, x=Math.round(5+(bin-5)*progress);
    r(2,11,25,2,'#95a2ad');r(31,9,8,6,'#dca747');r(43,9,8,6,'#559cc5');
    r(x,3+Math.round(6*progress),4,4,firstSort?'#cbd7d4':'#c59768');
  }else if(row===1){
    const glyphs={'3':['111','001','111','001','111'],'5':['111','100','111','001','111'],'k':['100','101','110','101','101'],'g':['111','101','111','001','111']};
    const label=(done&&progress>.4?'5':'3')+'kg';
    [...label].forEach((c,i)=>glyphs[c].forEach((line,y)=>[...line].forEach((v,x)=>{if(v==='1')r(13+i*10+x*2,3+y*2,2,2,'#bcf3c8')})));
  }else{
    const count=row===18?(done&&progress>.4?2:1):1;
    for(let i=0;i<count;i++){r(5+i*12,4,9,8,'#dfad70');r(8+i*12,4,2,4,'#f6d59a')}
    r(32,5,15,2,'#84a7ac');r(32,9,done?15:7,2,done?'#a3dfac':'#e4bd76')
  }
}