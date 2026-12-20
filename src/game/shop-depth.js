// The room atlas supplies the walls and counters. These loose sprites sit in front of it.
const roomDisplays={
  0:['biz-boxes','biz-cart'],1:['sacks','pallet'],2:['biz-boxes','biz-bread'],
  4:['biz-fruit','biz-cart'],5:['biz-bookshelf','biz-books'],9:['biz-boxes','biz-fruit'],
  10:['bottles','bottles'],11:['biz-bookshelf','biz-books'],13:['urban-recycling','biz-boxes'],
  14:['biz-boxes','pallet'],15:['biz-table','biz-chairs'],16:['biz-boxes','pallet'],
  17:['bottles','biz-boxes'],18:['biz-bread','biz-cart']
};

const roomPeople={0:0,1:1,2:2,4:7,5:3,9:0,10:4,11:3,13:5,14:1,15:2,16:5,17:6,18:7};
const roomArtKeys=['cashier','farmer','clerk','teacher','consultant','sorter','pharmacist','grocer',
  'scanner','scale','perfume','belt','cooler','screen','sacks','parcel'];
const roomArtwork={};
function stationPreview(g,row,done,progress,firstSort){
  const kind=shopTasks[row][2],sprite=roomArtwork[kind];
  g.clearRect(0,0,g.canvas.width,g.canvas.height);
  const height=g.canvas.height,width=height*sprite.spriteAspect;
  g.drawImage(sprite,(g.canvas.width-width)/2,0,width,height);
  if(done&&(row===13||row===18)){
    const item=row===13&&firstSort?roomArtwork.can:roomArtwork.parcel,size=height*.32;
    g.drawImage(item,g.canvas.width*.25+progress*width*.6,height*.6,size,size/item.spriteAspect);
  }
}
