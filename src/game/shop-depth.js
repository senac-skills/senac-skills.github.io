// Each display has a floor position in room coordinates and a height in world units.
const roomDisplays={
  0:[['biz-boxes',28,82,10],['biz-cart',127,85,12]],
  1:[['sacks',32,81,14],['sacks',39,83,10]],
  2:[['biz-boxes',20,79,9],['biz-cart',116,88,12]],
  4:[['biz-fruit',26,80,10],['biz-cart',113,83,12]],
  5:[['biz-bookshelf',125,77,19],['biz-chairs',62,86,12]],
  9:[['biz-fruit',39,81,12],['biz-boxes',127,85,9]],
  10:[['biz-flowers',116,80,12]],
  11:[['biz-bookshelf',36,78,21],['biz-chairs',109,86,12]],
  13:[['urban-recycling',33,80,14],['biz-boxes',121,84,10]],
  14:[['biz-boxes',122,81,14],['biz-boxes',114,84,9]],
  15:[['biz-table',31,83,12],['biz-chairs',43,86,13]],
  16:[['biz-boxes',29,80,14],['biz-cart',114,87,12]],
  17:[['biz-flowers',121,82,10]],
  18:[['biz-cart',115,85,12],['biz-boxes',35,82,9]]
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
