const $=(s,e=document)=>e.querySelector(s),app=$('#app');
try{const D=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(app,'innerHTML',{set(v){D.set.call(this,v);this.classList.remove('in');void this.offsetWidth;this.classList.add('in')},get(){return D.get.call(this)}})}catch(e){}
const rnd=n=>Math.floor(Math.random()*n),sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S={nome:'',ch:0};let timers=[],stopStage,sc,mx,tg,X;
const clr=()=>{resetArenaInput();stopStage?.();stopStage=null;timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers=[];delete document.body.dataset.intro;document.body.classList.remove('presentation-ui')};
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
const fx=s=>s.replace(/\{nome\}/g,S.nome);

/* ---------- Mensagens (sorteadas sem repetir até esgotar) ---------- */
const M={
noname:['Ei, aventureiro! Digite um nome para começar.','Quase lá! Falta só o seu nome para abrir o portão.','O portão precisa saber quem você é. Escreva seu nome!'],
pick:['Ótima escolha, {nome}! Esse herói nasceu para a aventura.','{nome}, que visual! Seu personagem está pronto para o mapa.','Personagem aprovado, {nome}! Qual será o seu caminho?','Boa, {nome}! Agora é só escolher como jogar.'],
start:['Bem-vindo ao mapa, {nome}! Sua aventura começa agora.','{nome}, o primeiro ponto brilha no mapa. Vamos explorar?','A jornada de {nome} começa neste instante. Boa sorte!'],
trans:['{nome}, você está cada vez mais perto do próximo nível!','Prepare a mochila, {nome}: o próximo cenário é surpreendente.','A trilha continua, {nome}! Ajuste a mira e vá em frente.','{nome}, o horizonte já mostra o que vem por aí.','Mais um passo no mapa, {nome}. Que aventura!','O caminho brilha para você, {nome}. Siga em frente!','Respire, {nome}. A próxima fase está logo ali.','{nome}, a lenda da sua jornada ganha um novo capítulo.'],
quick:['Descubra o seu perfil, {nome}! Respostas curtas, mente afiada.','Relâmpago ligado, {nome}! Seis perguntas e pronto.'],
win:['Desafio vencido, {nome}! Seus pixels brilham de orgulho!','Boa, {nome}! Mais uma conquista para o seu inventário.','{nome}, isso foi digno de herói lendário!','Missão cumprida! O mapa inteiro aplaude você, {nome}.','Incrível, {nome}! O desafio nem teve chance.','Fase dominada! {nome}, você joga com estilo.','Level up no coração! Mandou bem, {nome}.','{nome}, que reflexo! Os guardiões ficaram impressionados.'],
fail:['Quase, {nome}! Respire fundo e tente outra vez.','Ops! Até os maiores heróis erram, {nome}. Vamos de novo?','Ainda não foi, {nome}, mas você já pegou o ritmo.','Tropeço de pixel! Levante e continue, {nome}.','{nome}, errar faz parte do mapa. Nova tentativa!','Essa escapou por pouco! Confie em você, {nome}.','Sem drama, {nome}: o jogo ainda está do seu lado.'],
reveal:['Interessante, {nome}! Essa escolha diz muito sobre como você trabalha.','Anotado, {nome}. Esse é um traço forte do seu jeito de agir.','{nome}, essa resposta revela uma tendência clara do seu perfil.','Boa reflexão, {nome}! Isso vai pesar no seu resultado final.','{nome}, cada escolha sua desenha um pouco mais do seu mapa profissional.','Registrado, {nome}! Mais uma peça do seu perfil se encaixa.','Entendido, {nome}. O chefe acena: essa escolha tem peso.','{nome}, isso revela bastante sobre como você decide.'],
es:['{nome}, sua jornada provou que pessoas como você transformam equipes inteiras. Leve {tag} como marca registrada e some conhecimentos técnicos novos à coleção.','O mundo precisa de gente como você, {nome}! {tag} é um superpoder real. Agora aprenda uma ferramenta nova e voe mais alto.','{nome}, que jornada humana e inspiradora! Sua força em {tag} abre portas, e cada habilidade técnica nova será um turbo extra.'],
eh:['{nome}, sua mente é um mapa bem organizado! {tag} brilha no seu perfil. Some uma pitada de conversa e empatia e seu potencial dobra.','Parabéns, {nome}! Seu talento técnico, com destaque para {tag}, é um tesouro. Continue construindo pontes com as pessoas ao redor.','{nome}, você resolve problemas como quem joga no modo fácil! {tag} é sua arma secreta. Que tal treinar a comunicação para brilhar ainda mais?'],
eb:['{nome}, você é aquele personagem raro que usa coração e cérebro juntos! {tag} é um destaque, e você pode crescer em qualquer direção.','Equilíbrio é um superpoder, {nome}! Com {tag} na bagagem, você se adapta a qualquer fase da vida profissional.','{nome}, sua jornada termina, mas a aventura profissional só começa. Seu equilíbrio e {tag} levam você longe!']
};
const bags={};
function say(k,v={}){if(!bags[k]||!bags[k].length)bags[k]=sh(M[k]);return bags[k].pop().replace(/\{(\w+)\}/g,(_,x)=>x=='nome'?S.nome:v[x]??'')}

/* ---------- Sprites ---------- */
const mix=(h,t,a)=>{const n=parseInt(h.slice(1),16);return '#'+[16,8,0].map(s=>Math.round(((n>>s)&255)*(1-a)+t*a).toString(16).padStart(2,'0')).join('')};



/* ---------- Cenários ---------- */
const R=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(Math.round(x),Math.round(y),w,h)};
const T=(x,y,w,h,c)=>{for(let i=0;i<h;i++){const q=Math.max(1,Math.round(w*(i+1)/h));R(x+(w-q)/2,y+i,q,1,c)}};
const V=(x,y,w,h,c)=>{for(let i=0;i<h;i++){const q=Math.max(1,Math.round(w*(h-i)/h));R(x+(w-q)/2,y+i,q,1,c)}};
const cloud=(x,y)=>{R(x,y,18,5,'#fff');R(x+4,y-3,10,4,'#fff')};
/* ---------- Sprites de cenário, obstáculos e inimigos ---------- */
const RW={
tree:['....oooooo....','..ooGGGGGGoo..','.oGhhGgGGGGGo.','oGhGgGGGGGgGGo','oGGGGGGgGGGGgo','oGgGGGGGGGgGgo','oggGGGGgGGGGgo','.oggGGGGGGGgo.','.ooggggGgggoo.','..ooggggggoo..','....oooooo....','......otTo....','......otTo....','......otTo....','.....ottTto...','....ottTTtto..','....oooooooo..'],
rock:['...oooo...','..oRRrRo..','.oRRRrrRo.','oRRrRRRrro','oRrrRRrrro','oorrrrrroo','.oooooooo.'],
crate:['oooooooooo','oWWWWWWWWo','oWoWWWWoWo','oWWoWWoWWo','oWWWooWWWo','oWWWooWWWo','oWWoWWoWWo','oWoWWWWoWo','oddddddddo','oooooooooo'],
barrel:['..oooo..','.oBBBBo.','oBbBBbBo','oooooooo','oBBbBBBo','oBBbBBBo','oBBbBBBo','oooooooo','oBbBBbBo','.oBBBBo.','..oooo..'],
cactus:['...ooo...','..oGhGo..','o.oGhGo.o','oGoGhGoGo','oGoGhGoGo','oGGGhGGGo','.ooGhGoo.','..oGhGo..','..oGhGo..','..oGhGo..','..oGGGo..','.ooooooo.'],
crystal:['...oo...','..oCco..','..oCCo..','.oCcCCo.','.oCcCCo.','oCCcCCCo','oCcCCCCo','oCcCCCCo','oCCCCcCo','.oCCCCo.','.oooooo.'],
statue:['...oooo...','..oPPPPo..','..oPeePo..','..oPPPPo..','.oooPPooo.','oPPPPPPPPo','oPpPPPPpPo','.oPPPPPPo.','.oPpPPpPo.','.oPPPPPPo.','.oPpPPpPo.','.oPPPPPPo.','oooooooooo','oPPPPPPPPo','oppppppppo','oooooooooo'],
slimeA:['...oooooo...','..oGGGGGGo..','.oGhhGGGGGo.','.oGhGGGGGGo.','oGGGGGGGGGGo','oGwkGGGGwkGo','oGGGGGGGGGGo','oggggggggggo','.oooooooooo.'],
slimeB:['............','...oooooo...','.ooGGGGGGoo.','oGhhGGGGGGGo','oGhGGGGGGGGo','oGwkGGGGwkGo','oGGGGGGGGGGo','oggggggggggo','oooooooooooo'],
batA:['oo........oo','oPo.o..o.oPo','oPPooPPooPPo','.oPPPPPPPPo.','..oPPeePPo..','...oPPPPo...','....oooo....'],
batB:['............','....oooo....','..ooPPPPoo..','oPPoPeePoPPo','oPoooPPoooPo','o...oPPo...o','....oooo....'],
crabA:['oo........oo','oRo..oo..oRo','oRRoRRRRoRRo','.ooRwkRwkRoo','..oRRRRRRo..','.oRrRRRRrRo.','o.oooooooo.o','o..o....o..o'],
crabB:['oo........oo','oRo..oo..oRo','oRRoRRRRoRRo','.ooRwkRwkRoo','..oRRRRRRo..','.oRrRRRRrRo.','..oooooooo..','oo.o....o.oo'],
scorpA:['o..........o','oSo........o','oSSo..oo....','.oSSoSSo....','..oSSSSo..oo','.ooSSSSooSko','oSSSSSSSSkoo','oSoSSSSoo...','oo.o..o.o...'],
scorpB:['o..........o','.oSo.......o','.oSSo..oo...','..oSSoSSo...','...oSSSSo.oo','..ooSSSSoSko','.oSSSSSSSkoo','o.oSoSSSSoo.','o.oo.o..o...'],
droneA:['....oooo....','..oDDDDDDo..','.oDeeDDeeDo.','oDDDDddDDDDo','.oDDDDDDDDo.','..oTDDDDTo..','...o....o...'],
droneB:['....oooo....','..oDDDDDDo..','.oDeeDDeeDo.','oDDDDddDDDDo','.oDDDDDDDDo.','.oTo.DD.oTo.','....o..o....'],
gem:['..oooo..','.oGwGGo.','oGwGGgGo','oGGGGggo','.oGGggo.','..oGgo..','...oo...'],
key:['.ooo......','oYwYoooooo','oYYYYYYYYo','oYYYoooYoo','.ooo...oo.'],
scroll:['.oooooo.','oRRRRRRo','.oPPPPo.','.oPkkPo.','.oPPPPo.','.oPkkPo.','.oPPPPo.','oRRRRRRo','.oooooo.'],
heart:['.oo.oo.','oRRoRRo','oRwRRRo','oRRRRRo','.oRRRo.','..oRo..','...o...']};
const mkS=(rows,pal)=>{const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const g=c.getContext('2d');pal={o:'#14122b',w:'#fff',k:'#14122b',...pal};rows.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!='.'&&pal[q]){g.fillStyle=pal[q];g.fillRect(i,j,1,1)}}));shade(c);return c};
const mk=(k,p)=>mkS(RW[k],p),SG={G:'#5fd35f',g:'#3a9a3a',h:'#bff5bf'},SPu={G:'#b05fd3',g:'#7a3a9a',h:'#e5bff5'},BT={P:'#6a3a8a',e:'#ff5d5d'},CB={R:'#e0503a',r:'#a03020'},SC_={S:'#d8a030',k:'#8a2a2a'},DR={D:'#3effd0',d:'#1c9a8a',e:'#ff3ea0',T:'#2a2a3a'};
const SPR={tree:mk('tree',{G:'#2f9a4a',g:'#1e6b34',h:'#5ac26c',t:'#8b5a2b',T:'#a8743c'}),rock:mk('rock',{R:'#9a9fb8',r:'#6f7494'}),rockT:mk('rock',{R:'#e0c080',r:'#b8904a'}),rockP:mk('rock',{R:'#9a7ac0',r:'#6a4c93'}),crate:mk('crate',{W:'#c08a4a',d:'#8a5a2a'}),barrel:mk('barrel',{B:'#a8743c',b:'#7a4a22'}),cactus:mk('cactus',{G:'#2a9a4a',h:'#6adb7a'}),crysB:mk('crystal',{C:'#5ad8f0',c:'#d8fbff'}),crysP:mk('crystal',{C:'#ff7fd0',c:'#ffe0f4'}),statue:mk('statue',{P:'#9a9fb8',p:'#6f7494',e:'#ffd23f'}),
slime0:mk('slimeA',SG),slime1:mk('slimeB',SG),slimeP0:mk('slimeA',SPu),slimeP1:mk('slimeB',SPu),bat0:mk('batA',BT),bat1:mk('batB',BT),crab0:mk('crabA',CB),crab1:mk('crabB',CB),scorp0:mk('scorpA',SC_),scorp1:mk('scorpB',SC_),drone0:mk('droneA',DR),drone1:mk('droneB',DR),
gemB:mk('gem',{G:'#5ec8f2',g:'#2b7fa6'}),key:mk('key',{Y:'#ffd23f'}),scroll:mk('scroll',{P:'#f6e6b4',R:'#e0407a',k:'#8a6a3a'}),heart:mk('heart',{R:'#ff4d6d'}),heartE:mk('heart',{R:'#4a3a6a'})};
M.hit=['Ai! Cuidado, {nome}!','Essa doeu, {nome}! Escolha melhor o caminho.','{nome}, um coração a menos! Fique atento.','Toque perigoso! Respire e desvie, {nome}.','Quase caiu, {nome}! Observe o padrão dos inimigos.'];
const K={};let W=null;
const wrap=cv=>{if(!cv.parentNode.classList.contains('stage')){const d=document.createElement('div');d.className='stage';cv.replaceWith(d);d.appendChild(cv)}};
const blk=(w,x,y)=>w.ob.some(o=>Math.abs(x-o.x)<o.fw+3&&y>o.y-o.fd-1&&y<o.y+3);
const near=(w,x,y,r)=>w.ob.some(o=>Math.abs(x-o.x)<r&&Math.abs(y-o.y)<r*.6);
function pick(w,keep=[],r=12){for(let n=0;n<80;n++){const x=28+rnd(112),y=72+rnd(24);if(!near(w,x,y,r)&&!keep.some(k=>x>k[0]&&x<k[2]&&y>k[1]&&y<k[3]))return{x,y}}return{x:80,y:84}}
function mkObs(w,list,keep=[]){w.ob=[];list.forEach(n=>{const p=pick(w,[[0,64,28,100],[136,64,160,100],...keep],20),b=n=='crate'||n=='statue'?5:4;w.ob.push({n,x:p.x,y:p.y,fw:b,fd:3})})}
function mkEn(w,list){w.en=list.map(t=>{const boss=BOSSK.has(t),p=pick(w,boss?[[0,64,30,100],[130,64,160,100]]:[[0,64,40,100],[132,64,160,100]],boss?16:10),fl=t=='bat'||t=='drone'||t=='nevoa'||t=='ia'||t=='leviata'||t=='fenix',y=fl?Math.max(78,Math.min(88,p.y)):p.y;return{t,x:p.x,y,y0:y,d:rnd(2)?1:-1,s:boss?.4+rnd(3)/10:t=='crab'?1.1:t=='bat'?.9:t=='scorp'?1.2:t=='drone'?1.3:.5+rnd(4)/10,b:rnd(60)}})}
function hurt(w,e){if(w.inv>0)return;w.hp--;w.inv=50;const st=$('#st');w.fx.push({x:w.px,y:w.py-8,t:0,c:'#ff4d6d'});
w.vx=w.vy=0;
if(w.hp<=0){w.hp=3;w.px=w.checkpoint?.x??w.spawnX??12;w.py=w.checkpoint?.y??w.spawnY??88;w.respawnTicks=65;w.dashCooldown=0;w.z=w.vz=w.dash=w.jumpBuffer=w.landTicks=0;if(st)st.textContent=say('fail')+' Seus corações foram renovados!'}else{const nx=Math.max(7,Math.min(w.bounds?.maxX??153,w.px+(w.px<e.x?-7:7)));if(!blk(w,nx,w.py))w.px=nx;if(st)st.textContent=say('hit')}}
function drawEn(o,t){if(o.t=='spike'){const up=((t>>5)&1)==0;R(o.x-6,o.y-2,12,3,'#4a4e7a');R(o.x-6,o.y-2,12,1,'#8a8fa8');for(let k=0;k<3;k++){if(up){T(o.x-5+k*4,o.y-9,3,7,'#d0d4e8');R(o.x-4+k*4,o.y-9,1,2,'#fff')}else R(o.x-4+k*4,o.y-3,1,1,'#14122b')}return}
const fl_=o.t=='bat'||o.t=='drone'||o.t=='nevoa'||o.t=='ia'||o.t=='leviata'||o.t=='fenix',boss=BOSSK.has(o.t);const s=SPR[o.t+((t>>(fl_?2:3))&1)];
if(boss){const pw=s.width*.55,ac=(t>>4)&1?'#ffd23f33':'#ffd23f1c';X.save();X.beginPath();X.ellipse(o.x,o.y-1,pw,pw*.32,0,0,7);X.fillStyle=ac;X.fill();X.restore()}
R(o.x-s.width*.28,o.y-1,s.width*.56,2,'#00000055');X.drawImage(s,Math.round(o.x-s.width/2),Math.round(o.y-s.height+(fl_?-9:0)))}
/* ---------- Cenários redesenhados: sprites com contorno, cache e animações ---------- */
function outl(c,col){const g=c.getContext('2d'),w=c.width,h=c.height,a=g.getImageData(0,0,w,h).data,o=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!a[(y*w+x)*4+3]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const u=x+dx,v=y+dy;return u>=0&&v>=0&&u<w&&v<h&&a[(v*w+u)*4+3]}))o.push([x,y]);g.fillStyle=col;o.forEach(p=>g.fillRect(p[0],p[1],1,1))}
const spr2=(w,h,fn,oc='#14122b')=>{const c=document.createElement('canvas');c.width=w+2;c.height=h+2;const o=X;X=c.getContext('2d');X.translate(1,1);fn();X=o;shade(c);if(oc)outl(c,oc);return c};
const putB=(s,cx,by)=>X.drawImage(s,Math.round(cx-s.width/2),Math.round(by-s.height));
const put=(s,x,y)=>X.drawImage(s,Math.round(x),Math.round(y));
const plant=(s,cx,by)=>{R(cx-s.width/2+2,by-1,s.width-4,3,'#00000033');putB(s,cx,by)};
const disc=(cx,cy,r,c)=>{for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(r*r-y*y));R(cx-w,cy+y,w*2+1,1,c)}};
const rk=(x,y,w,h,c)=>{R(x,y,w,h,c);for(let j=0;j<h;j+=4){R(x,y+j,w,1,mix(c,0,.22));for(let i=(j/4%2)*3;i<w;i+=6)R(x+i,y+j,1,Math.min(4,h-j),mix(c,0,.22))}R(x,y,1,h,mix(c,255,.2));R(x+w-1,y,1,h,mix(c,0,.2))};
const sky=(cols,h=62)=>{const bh=Math.ceil(h/cols.length);cols.forEach((c,j)=>{R(0,j*bh,160,bh,c);if(j)for(let x=0;x<160;x++)for(let y=1;y<4;y++)if((x+y)%4<4-y)R(x,j*bh-y,1,1,c)})};
const hills=(y0,a,f,p,c,hi)=>{for(let x=0;x<160;x++){const h=Math.round(y0+Math.sin(x*f+p)*a+Math.sin(x*f*2.3+p*1.7)*a*.4);R(x,h,1,63-h,c);R(x,h,1,1,hi)}};
const chk=(c1,c2)=>{R(0,62,160,38,c1);for(let y=62;y<100;y+=8)for(let x=0;x<160;x+=8)if(((x+y)>>3)&1)R(x,y,8,8,c2)};
const scat=(n,s,fn)=>{for(let j=0;j<n;j++)fn((j*47+s*13)%158,64+(j*29+s)%34,j)};
const cloudS=w=>spr2(w,9,()=>{disc(6,5,4,'#fff');disc(w>>1,4,4,'#fff');disc(w-7,5,4,'#fff');R(3,6,w-6,3,'#fff');R(3,8,w-6,1,'#d4e6f6')},'#9ac8e8');
const house=(w,h,rc,wc)=>spr2(w,h+10,()=>{R(w-10,1,4,8,'#a0604a');R(w-10,1,4,1,'#c08070');for(let i=0;i<10;i++){const ww=Math.round(w*(i+1)/10),x0=(w-ww)>>1;R(x0,i,ww,1,i%3==2?mix(rc,0,.3):rc);R(x0,i,2,1,mix(rc,255,.35))}R(1,10,w-2,h,wc);for(let x=3;x<w-2;x+=4)R(x,12,1,h-2,mix(wc,0,.18));R(1,10,w-2,2,mix(wc,0,.35));R(1,10+h-2,w-2,2,mix(wc,0,.3));R((w>>1)-3,h+1,6,9,'#5a3418');R((w>>1)-2,h+2,4,8,'#7a4a22');R((w>>1)+1,h+5,1,1,'#ffd23f');[3,w-9].forEach(x=>{R(x,14,6,6,'#3a2a1a');R(x+1,15,4,4,'#9fe0ff');R(x+3,15,1,4,'#3a2a1a');R(x+1,17,4,1,'#3a2a1a')})});
const mill=()=>spr2(14,26,()=>{for(let i=0;i<22;i++){const ww=8+(i>>2),x0=(14-ww)>>1;R(x0,4+i,ww,1,'#e8d0a0');R(x0+ww-3,4+i,3,1,'#c8a870')}T(0,0,14,8,'#c0392b');R(6,18,3,8,'#6b3e1f');R(5,10,4,4,'#3a2a1a')});
const oak=(w,h,c1,c2,c3)=>spr2(w,h,()=>{const cx=w>>1,ty=Math.round(h*.55);R(cx-2,ty,5,h-ty,'#6b3e1f');R(cx,ty,2,h-ty,'#8b5a2b');R(cx-4,h-3,9,3,'#5a3418');const cs=[[cx,.28,.28],[cx-w*.25,.4,.22],[cx+w*.25,.4,.22],[cx,.45,.22]].map(([x,y,r])=>[Math.round(x),Math.round(h*y),Math.round(h*r)]);cs.forEach(([x,y,r])=>disc(x,y,r,c1));cs.forEach(([x,y,r])=>disc(Math.round(x-r*.25),Math.round(y-r*.3),Math.round(r*.7),c2));cs.slice(0,3).forEach(([x,y,r])=>disc(Math.round(x-r*.4),Math.round(y-r*.5),Math.max(1,Math.round(r*.35)),c3))});
const pine=(w,h,c1,c2)=>spr2(w,h,()=>{R((w>>1)-1,h-4,3,4,'#5a3418');const hh=Math.round(h*.45);for(let k=0;k<3;k++){const y=Math.round(k*h*.2);for(let i=0;i<hh;i++){const ww=Math.max(1,Math.round(w*(1-k*.18)*(i+1)/hh)),x0=(w-ww)>>1;R(x0,y+i,ww,1,c1);R(x0+(ww>>1),y+i,ww-(ww>>1),1,c2)}}});
const mount=(w,h,c,sn)=>spr2(w,h,()=>{for(let x=0;x<w;x++){const hh=Math.round(h*(1-Math.abs(x-w/2)/(w/2))*(.85+.15*Math.sin(x*.7)));R(x,h-hh,1,hh,x>w/2?mix(c,0,.25):c);if(sn){const s=Math.round(hh*.28+Math.sin(x*1.3)*1.5);R(x,h-hh,1,Math.max(0,s),x>w/2?'#c8d4f0':'#fff')}}},'#14122b');
const pyr=(w,h)=>spr2(w,h,()=>{for(let i=0;i<h;i++){const ww=Math.max(1,Math.round(w*(i+1)/h)),x0=(w-ww)>>1,m=x0+(ww>>1);R(x0,i,m-x0,1,'#f2cb78');R(m,i,x0+ww-m,1,'#c8944a');if(i%4==3)R(x0,i,ww,1,'#00000022')}});
const bld=(w,h,c,s,lit='#ffd86b')=>spr2(w,h,()=>{R(0,0,w,h,c);R(0,0,1,h,mix(c,255,.15));R(w-1,0,1,h,mix(c,0,.3));R(0,0,w,2,mix(c,255,.2));for(let y=4;y<h-3;y+=5)for(let x=2;x<w-3;x+=4)R(x,y,2,3,(x*13+y*7+s)%5<2?lit:mix(c,255,.1))});
const lamp=()=>spr2(5,18,()=>{R(2,3,1,15,'#4a4e6a');R(0,16,5,2,'#4a4e6a');R(0,1,5,3,'#ffe9a0');R(1,0,3,1,'#4a4e6a')});
const car=c=>spr2(16,7,()=>{R(0,3,16,3,c);R(3,0,9,4,c);R(4,1,3,2,'#bfeaff');R(8,1,3,2,'#bfeaff');R(1,5,3,2,'#14122b');R(11,5,3,2,'#14122b');R(15,4,1,2,'#fff6a0')});
const stal=(w,h,c,c2,up)=>spr2(w,h,()=>{for(let i=0;i<h;i++){const ww=Math.max(1,Math.round(w*(up?(i+1):(h-i))/h)),x0=(w-ww)>>1;R(x0,i,ww,1,c);R(x0+(ww>>1),i,ww-(ww>>1),1,c2)}});
const cry=(c1,c2)=>spr2(20,24,()=>{[[0,10,22],[7,9,24],[13,7,16]].forEach(([x,w,h])=>{for(let i=0;i<h;i++){const ww=Math.max(1,Math.round(w*Math.min(1,(i+2)/(h*.45)))),x0=x+((w-ww)>>1),y=24-h+i;R(x0,y,ww>>1,1,c1);R(x0+(ww>>1),y,ww-(ww>>1),1,c2)}R(x+((w-1)>>1),26-h,1,3,'#fff')})});
const castle=()=>spr2(76,56,()=>{rk(22,16,32,40,'#9aa0bc');for(let k=0;k<4;k++)R(22+k*9,13,5,3,'#9aa0bc');R(35,22,6,10,'#14122b');R(36,23,4,8,'#ffd23f');[0,54].forEach(x=>{rk(x,22,22,34,'#a8aec8');for(let k=0;k<4;k++)R(x+k*6,19,4,3,'#a8aec8');T(x-1,6,24,13,'#c0392b');R(x+10,6,2,13,'#e05848');R(x+9,32,4,7,'#14122b');R(x+10,33,2,5,'#ffd23f')});R(31,38,14,18,'#14122b');R(32,39,12,17,'#2a1c12');for(let i=0;i<4;i++)R(33+i*3,39,1,17,'#6a6a7a');R(32,43,12,1,'#6a6a7a');R(32,50,12,1,'#6a6a7a')});
const tower=()=>spr2(30,60,()=>{rk(7,16,16,44,'#8a90b0');rk(3,10,24,8,'#a0a6c4');for(let k=0;k<5;k++)R(3+k*5,7,3,3,'#a0a6c4');T(8,0,14,8,'#ffd23f');[24,36,48].forEach(y=>{R(13,y,4,6,'#14122b');R(14,y+1,2,4,'#ffd23f')});R(9,56,12,4,'#14122b')});
const palm=()=>spr2(24,30,()=>{for(let k=0;k<20;k++){const x=11+Math.round(Math.sin(k/7)*2);R(x,29-k,3,1,k%3?'#8b5a2b':'#6b3e1f')}[[-1,.3],[-1,-.15],[1,.3],[1,-.15],[-.6,.9],[.6,.9],[0,-.5]].forEach(([dx,dy])=>{for(let s=0;s<10;s++)R(12+Math.round(dx*s*1.1),9+Math.round(dy*s+s*s*.045),2,2,s%3?'#2a9a4a':'#5ac26c')})});
const lh=()=>spr2(16,42,()=>{for(let i=0;i<30;i++){const ww=8+(i>>2);R((16-ww)>>1,12+i,ww,1,(i>>3)%2?'#e8e8f0':'#d63a3a')}R(3,10,10,3,'#4a4e6a');R(5,3,6,7,'#ffe9a0');R(4,2,8,1,'#4a4e6a');R(6,0,4,2,'#d63a3a')});
const boat=()=>spr2(22,24,()=>{R(10,2,1,16,'#6b3e1f');T(11,2,9,15,'#f6f0e0');T(2,6,8,11,'#ffd9b0');R(1,18,20,3,'#8b3a2a');R(3,21,16,1,'#6b2a1a');R(1,18,20,1,'#c05848')});
const mush=()=>spr2(7,7,()=>{R(2,3,3,4,'#f0e8d0');R(0,0,7,4,'#e04040');R(1,1,1,1,'#fff');R(4,2,2,1,'#fff')});
const mushG=()=>spr2(7,8,()=>{R(2,4,3,4,'#dfe8f0');R(0,1,7,4,'#3effd0');R(1,2,1,1,'#eafffa');R(4,3,2,1,'#eafffa');R(2,0,3,1,'#9afff0')});
const book=()=>spr2(10,8,()=>{T(0,1,10,6,'#8a4ec0');R(1,2,8,4,'#f6e6b4');R(1,2,8,1,'#fff');R(4,2,1,4,'#8a6a3a');R(0,0,1,3,'#ffd23f');R(9,0,1,3,'#ffd23f')});
const pillar=(h)=>spr2(12,h,()=>{R(0,0,12,h,'#d9b870');R(0,0,2,h,mix('#d9b870',255,.3));R(10,0,2,h,mix('#d9b870',0,.3));for(let y=4;y<h-6;y+=9){R(2,y,8,5,'#8a6a2a');R(3,y+1,6,1,'#c89a4a');R(4,y+2,1,2,'#8a6a2a');R(7,y+2,1,2,'#8a6a2a')}R(0,h-4,12,4,'#b89450')});

/* ---------- Chefes únicos de cada mundo ---------- */
const BOSS={relogio:{name:'O Relógio Implacável',t:'Gigante mecânico que mede cada minuto.'},nevoa:{name:'A Névoa da Dúvida',t:'Espectro que sussurra incertezas.'},espelho:{name:'O Espelho de Cristal',t:'Golem que reflete quem você é.'},ia:{name:'IA Sobrecarregada',t:'Núcleo digital piscando sem controle.'},esfinge:{name:'A Esfinge dos Enigmas',t:'Guardiã de perguntas sem resposta fácil.'},leviata:{name:'O Leviatã da Mudança',t:'Serpente que vira tudo de cabeça para baixo.'},guardiao:{name:'O Guardião dos Tomos',t:'Arquivista eterno do castelo.'},fenix:{name:'O Fênix do Futuro',t:'Ave astral que enxerga o amanhã.'}};
function bRelogio(p){return spr2(26,30,()=>{R(10,24,6,4,'#3a2a1a');rk(6,13,14,13,'#8a6a42');T(2,2,22,12,'#5a4228');R(2,13,22,2,'#3a2a1a');disc(13,19,8,p?'#fff6e0':'#f0e6c8');disc(13,19,7,p?'#fffaf0':'#f6eedc');X.strokeStyle='#2a1e12';X.lineWidth=1;for(let a=0;a<12;a++){const g=a/12*Math.PI*2,x1=13+Math.cos(g)*6,y1=19+Math.sin(g)*6,x2=13+Math.cos(g)*7,y2=19+Math.sin(g)*7;X.beginPath();X.moveTo(x1,y1);X.lineTo(x2,y2);X.stroke()}R(13,14,1,6,'#2a1e12');R(13,19,5,1,'#2a1e12');disc(13,19,1,'#c0392b');R(4,16,2,5,'#3a2a1a');R(20,16,2,5,'#3a2a1a')})}
function bNevoa(p){return spr2(24,28,()=>{for(let i=0;i<4;i++)disc(12,22-i*4,10-i*1.6,p?'#5a3a8a66':'#3a2a6a55');disc(12,8,7,p?'#6a4ca0':'#4a3480');R(8,20,2,8,'#2a1a5044');R(15,20,2,7,'#2a1a5044');R(2,14,5,2,'#4a3480aa');R(17,14,5,2,'#4a3480aa');disc(9,8,1.4,p?'#ffe9a0':'#ff5d9e');disc(15,8,1.4,p?'#ffe9a0':'#ff5d9e')},null)}
function bEspelho(p){return spr2(22,28,()=>{rk(4,16,14,10,'#7aa0c8');rk(2,8,18,9,'#8ab0d8');disc(11,7,6,'#9ac0e0');R(7,9,2,2,p?'#fff':'#dff6ff');R(13,9,2,2,p?'#fff':'#dff6ff');R(0,10,4,8,'#6a90b8');R(18,10,4,8,'#6a90b8');disc(11,20,3,p?'#fff6c0':'#ffe9a0');R(5,26,4,2,'#5a80a8');R(13,26,4,2,'#5a80a8')})}
function bIA(p){return spr2(22,22,()=>{const g=p?'#3effd0':'#ff3ea0';rk(3,3,16,16,'#1a1a2e');X.strokeStyle=g;X.lineWidth=1;X.strokeRect(3.5,3.5,15,15);for(let i=0;i<5;i++)R(3+((i*5+(p?2:0))%15),4+i*3,4,1,g);disc(11,11,4,g);disc(11,11,2,'#fff');R(0,10,3,2,g);R(19,9,3,2,g);R(9,0,2,3,g);R(11,19,2,3,g)})}
function bEsfinge(p){return spr2(28,22,()=>{rk(2,13,24,8,'#d9b870');R(2,13,24,2,mix('#d9b870',255,.3));disc(22,9,7,'#e0c080');T(18,0,8,9,'#c89a4a');R(26,13,2,3,'#b89450');for(let i=0;i<3;i++)R(5+i*6,21,3,2,'#b89450');disc(20,8,1.2,'#2a1e12');disc(24,8,1.2,'#2a1e12');R(16,11,5,1,p?'#ffd23f':'#c89a4a')})}
function bLeviata(p){return spr2(26,24,()=>{for(let i=0;i<4;i++)disc(4+i*6,18-((i%2)*6),4,'#1c5a5a');disc(20,8,8,'#226a6a');disc(20,8,7,'#2a8080');R(16,5,2,2,p?'#ffe24a':'#fff');R(16,5,1,1,'#102020');disc(23,11,1,'#102020');for(let k=0;k<3;k++)R(24+k,6-k,2,2,'#2a8080')})}
function bGuardiao(p){return spr2(20,28,()=>{T(2,10,16,18,'#4a2e7a');R(6,26,2,2,'#2a1a50');R(12,26,2,2,'#2a1a50');disc(10,8,6,'#e8c8a0');T(4,0,12,8,'#2a1a50');R(7,6,2,2,'#1a0e30');R(11,6,2,2,'#1a0e30');X.save();X.translate(16,10+Math.sin(p?2:0)*2);X.rotate(.2);X.drawImage(book(),0,0);X.restore();R(1,14,2,10,'#6a4ca0');R(17,14,2,10,'#8a2a3a')})}
function bFenix(p){return spr2(28,24,()=>{const c1=p?'#ffd23f':'#ff6a3a',c2=p?'#fff3a0':'#ffae5a';T(0,8,12,14,c1);T(16,8,12,14,c1);disc(14,10,7,c2);disc(14,8,4,'#fff6c8');R(11,8,1,1,'#2a1a10');R(14,8,1,1,'#2a1a10');T(11,2,6,7,c1);for(let k=0;k<4;k++)R(10+k*2,20+k,2,2,mix(c1,255,.3-k*.05))})}
Object.entries(BOSS).forEach(([k,v])=>{const fn={relogio:bRelogio,nevoa:bNevoa,espelho:bEspelho,ia:bIA,esfinge:bEsfinge,leviata:bLeviata,guardiao:bGuardiao,fenix:bFenix}[k];SPR[k+'0']=fn(false);SPR[k+'1']=fn(true)});
const BOSSK=new Set(Object.keys(BOSS));
const CL=[cloudS(26),cloudS(18),cloudS(22)],CAR=car('#e03a5a'),BOAT=boat();
const bird=(x,y,f,c)=>{R(x,y,1,1,c);R(x+1,y+(f?-1:1),2,1,c);R(x-2,y+(f?-1:1),2,1,c)};
const BGS=[
()=>{sky(['#5ab8f0','#7accf6','#9adcfa','#bde9fc','#dff4fd']);disc(132,16,8,'#fff6a8');disc(132,16,6,'#ffe96a');hills(46,5,.05,0,'#4aa855','#7ad46a');hills(52,4,.08,2,'#3ea34f','#6bc85d');
chk('#3ea34f','#44ac56');R(0,76,160,12,'#c8a468');for(let x=0;x<160;x++){R(x,76,1,1,'#e0c080');R(x,87,1,1,'#a88448');if(x%3==0)R(x,77+(x*7)%9,2,1,'#a88448')}
scat(46,0,(x,y,j)=>{R(x,y,1,2,'#ffffff44');if(j%5==0)R(x,y-1,2,2,['#ff5d9e','#ffd23f','#fff'][j%3])});
plant(mill(),24,62);plant(house(28,16,'#c0392b','#f0d9a0'),70,64);plant(house(24,14,'#3a6ab0','#e8c8a0'),122,66);plant(oak(30,36,'#1e6b34','#2f9a4a','#5ac26c'),104,66);plant(oak(26,30,'#1e6b34','#2f9a4a','#5ac26c'),6,66)},
()=>{sky(['#0f2a24','#15402f','#1d5a3c','#2a7a4c']);for(let x=-4;x<170;x+=11)putB(pine(12,34+((x*7)%10),'#14402a','#0f3220'),x,60);for(let x=2;x<170;x+=17)putB(pine(16,40+((x*5)%12),'#1c5a36','#154a2c'),x+4,62);
chk('#1e5a2e','#1b522a');scat(44,1,(x,y,j)=>R(x,y,2,1,j%2?'#c88a3a':'#2f8f46'));
[[16,66,30,36],[134,68,32,40],[92,64,26,32]].forEach(([x,y,w,h])=>plant(oak(w,h,'#1e6b34','#2f9a4a','#5ac26c'),x,y));plant(mush(),112,72);plant(mush(),36,92);plant(mush(),128,90);plant(mushG(),68,86);plant(mushG(),150,74);
for(let y=66;y<98;y+=11)for(let a=0;a<160;a+=2)R(a,y+Math.sin(a*.08+y)*1.5,2,1,'#dff5ea18')},
()=>{sky(['#0b0618','#160c2c','#241442','#321c58']);for(let y=0;y<62;y+=8)for(let x=-(((y>>3)&1)*8);x<160;x+=16){R(x,y,15,7,mix('#3a2a5e',0,((x+y)%5)/18));R(x,y,15,1,'#4a3a74')}
for(let x=-2;x<165;x+=13)put(stal(10,10+((x*7)%14),'#6a4c93','#4a3470',false),x,0);
chk('#3b2a55','#352650');scat(30,2,(x,y)=>R(x,y,4,1,'#5a4a80'));[30,52,76,96,140].forEach((x,k)=>plant(stal(8,12+k*2,'#6a4c93','#4a3470',true),x,63));plant(cry('#5ad8f0','#2b9ab8'),118,66);plant(cry('#ff7fd0','#b84a98'),24,68);
R(62,8,10,56,'#1c3a4a');R(63,8,8,56,'#2a5a6a');disc(67,64,10,'#2a5a6a22')},
()=>{sky(['#0a0820','#150f38','#241a58','#3a2570','#5a3585']);disc(132,14,7,'#fff6d8');disc(130,12,2,'#e0d8b8');disc(135,17,1,'#e0d8b8');
let x=0;[[12,40],[16,52],[14,36],[18,46],[12,56],[16,42],[14,50],[18,38],[12,48],[16,44]].forEach(([w,h],k)=>{putB(bld(w,h,'#1c1a48',k*5,'#4a4a90'),x+w/2,62);x+=w+1});
[[12,26,30,'#2b2f5e',1],[44,22,28,'#30346a',2],[80,26,38,'#2b2f5e',3],[114,22,28,'#30346a',4],[148,24,34,'#2b2f5e',5]].forEach(([cx,w,h,c,s])=>putB(bld(w,h,c,s),cx,64));
chk('#2a2a3e','#272738');R(0,62,160,8,'#5a5a78');for(let x=0;x<160;x+=10)R(x,62,1,8,'#4a4a68');R(0,70,160,1,'#7a7a98');for(let x=0;x<160;x+=20)R(x,86,10,2,'#ffd23f');[18,62,106,150].forEach(x=>plant(lamp(),x,68))},
()=>{sky(['#ff9a5a','#ffb36b','#ffcc7a','#ffe09a','#fff0b8']);disc(118,22,13,'#ffd89a');disc(118,22,10,'#fff3a0');hills(50,4,.06,1,'#e8b060','#ffd890');plant(pyr(52,36),44,58);plant(pyr(34,24),94,56);hills(56,3,.09,3,'#f0c070','#ffe0a0');
chk('#f0d08a','#ecc880');scat(40,3,(x,y,j)=>{R(x,y,6,1,'#e0b86a');if(j%4==0)R(x+2,y+1,2,1,'#c89a4a')});plant(palm(),142,66);plant(palm(),12,68);plant(pillar(26),128,70);plant(pillar(22),4,74)},
()=>{sky(['#ff7a5a','#ff9a6b','#ffb878','#ffd490'],44);disc(60,44,12,'#ffe9a0');disc(60,44,9,'#fff6c0');R(0,44,160,5,'#f0a070');R(0,49,160,5,'#c88a98');R(0,54,160,5,'#4a8ad8');R(0,59,160,5,'#2a7fd0');for(let k=0;k<8;k++)R(56+(k%2)*2,45+k*2,10-k,1,'#ffd890');
R(128,57,26,5,'#5a5a6e');R(130,56,22,2,'#7a7a90');putB(lh(),140,60);
R(0,62,160,38,'#a8743c');for(let y=62;y<100;y+=9){R(0,y,160,1,'#7a4a22');for(let x=((y/9|0)%2)*14;x<160;x+=28)R(x,y,1,9,'#7a4a22')}scat(40,5,(x,y)=>R(x,y,6,1,'#b88454'));
for(let x=4;x<160;x+=24){R(x,52,3,12,'#6b3e1f');R(x,52,3,1,'#8b5a2b')}R(0,56,160,2,'#d8c090');R(0,58,160,1,'#a89060')},
()=>{sky(['#3a2a6a','#6a3a8a','#a04a90','#e0708a','#ffa078']);disc(30,40,11,'#ffd0a0');disc(30,40,8,'#fff0c0');putB(mount(110,36,'#4a3470',false),30,62);putB(mount(100,30,'#5a3a80',false),130,62);
chk('#7a7a90','#70708a');for(let y=64;y<100;y++){const h=9+((y-64)>>2);R(80-h,y,h*2,1,'#b03050');R(80-h,y,1,1,'#ffd23f');R(79+h,y,1,1,'#ffd23f')}
rk(0,46,34,18,'#8a90a8');rk(126,46,34,18,'#8a90a8');for(let k=0;k<6;k++){R(k*6,43,4,3,'#8a90a8');R(126+k*6,43,4,3,'#8a90a8')}
for(let k=0;k<5;k++){const bx=3+k*6;R(bx,48,5,13,['#c0392b','#2a86e0','#2fae5a','#F7941D','#8a4ec0'][k%5]);R(bx,48,5,2,mix(['#c0392b','#2a86e0','#2fae5a','#F7941D','#8a4ec0'][k%5],255,.4))}
for(let k=0;k<5;k++){const bx=127+k*6;R(bx,48,5,13,['#8a4ec0','#F7941D','#2fae5a','#2a86e0','#c0392b'][k%5]);R(bx,48,5,2,mix(['#8a4ec0','#F7941D','#2fae5a','#2a86e0','#c0392b'][k%5],255,.4))}
plant(castle(),80,64)},
()=>{sky(['#050518','#0a0a2a','#14143e','#22225a']);disc(28,18,9,'#fff6d8');disc(25,15,2,'#e0d8b8');disc(32,21,2,'#e0d8b8');disc(31,13,1,'#e0d8b8');putB(mount(100,40,'#3a3e6e',true),36,62);putB(mount(90,34,'#464a7c',true),128,62);
chk('#4a4e7a','#444876');scat(18,7,(x,y)=>{R(x,y,5,2,'#e8f0ff');R(x+1,y-1,3,1,'#fff')});plant(tower(),80,64)}
];
const AN=[
t=>{CL.forEach((c,k)=>put(c,((t*.12+k*62)%210)-40,8+k*9));const a=t*.07;for(let b=0;b<4;b++){const ag=a+b*Math.PI/2;for(let k=2;k<=13;k++)R(24+Math.cos(ag)*k,41+Math.sin(ag)*k,2,2,k>4?'#f6e6b4':'#8b5a2b')}R(23,40,3,3,'#3a2a1a')},
t=>{const p=(t>>5)&1;for(let k=0;k<3;k++)for(let y=0;y<62;y++)R(20+k*50+y*.6,y,5+k,1,p?'#ffffb028':'#ffffb01c');for(let j=0;j<9;j++){const x=(j*29+Math.sin(t/20+j)*8+80)%160,y=48+Math.sin(t/15+j*2)*14+(j%3)*8;if((t>>3)%3!=j%3){R(x-1,y-1,3,3,'#ffe97a33');R(x,y,1,1,'#fff7b0')}}
for(let j=0;j<10;j++){const sx=(j*37+11)%150+5,sy=96-((t*.5+j*23)%40);R(sx,sy,1,1,'#bff5df99');R(sx,sy,2,2,'#bff5df22')}},
t=>{const p=Math.sin(t/12)>0;[[118,52,'#7fe0ff'],[24,54,'#ff7fd0']].forEach(([x,y,c])=>{R(x-14,y-14,28,28,c+'10');R(x-9,y-9,18,18,c+(p?'22':'16'))});[[40,0],[96,37]].forEach(([x,o])=>{const y=(t*2+o)%90;if(y<62)R(x,y,1,2,'#9fe0ff')});if((t>>2)%4==0)R(60+(t%40),30+(t%20),1,1,'#fff')
for(let i=0;i<14;i++){const fy=(t*3+i*9)%58+8,fx=63+Math.round(Math.sin(fy*.5+i)*2.5);R(fx,fy,2,3,'#bfefff99');R(fx,fy,1,2,'#fff')}
for(let s=0;s<6;s++){const sa=(t*2+s*20)%40;R(67+Math.cos(sa*.3)*(4+s),63-s*.4,1,1,'#eafffaaa')}
for(let j=0;j<12;j++){const x=(j*41+t*.3)%160,y=(j*23+t*.8)%62;R(x,y,1,1,['#5ad8f0','#ff7fd0','#fff'][j%3]+'55')}},
t=>{[[36,42,'#ff3ea0'],[74,38,'#3effd0'],[108,44,'#ffd23f']].forEach(([x,y,c],k)=>{if(((t>>3)+k*2)%7){R(x-5,y-3,18,10,c+'22');R(x,y,8,3,c);R(x+1,y+4,6,1,c);R(x-2,65,12,22,c+'14');R(x-2,65,12,1,c+'30')}});[18,62,106,150].forEach(x=>R(x-8,46,17,14,'#ffe9a022'));const cx=((t*.9)%220)-30;put(CAR,cx,58);R(cx+17,63,8,2,'#fff6a044');
for(let j=0;j<26;j++){const rx=(j*37+t*5)%180-10,ry=(j*17+t*9)%100;R(rx,ry,1,5,'#bcdcff30')}
for(let x=0;x<160;x+=3)if((x+ (t>>1))%11<2)R(x,99,2,1,'#9fd8ff55')},
t=>{for(let k=0;k<3;k++)bird(((t*.3+k*60)%190)-15,14+k*8+Math.sin(t/10+k)*3,(t>>3)&1,'#3a2a1a');const q=(t>>4)&1;for(let a=0;a<8;a++){const ag=a*Math.PI/4+q*.2;R(118+Math.cos(ag)*16,22+Math.sin(ag)*16,2,2,'#fff3a0')}
for(let y=54;y<62;y+=2){const off=Math.sin(t*.15+y)*2.5;R(0,y,160,1,'#fff6d80a');R(40+off,y,80,1,'#fff6d812')}},
t=>{for(let j=0;j<24;j++)R((j*41+t*.4*(1+(j%3)*.3))%160,46+(j*7)%17,3,1,'#bfefff');[[40,0],[104,1]].forEach(([x,k])=>putB(BOAT,x,52+k*6+Math.round(Math.sin(t/14+k*3)*1.5)));const a=(t>>6)&1;for(let k=0;k<60;k++)R(a?140+k:140-k,21-((k*.12)|0),1,2+((k*.24)|0),'#fff6a022');for(let k=0;k<3;k++)bird(((t*.5+k*55)%190)-15,12+k*7+Math.sin(t/9+k)*3,(t>>3)&1,'#fff')},
t=>{[53,107].forEach(x=>{const w=(t>>3)&1;R(x,5,1,9,'#ddd');R(x+1,5+w,6,4,'#ff5d9e');R(x+1,8+w,4,1,'#c03070')});[[18,50],[142,50]].forEach(([x,y])=>{const f=(t>>2)%3;R(x-7,y-8,15,16,'#ffa03018');R(x,y,2,6,'#6b3e1f');R(x-1,y-4-f,4,4+f,'#ffa030');R(x,y-6-f,2,3,'#ffe97a')})
const ry=['#ff5d9e22','#7fe0ff22','#ffd23f22'];for(let k=0;k<3;k++){const bx=70+k*10,ay=(t*.4)%6;T(bx-10-ay,28,22+ay*2,36,ry[k])}
const by=64+Math.sin(t/10)*3;put(book(),30+((t*.6)%12),by);const by2=70+Math.sin(t/8+2)*3;put(book(),122-((t*.5)%10),by2)},
t=>{for(let j=0;j<16;j++)if((t>>3)%5!=j%5)R((j*53)%160,(j*29)%46,1,1,'#fff');const p=(t>>3)&1;R(70,2,20,16,'#ffe9a01c');R(75,5,10,9,p?'#ffe9a033':'#ffe9a022');R(79,8,2,3,'#fff');for(let j=0;j<22;j++)R((j*37+t*.3*(1+j%3))%160,(t*.8*(1+j%2)+j*13)%100,1,1,'#fff');const u=t%260;if(u<14)R(120-u*5,6+u*2,4,1,'#fff')
const AC=['#5fd3c022','#7a5cff1c','#ff5d9e18'];for(let b=0;b<3;b++)for(let x=0;x<160;x+=2){const yy=6+b*8+Math.sin(x*.05+t*.06+b*2)*5;R(x,yy,2,5,AC[b])}
for(let k=0;k<3;k++){const fx=(k*55+t*.5)%190-15,fy=16+k*9+Math.sin(t/14+k)*4;X.drawImage(SPR.rock,Math.round(fx),Math.round(fy),10,7)}}
];
const BG=[],bgOf=i=>BG[i]||(BG[i]=(()=>{const c=document.createElement('canvas');c.width=160;c.height=100;const o=X;X=c.getContext('2d');BGS[i]();vig();X=o;return c})());
function shade(c){const g=c.getContext('2d'),w=c.width,h=c.height,d=g.getImageData(0,0,w,h),a=d.data,o=a.slice(),B=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return 1;const i=(y*w+x)*4;return !o[i+3]||(o[i]==20&&o[i+1]==18&&o[i+2]==43)};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(B(x,y))continue;const u=B(x,y-1)||B(x-1,y),n=B(x,y+1)||B(x+1,y);if(u&&!n)for(let k=0;k<3;k++)a[i+k]=Math.min(255,o[i+k]+34);else if(n&&!u)for(let k=0;k<3;k++)a[i+k]=Math.max(0,o[i+k]-38)}g.putImageData(d,0,0)}
const CH=[
{id:'belena',n:'Belena',r:'',h:'#36261f',s:'#e9b99d',b:'#25252c',p:'#404455',st:5,o:3,ac:'#d5d0cb',lan:1},
{id:'miscovicz',n:'Miscovicz',r:'',h:'#30201b',s:'#e3ae91',b:'#245aa7',p:'#2e3644',st:1,o:2,ac:'#222936',logo:1}];
const CHV={};
function chFrame(ch,v,fr,ex){const key=ch.n+v+fr+ex;return CHV[key]||(CHV[key]=spr2(10,16,()=>{
const H=ch.h,Hh=mix(H,255,.3),S=ch.s,Sd=mix(S,0,.16),B=ch.b,Bh=mix(B,255,.28),Bd=mix(B,0,.3),P=ch.p,Pd=mix(P,0,.3),D='#1a1a2e',bo=fr==5?1:0,hy=bo,st=ch.st,sd=v=='s',fr_=v=='f',ty=8+bo;
const LX=[[3,5],[2,6],[4,4],[6,2],[4,4],[3,5]][fr];
if(sd){R(LX[0],12,2,3,Pd);R(LX[0],15,2,1,'#3a2418');R(LX[1],12,2,3,P);R(LX[1],15,3,1,'#4a3020')}
else{const l=fr==1?1:0,r=fr==3?1:0;R(2,12,2,3-l,P);R(2,15-l,2,1,'#3a2418');R(6,12,2,3-r,P);R(6,15-r,2,1,'#3a2418');R(4,12,2,2,Pd)}
R(2,ty,6,5-bo,B);R(2,ty,1,5-bo,Bh);R(7,ty,1,5-bo,Bd);R(3,ty,4,1,Bh);
if(ch.o==1){R(2,ty+1,2,4-bo,Bd);R(6,ty+1,2,4-bo,Bd)}
if(ch.o==2){R(3,ty,1,5-bo,ch.ac);R(6,ty,1,5-bo,ch.ac);R(3,ty+3,4,2,mix(B,0,.2))}
if(ch.o==3&&!sd)R(5,ty,1,5-bo,Bd);
if(ch.o==4)R(2,ty-1,6,2,Bd);
if(ch.o==5){R(1,12,8,2,B);R(1,13,8,1,Bd)}else R(2,12,6,1,'#2a1a10');
if(ch.logo)R(4,ty+2-bo,2,2,ch.ac);
if(ch.lan){R(4,ty-1,1,3,'#d8d8d8');R(3,ty+1,2,1,'#e03030')}
const ax=[4,3,4,5,4,4][fr];
if(sd){R(ax,ty+1,2,2,Bd);R(ax,ty+3,2,1,S)}else{const la=fr==1?-1:fr==3?1:0;R(1,ty+1+la,1,2,B);R(1,ty+3+la,1,1,S);R(8,ty+1-la,1,2,B);R(8,ty+3-la,1,1,S)}
R(4,7+bo,2,1,Sd);
if(v=='b'){R(2,1+hy,6,7,H)}else if(sd)R(3,2+hy,5,6,S),R(8,5+hy,1,1,S);else R(2,2+hy,6,6,S);
const L=[5,1,9,1,4,3][st],hc=H;
if(st==3){R(1,1+hy,8,2,H);[2,4,6].forEach(x=>R(x,hy,1,1,H))}else if(st==4){R(1,hy,8,1,H);R(0,1+hy,10,3,H)}else if(st==5){R(1,1+hy,8,2,H);R(4,hy,3,1,H)}else{R(2,hy,6,1,hc);R(1,1+hy,8,2,hc)}
R(2,1+hy,3,1,mix(hc,255,.3));
if(fr_){R(1,3+hy,1,L,H);R(8,3+hy,1,L,H);R(2,3+hy,2,1,H);R(6,3+hy,2,1,H)}
else if(sd){R(1,3+hy,2,L,H);R(6,3+hy,2,1,H)}
else R(1,3+hy,8,Math.min(L+2,7),H);
if(st==1){if(sd)R(7,2+hy,3,1,mix(hc,0,.3));else if(fr_)R(1,3+hy,8,1,mix(hc,0,.3))}
if(ch.fg&&v!='b'){const bC=mix(H,0,.05);if(sd)R(6,6+hy,2,1,bC);else R(3,6+hy,4,1,bC)}
if(v!='b'){const ey=(x,y)=>{if(ex==1||ex==2)R(x,y+1,1,1,D);else{R(x,y,1,2,D);R(x,y,1,1,mix(D,255,.55))}},mo=ex==2?['#8a2a3a','#fff']:ex==3?['#8a2a3a']:['#b84a5a'];
if(sd){ey(6,4+hy);if(!ch.fg){if(ex==2){R(6,6+hy,3,1,mo[0]);R(7,6+hy,1,1,'#fff')}else R(6,6+hy,2,ex==3?2:1,mo[0])}R(5,6+hy,1,1,'#f0909a');if(ch.g){R(5,3+hy,4,1,D);R(5,4+hy,1,2,D)}}
else{ey(3,4+hy);ey(6,4+hy);if(!ch.fg){if(ex==2){R(3,6+hy,4,1,mo[0]);R(4,6+hy,2,1,'#fff')}else R(4,6+hy,2,ex==3?2:1,mo[0])}R(2,6+hy,1,1,'#f0909a');R(7,6+hy,1,1,'#f0909a');if(ch.g){R(2,3+hy,6,1,D);R(2,4+hy,1,2,D);R(7,4+hy,1,2,D);R(4,4+hy,2,1,D)}}
if(ex==3)R(8,1+hy,1,2,'#9fe0ff')}
}))}
function spr(c,ch,x,y,k){const cv=chFrame(ch,'f',0,0);c.drawImage(cv,x,y,cv.width*k,cv.height*k)}
function drawCh(w,t){const ch=CH[w.ch],v=w.vw||'s',fr=w.mv?1+((t>>2)&3):((t>>5)&1?5:0),ex=w.inv>36?3:w.happy>0?2:(t%110<4?1:0),cv=chFrame(ch,v,fr,ex),x=Math.round(w.px)-6,y=Math.round(w.py)-17-(w.mv&&(fr==2||fr==4)?1:0);
if(v=='s'&&w.dir<0){X.save();X.translate(x+cv.width,y);X.scale(-1,1);X.drawImage(cv,0,0);X.restore()}else X.drawImage(cv,x,y)}
const owl=(bl,bk,m)=>spr2(22,24,()=>{const N='#14122b';T(1,0,6,7,'#0b4a8f');T(15,0,6,7,'#0b4a8f');disc(11,13,9,'#1c78d0');disc(10,11,6,'#2a86e0');R(1,13,3,7,'#0b4a8f');R(18,13,3,7,'#0b4a8f');disc(11,18,5,'#ffc85a');for(let k=0;k<3;k++)R(8+k*2,17+(k%2),1,2,'#F7941D');
disc(7,10,4,'#fff');disc(15,10,4,'#fff');
if(bl){R(4,10,7,1,N);R(12,10,7,1,N)}else if(m==1){[5,13].forEach(x=>{R(x,10,1,1,N);R(x+1,9,2,1,N);R(x+3,10,1,1,N)})}else{disc(8,10,2,N);disc(14,10,2,N);R(7,9,1,1,'#fff');R(13,9,1,1,'#fff')}
if(m==2){R(4,5,5,1,N);R(13,5,5,1,N)}if(m==1){R(3,14,2,1,'#ff8aa0');R(17,14,2,1,'#ff8aa0')}
V(9,13,4,4,'#F7941D');if(bk)R(10,15,2,2,'#8a2a3a');
R(3,2,16,2,'#10214a');R(6,0,10,2,'#10214a');R(18,3,1,6,'#F7941D');R(17,9,3,1,'#F7941D');R(7,22,3,2,'#F7941D');R(12,22,3,2,'#F7941D')});
const OWLC={},OWL=(b,k,m)=>OWLC[''+b+k+m]||(OWLC[''+b+k+m]=owl(b,k,m));
const shield=(x0,y0,w,h,c)=>{for(let y=0;y<h;y++){const ww=y<h*.6?w:Math.max(2,Math.round(w*(1-(y-h*.6)/(h*.4))));R(x0+((w-ww)>>1),y0+y,ww,1,c)}};
const badge=k=>spr2(20,22,()=>{shield(0,0,20,22,'#F7941D');shield(2,2,16,18,'#0b4a8f');R(3,3,14,1,'#2a86e0');
if(k=='s'){R(5,6,4,2,'#ff4d6d');R(11,6,4,2,'#ff4d6d');R(4,8,12,3,'#ff4d6d');R(5,11,10,1,'#ff4d6d');R(7,12,6,1,'#ff4d6d');R(8,13,4,1,'#ff4d6d');R(9,14,2,1,'#ff4d6d');R(6,7,1,2,'#ffb0c0')}
else if(k=='h'){disc(10,10,5,'#9fe0ff');disc(10,10,2,'#0b4a8f');[[10,3],[10,15],[3,10],[15,10]].forEach(([x,y])=>R(x-1,y,3,3,'#9fe0ff'))}
else{T(6,4,8,7,'#ffd23f');V(4,8,12,7,'#ffd23f');R(9,7,2,2,'#fff6c8')}});
const BADGE={s:badge('s'),h:badge('h'),b:badge('b')};
const TROPHY=spr2(18,22,()=>{R(4,2,10,8,'#ffc85a');V(4,10,10,4,'#ffc85a');R(0,3,4,1,'#ffc85a');R(0,3,1,6,'#ffc85a');R(0,8,4,1,'#ffc85a');R(14,3,4,1,'#ffc85a');R(17,3,1,6,'#ffc85a');R(14,8,4,1,'#ffc85a');R(6,3,2,6,'#fff6c8');R(10,4,1,5,'#e0a030');R(8,14,2,4,'#e0a030');R(5,18,8,3,'#F7941D');R(6,18,6,1,'#ffc85a');R(8,5,2,2,'#F7941D')});
const FT={S:['.####','#....','#....','.###.','....#','....#','####.'],E:['#####','#....','#....','####.','#....','#....','#####'],N:['#...#','##..#','##..#','#.#.#','#..##','#..##','#...#'],A:['.###.','#...#','#...#','#####','#...#','#...#','#...#'],C:['.####','#....','#....','#....','#....','#....','.####'],K:['#...#','#..#.','#.#..','##...','#.#..','#..#.','#...#'],I:['#####','..#..','..#..','..#..','..#..','..#..','#####'],L:['#....','#....','#....','#....','#....','#....','#####']};
const WD=(s,x,y,k,c,r0=0,r1=7)=>[...s].forEach((ch,li)=>FT[ch].forEach((row,cy)=>{if(cy>=r0&&cy<r1)[...row].forEach((v,cx)=>{if(v=='#')R(x+(li*6+cx)*k,y+cy*k,k,k,c)})}));
function paintLogo(cv){cv.width=104;cv.height=48;const o=X;X=cv.getContext('2d');
const LG=(s,x,y,k,f,hi,lo)=>{WD(s,x+2,y+3,k,'#02101f');[[-2,0],[2,0],[0,-2],[0,2],[-2,-2],[2,2],[-2,2],[2,-2]].forEach(d=>WD(s,x+d[0],y+d[1],k,'#031226'));[[-1,0],[1,0],[0,-1],[0,1]].forEach(d=>WD(s,x+d[0],y+d[1],k,'#1c78d0'));WD(s,x,y,k,f);WD(s,x,y,k,hi,0,3);WD(s,x,y,k,lo,5,7)};
LG('SENAC',8,5,3,'#FFC700','#ffe066','#c49000');LG('SKILLS',17,29,2,'#ffffff','#ffffff','#a8d4ff');
R(94,4,1,5,'#fff');R(92,6,5,1,'#fff');R(5,26,1,3,'#fff');R(4,27,3,1,'#fff');X=o}
const ico=(rows,pal)=>mkS(rows,pal).toDataURL();
const IC={map:ico(['oooooooooooo','oPPPPPPPPPPo','oPDPPPPPPXXo','oPPDPPPPPXXo','oPPPDPPPPPPo','oPPPPDDPPPPo','oPPPPPPDPPPo','oPPPPPPPDPPo','oPPPPPPPPPPo','oPPPPPPPPPPo','oooooooooooo'],{P:'#f6e6b4',D:'#c4660a',X:'#e0407a'}),
bolt:ico(['.....oooo...','....oYYYo...','...oYYYo....','..oYYYYYYo..','...ooYYYo...','....oYYo....','...oYYo.....','...oYo......','...oo.......'],{Y:'#ffd23f'}),
book:ico(['oooooooooooo','oPPPPoPPPPPo','oPkkPoPkkkPo','oPPPPoPPPPPo','oPkkkoPkkPPo','oPPPPoPPPPPo','oPkkPoPkkkPo','oPPPPoPPPPPo','oRRRRoRRRRRo','oooooooooooo'],{P:'#f6e6b4',k:'#8a6a3a',R:'#F7941D'}),
heart:ico(RW.heart,{R:'#ff4d6d'}),
gear:ico(['....oooo....','.o..oGGo..o.','oGooGGGGooGo','.oGGGggGGGo.','..oGgoogGo..','oGGGo..oGGGo','oGGGo..oGGGo','..oGgoogGo..','.oGGGggGGGo.','oGooGGGGooGo','.o..oGGo..o.','....oooo....'],{G:'#7cc4ff',g:'#3a8ad8'})};
const AMB=[[14,'#ffb0d0',.3,.25,1],[12,'#a8d868',-.25,.4,2],[18,'#cdb8ff88',.1,-.15,1],[28,'#9fb8ff99',-.5,2.6,1],[22,'#fff0b0aa',1.8,.1,1],[16,'#ffffffaa',.6,-.3,1],[16,'#ffb050',.1,-.55,1],null];
function amb(t,i){const [n0,c,vx,vy,z]=AMB[i],n=SET.reduced?Math.ceil(n0/2):n0;for(let j=0;j<n;j++)R(((j*53+t*vx)%160+160)%160,((j*31+t*vy+Math.sin(t/20+j)*3)%100+100)%100,z,z,c)}
function vig(){[['44',0],['2c',3],['1a',6],['0c',9]].forEach(([a,k])=>{const c='#000000'+a;R(k,k,160-2*k,3,c);R(k,97-k,160-2*k,3,c);R(k,k+3,3,94-2*k,c);R(157-k,k+3,3,94-2*k,c)})}
function banner(i){const d=document.createElement('div');d.className='bn';const title='Tarefas nas lojas';d.innerHTML=`<small>FASE ${i+1} / ${P.length} &bull; ${title}</small><b>${P[i].n}</b>`;$('.stage').appendChild(d)}
const FARCFG=[{c:'#2f8f46',y:50,a:3,f:.1},{c:'#0f3a20',y:48,a:4,f:.08},{c:'#3a1a5a',y:36,a:2,f:.15},{c:'#152a55',y:44,a:2,f:.1},{c:'#c89a52',y:48,a:3,f:.09},{c:'#0c3a5a',y:46,a:2,f:.12},{c:'#2a3a6a',y:38,a:5,f:.07},{c:'#201040',y:33,a:3,f:.1}];
function drawFar(i,t){if(SET.reduced)return;const cfg=FARCFG[i];X.save();X.globalAlpha=.4;hills(cfg.y,cfg.a,cfg.f,t*.025,cfg.c,mix(cfg.c,255,.18));X.restore();
if(i==3){X.save();X.globalAlpha=.6;for(let k=0;k<7;k++){const wx=((k*23+t*.3)%176)-8,wy=cfg.y-8-((k*7)%12),bh=8+(k%4)*4;R(wx,wy,4,bh,'#0a1430');if((t>>3)%6==k)R(wx+1,wy+2,2,1,'#ffd23f')}X.restore()}
if(i==7){X.save();for(let b=0;b<2;b++){X.globalAlpha=.18-b*.05;for(let x=0;x<160;x+=2){const yy=cfg.y-10-b*7+Math.sin(x*.05+t*.03+b*2)*4;R(x,yy,2,3,b?'#5a3aff':'#3affd0')}}X.restore()}}
function drawNear(i,t){if(SET.reduced)return;X.save();X.globalAlpha=.16;const c=FARCFG[i].c,off=(t*.6)%40;for(let x=-40;x<200;x+=40){R(x+off,90,26,8,mix(c,255,.25));R(x+off-14,93,20,6,mix(c,255,.2))}X.restore()}
function drawScene(w,t){const i=w.i;X.drawImage(bgOf(i),0,0);drawFar(i,t);AN[i](t);AMB[i]&&amb(t,i);w.draw&&w.draw(t);
const E=w.ob.map(o=>[o.y,()=>{const p=SPR[o.n];R(o.x-p.width/2+1,o.y-1,p.width-2,2,'#00000044');X.drawImage(p,Math.round(o.x-p.width/2),Math.round(o.y-p.height))}]);
w.en.forEach(o=>E.push([o.y,()=>drawEn(o,t)]));
E.push([w.py,()=>{if(w.inv>0&&w.inv<=36&&((t>>2)&1))return;R(w.px-5,w.py-1,10,2,'#00000055');drawCh(w,t)}]);
E.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
drawNear(i,t);
w.fx.forEach(f=>{const r=f.t/2;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>R(f.x+a[0]*r,f.y+a[1]*r,2,2,f.c))});
if(w.hp!=null)for(let k=0;k<3;k++)X.drawImage(k<w.hp?SPR.heart:SPR.heartE,4+k*9,3);
if(w.cf)for(let j=0;j<(SET.reduced?12:28);j++)R((j*37+t*2)%160,(t*3+j*11)%100,2,2,['#ff5d9e','#ffd23f','#5ec8f2','#5fd35f'][j%4]);
R(0,96,160,4,'#00000040')}
function stage(cv,i,ch,cf){
  wrap(cv);
  resetArenaInput();
  const w=W={i,ch,px:cf?80:30,py:90,dir:1,mv:false,play:false,auto:!cf,cf,fx:[],hp:null,inv:0,ob:[],en:[],vw:'s',happy:0,
    vx:0,vy:0,z:0,vz:0,jumpBuffer:0,landTicks:0,dash:0,dashCooldown:0,motion:'idle',stride:0};
  stopStage?.();
  stopStage=playStage(cv,w);
  return w;
}

/* ---------- Perguntas ---------- */
const TG={com:['Comunicação','você traduz ideias complexas em mensagens claras','praticar resumos curtos e pedir feedback sobre clareza'],lid:['Liderança','você organiza o grupo e dá direção','treinar delegação e decidir com apoio da equipe'],emp:['Empatia','você percebe emoções alheias e acolhe','praticar escuta ativa, sem pressa de dar soluções'],cri:['Criatividade','você encontra caminhos novos quando faltam recursos','experimentar brainstorms e pequenos projetos paralelos'],equ:['Trabalho em equipe','você coopera e divide o peso do trabalho','aceitar e oferecer ajuda com mais frequência'],ada:['Adaptação','você aprende rápido diante de mudanças','explorar ferramentas novas com curiosidade, sem esperar treinamento'],con:['Resolução de conflitos','você media conversas difíceis com calma','estudar comunicação não violenta e técnicas de mediação'],
log:['Lógica','seu raciocínio identifica padrões com facilidade','resolver desafios de lógica e quebra-cabeças toda semana'],pro:['Programação','você entende a lógica por trás do código','fazer um curso introdutório de algoritmos e programação'],dad:['Análise de dados','você lê números com segurança','praticar estatística básica e leitura de gráficos'],fer:['Ferramentas','você escolhe bem a ferramenta certa para cada tarefa','conhecer melhor planilhas e ferramentas digitais do dia a dia'],idi:['Idiomas','você tem uma boa base para se comunicar em outras línguas','dedicar 15 minutos por dia a um idioma'],tec:['Conhecimento técnico','você domina conceitos técnicos essenciais','estudar fundamentos de TI e segurança digital'],prf:['Competência profissional','você conhece práticas profissionais de gestão','aprender noções de gestão de projetos e planejamento']};
const QS=[
{boss:'relogio',q:'O Relógio Implacável bloqueia a passagem e pergunta: quando tudo parece urgente ao mesmo tempo, como você decide o que fazer primeiro?',o:[['Listo tudo, meço o impacto de cada tarefa e sigo os dados',{g:'dad',k:'h'}],['Converso com quem depende de mim e ajustamos as prioridades juntos',{g:'com',k:'s'}],['Confio no instinto e começo pelo que sinto mais urgente',{g:'ada',k:'s'}]]},
{boss:'nevoa',q:'A Névoa da Dúvida sussurra: numa decisão sem informação suficiente, qual é o seu primeiro movimento?',o:[['Peço a opinião de outras pessoas para enxergar ângulos que não vi',{g:'emp',k:'s'}],['Busco mais dados antes de decidir, mesmo que demore',{g:'dad',k:'h'}],['Sigo um raciocínio lógico, passo a passo, até eliminar as dúvidas',{g:'log',k:'h'}]]},
{boss:'espelho',q:'O Espelho de Cristal reflete quem você é. O que mais pesa na sua forma de trabalhar?',o:[['Minha empatia: percebo rápido o que as pessoas sentem',{g:'emp',k:'s'}],['Minha lógica: gosto de resolver problemas passo a passo',{g:'log',k:'h'}],['Meu domínio técnico: aprendo ferramentas novas rápido e a fundo',{g:'tec',k:'h'}]]},
{boss:'ia',q:'A IA Sobrecarregada pisca e trava diante de você. Como reage a uma ferramenta nova e ainda instável?',o:[['Proponho à equipe revisar o processo antes de adotar algo novo',{g:'lid',k:'s'}],['Estudo a documentação e testo cada função com calma',{g:'tec',k:'h'}],['Investigo o erro até entender exatamente o que está por trás dele',{g:'pro',k:'h'}]]},
{boss:'esfinge',q:'A Esfinge dos Enigmas propõe um desafio sem solução óbvia. Qual é o seu primeiro passo?',o:[['Quebro o problema em partes menores e sigo um método',{g:'log',k:'h'}],['Brinco com ideias improváveis até uma delas fazer sentido',{g:'cri',k:'s'}],['Reúno pessoas com olhares diferentes para pensar junto comigo',{g:'equ',k:'s'}]]},
{boss:'leviata',q:'O Leviatã da Mudança emerge e vira tudo de cabeça para baixo: um projeto muda de rumo da noite para o dia. E você?',o:[['Acalmo a equipe e mantenho todo mundo remando junto',{g:'equ',k:'s'}],['Reorganizo o plano com novos prazos e recursos',{g:'prf',k:'h'}],['Busco a ferramenta certa para remontar o plano rápido',{g:'fer',k:'h'}]]},
{boss:'guardiao',q:'O Guardião dos Tomos pergunta como você aprende algo novo. Qual caminho escolhe?',o:[['Me aprofundo sozinho até dominar o tema por completo',{g:'tec',k:'h'}],['Aprendo junto com outras áreas, trocando conhecimento',{g:'equ',k:'s'}],['Ensino o que aprendo para outras pessoas, para fixar melhor',{g:'com',k:'s'}]]},
{boss:'fenix',q:'O Fênix do Futuro pergunta sobre sua visão de carreira: como você lidera o seu próprio caminho?',o:[['Inspiro e envolvo as pessoas ao redor na minha visão',{g:'lid',k:'s'}],['Defino metas claras com indicadores de progresso',{g:'prf',k:'h'}],['Acompanho os números para validar se a visão está dando certo',{g:'dad',k:'h'}]]}
];
const resetScore=()=>{sc={s:0,h:0};tg={};decisions=[]};

/* ---------- Interface ---------- */
function hud(txt,p){const h=$('#hud');if(txt==null){h.hidden=true;side();return}h.hidden=false;h.innerHTML=`<canvas id="hc" width="12" height="18"></canvas><div><div>${S.nome}: ${txt}</div><div class="bar"><i style="width:${p}%"></i></div></div><div class="logo-s">SENAC<br>SKILLS</div>`;$('#hc').getContext('2d').drawImage(chFrame(CH[S.ch],'f',0,0),0,0,12,18);side()}

const SAVE_K='senacSkillsSave',SET_K='senacSkillsSettings';
let SET={reduced:false,contrast:false,calm:false,peace:false,volume:65};(function(){try{const r=localStorage.getItem(SET_K);if(r)SET=Object.assign(SET,JSON.parse(r),{reduced:false})}catch(e){}})();
function syncMotion(){document.body.classList.toggle('reduced-vfx',SET.reduced);document.body.classList.toggle('high-contrast',SET.contrast)}
syncMotion();
function saveSettings(){syncMotion();try{localStorage.setItem(SET_K,JSON.stringify({...SET,reduced:undefined}))}catch(e){}}
function saveGame(){try{localStorage.setItem(SAVE_K,JSON.stringify({nome:S.nome,ch:S.ch,heroId:CH[S.ch].id,ph:Math.min(S.progress||0,P.length-1),progress:S.progress||0,stageResume:S.stageResume,sc,tg,decisions,campaign:globalThis.SENAC_CAMPAIGN_VERSION||'eight'}))}catch(e){}}
function loadGame(){try{const r=localStorage.getItem(SAVE_K);if(!r)return null;const data=JSON.parse(r);data.ch=data.heroId?Math.max(0,CH.findIndex(c=>c.id===data.heroId)):({6:0,7:0,8:1}[data.ch]??0);return data}catch(e){return null}}
function clearSave(){sessionStorage.removeItem("senacTeam");S.stageResume=null;try{localStorage.removeItem(SAVE_K)}catch(e){}}
function confirmSaveChange(label, onConfirm){
  if(!loadGame()){onConfirm();return;}
  const dialog=document.createElement('dialog');
  dialog.className='save-confirm';dialog.setAttribute('aria-labelledby','save-title');
  dialog.innerHTML=`<h2 id="save-title">Já existe uma jornada salva</h2><p>Se confirmar, o progresso salvo será apagado deste dispositivo.</p><div><button class="btn alt" autofocus>Manter minha jornada</button><button class="btn">${esc(label)}</button></div>`;
  const [keep,discard]=dialog.querySelectorAll('button');
  dialog.onclose=()=>dialog.remove();keep.onclick=()=>dialog.close();
  discard.onclick=()=>{dialog.close();onConfirm();};
  app.append(dialog);dialog.showModal();
}
function volumeControl(id){
  return `<label class="city-volume" for="${id}">Volume <output for="${id}">${SET.volume}%</output><input type="range" id="${id}" min="0" max="100" step="5" value="${SET.volume}"></label>`;
}
function bindVolume(id){
  const input=$('#'+id);
  input.oninput=()=>{SET.volume=Number(input.value);input.previousElementSibling.value=SET.volume+'%';saveSettings();};
  input.onchange=()=>{unlockCitySound();citySound('collect');};
}
function introScreen(screen,back){
  clr();nav(back);hud(null);
  document.body.classList.remove('playing');
  document.body.classList.toggle('splash',screen==='opening');
  document.body.dataset.intro=screen;
  $('#hm').hidden=true;
}
const titleWord=(word,offset)=>`<span class="title-word" aria-hidden="true">${Array.from(word,(letter,i)=>`<span class="title-letter" style="--letter-index:${offset+i}">${letter}</span>`).join('')}</span>`;
function introHeading(label,tag='h1'){
  let offset=0;
  const words=label.split(' ').map(word=>{
    const markup=titleWord(word,offset);
    offset+=Array.from(word).length;
    return markup;
  });
  return `<${tag} class="intro-wave" aria-label="${label}">${words.join(' ')}</${tag}>`;
}
function splash(){introScreen('opening',null);S.ph=-1;S.mode='';const sv=loadGame();

app.innerHTML=`<section class="intro-copy opening-copy"><div class="intro-brand"><img src="assets/branding/senac-cover.png" alt="Senac"></div><h1 class="opening-title" aria-label="SENAC SKILLS">${titleWord('SENAC',0)}${titleWord('SKILLS',5)}</h1><p>Explore o bairro, teste seus conhecimentos e descubra seu jeito de agir.</p><div class="opening-actions">
<button class="intro-button primary" id="sNew">Iniciar novo jogo</button>
<button class="intro-button" id="sCont" ${sv?'':'disabled'}>Continuar jogo${sv?` <small>${sv.progress===P.length?'Bairro explorado':esc(P[sv.ph].n)} · ${sv.progress??sv.ph}/${P.length} concluídas</small>`:''}</button>
<div class="opening-utilities"><button class="intro-link" id="sSet">Configurações</button><button class="intro-link" id="sExit">Sair</button></div>
</div><footer class="opening-credit"><span>Desenvolvido por</span> <strong>Matheus Miscovicz</strong> <span class="credit-role">Aprendiz Bahniuk</span></footer></section>`;
$('#sNew').onclick=()=>confirmSaveChange('Iniciar e apagar o progresso',()=>{clearSave();resetScore();S.progress=0;S.nome='';S.ch=0;title()});
if(sv){
  const resume=$('#sCont');
  resume.classList.add('primary');
  $('#sNew').classList.remove('primary');
  $('#sNew').before(resume);
}
if(sv)$('#sCont').onclick=()=>{S.nome=sv.nome;S.ch=sv.ch||0;sc=sv.sc&&sv.sc.s!=null?sv.sc:{s:0,h:0};tg=sv.tg||{};decisions=sv.decisions||[];S.progress=sv.progress??sv.ph??0;S.stageResume=sv.stageResume;S.mode='Jornada';mapScreen(Math.min(S.progress,P.length-1))};
$('#sSet').onclick=settingsScreen;$('#sExit').onclick=()=>window.close()}
function settingsScreen(){introScreen('settings',splash);
app.innerHTML=`<section class="intro-copy"><h1>Configurações</h1><p>Ajuste a leitura, o som e o ritmo da jornada.</p>${volumeControl('volume')}<button class="intro-button" id="contrast">Alto contraste</button><button class="intro-button" id="calm">Ritmo tranquilo</button><button class="intro-link" id="clr">Apagar progresso salvo</button><p id="clrMsg" role="status"></p></section>`;
bindVolume('volume');
for(const [id,key] of [['contrast','contrast'],['calm','calm']]){const button=$('#'+id);button.setAttribute('aria-pressed',SET[key]);button.onclick=()=>{SET[key]=!SET[key];saveSettings();button.setAttribute('aria-pressed',SET[key])}};
$('#clr').onclick=()=>confirmSaveChange('Apagar progresso',()=>{clearSave();$('#clrMsg').textContent='Não há uma jornada salva.'})}
function title(){introScreen('welcome',splash);S.ph=-1;S.mode='';
app.innerHTML=`<section class="intro-copy">${introHeading('Como podemos chamar você?')}<form id="welcome-form"><label for="nm">Seu nome</label><input id="nm" maxlength="14" autocomplete="off" aria-describedby="er"><p id="er" role="alert"></p><button class="intro-button primary" id="go">Escolher personagem</button></form></section>`;
const name=$('#nm');$('#welcome-form').onsubmit=e=>{e.preventDefault();const value=name.value.trim();if(!value){$('#er').textContent=say('noname');name.setAttribute('aria-invalid','true');name.focus();return}S.nome=esc(value);pickChar()};name.focus({preventScroll:true})}
function pickChar(){introScreen('heroes',title);
app.innerHTML=`<section class="hero-select"><header>${introHeading('Escolha seu personagem')}</header><div class="hero-scroll-controls"><button class="intro-button" id="hero-prev" aria-label="Personagem anterior">←</button><p id="hero-position" role="status" aria-live="polite"></p><button class="intro-button" id="hero-next" aria-label="Próximo personagem">→</button></div><div class="chars hero-carousel" role="group" aria-label="Personagens" aria-describedby="hero-scroll-help">${CH.map((c,i)=>`<button class="ch" aria-pressed="${i===S.ch}"><div class="hero-portrait"><canvas width="256" height="384" aria-hidden="true"></canvas></div><span><b>${c.n}</b></span></button>`).join('')}</div><div class="hero-dots" aria-hidden="true">${CH.map(()=>'<i></i>').join('')}</div><p id="hero-scroll-help">Use as setas, a roda do mouse ou deslize para ver os personagens.</p><button class="intro-button primary" id="ok">Confirmar personagem</button></section>`;
const buttons=[...app.querySelectorAll('.ch')];
const rail=$('.hero-carousel');
const updateHeroDepth=()=>{
  const center=rail.scrollLeft+rail.clientWidth/2;
  buttons.forEach(button=>button.style.setProperty('--hero-distance',SET.reduced?0:Math.min(1,Math.abs(button.offsetLeft+button.offsetWidth/2-center)/(button.offsetWidth*1.5))));
};
rail.addEventListener('scroll',updateHeroDepth,{passive:true});
const centerHero=(smooth=true)=>{
  const selected=buttons[S.ch];
  rail.scrollTo({left:selected.offsetLeft-(rail.clientWidth-selected.offsetWidth)/2,behavior:smooth&&!SET.reduced?'smooth':'instant'});
  $('#hero-prev').disabled=S.ch===0;$('#hero-next').disabled=S.ch===buttons.length-1;
  $('#hero-position').textContent=CH[S.ch].n+' · '+(S.ch+1)+' de '+buttons.length;
  app.querySelectorAll('.hero-dots i').forEach((dot,i)=>dot.classList.toggle('active',i===S.ch));
  updateHeroDepth();
};
rail.addEventListener('scrollend',()=>{
  if(!rail.isConnected || !rail.clientWidth)return;
  const center=rail.scrollLeft+rail.clientWidth/2;
  const distance=button=>Math.abs(button.offsetLeft+button.offsetWidth/2-center);
  const nearest=buttons.reduce((best,button)=>distance(button)<distance(best)?button:best);
  if(nearest!==buttons[S.ch])nearest.click();
});
const portraits=buttons.map(button=>$('canvas',button).getContext('2d'));
let selectedAt=performance.now();
const draw=()=>{
  const now=performance.now();
  portraits.forEach((ctx,i)=>{
    const {width,height}=ctx.canvas;
    const age=now-selectedAt;
    const stepping=!SET.reduced&&i===S.ch&&age<720;
    const gestures=[['f',2,8],['s',1,6],['f',1,7],['f',1,12],['s',1,8]];
    const [direction,frame,heightOffset]=gestures[i];
    const pulse=stepping?Math.sin(Math.PI*age/720):0;
    const lift=SET.reduced?0:Math.round(pulse*heightOffset);
    ctx.clearRect(0,0,width,height);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(chFrame(CH[i],stepping&&age<420?direction:'f',stepping&&age<420?frame:0,0),0,-lift,width,height);
  });
};
draw();if(!SET.reduced)timers.push(setInterval(()=>{if(!document.hidden)draw()},100));
buttons.forEach((button,i)=>button.onclick=()=>{
  S.ch=i;selectedAt=performance.now();
  buttons.forEach((candidate,j)=>{candidate.setAttribute('aria-pressed',j===i);candidate.classList.remove('hero-picked')});
  void button.offsetWidth;button.classList.add('hero-picked');draw();centerHero();
});
$('#hero-prev').onclick=()=>buttons[Math.max(0,S.ch-1)].click();
$('#hero-next').onclick=()=>buttons[Math.min(buttons.length-1,S.ch+1)].click();
rail.addEventListener('keydown',event=>{
  const next={ArrowLeft:S.ch-1,ArrowRight:S.ch+1,Home:0,End:buttons.length-1}[event.key];
  if(next==null)return;event.preventDefault();
  const button=buttons[clamp(next,0,buttons.length-1)];button.click();button.focus({preventScroll:true});
});
rail.addEventListener('wheel',event=>{
  if(event.ctrlKey||event.shiftKey||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
  const direction=Math.sign(event.deltaY),canScroll=direction>0?rail.scrollLeft<rail.scrollWidth-rail.clientWidth-1:rail.scrollLeft>1;
  if(!canScroll)return;
  event.preventDefault();rail.scrollBy({left:event.deltaY*(event.deltaMode===1?20:event.deltaMode===2?rail.clientWidth:1),behavior:SET.reduced?'instant':'smooth'});
},{passive:false});
centerHero(false);
$('#ok').onclick=menu}
function menu(){introScreen('modes',pickChar);S.mode='Menu';S.ph=-1;
const mode=(id,title,copy,world,camera)=>`<button class="mode-choice" id="${id}"><canvas class="mode-art" width="960" height="600" data-world="${world}" data-camera="${camera}" aria-hidden="true"></canvas><span class="mode-copy">${introHeading(title,'b')}<small>${copy}</small></span><span class="mode-arrow" aria-hidden="true">→</span></button>`;
app.innerHTML=`<section class="mode-select"><header>${introHeading('Como você quer jogar?')}<button class="intro-link" id="m4">Trocar personagem</button></header><div class="mode-grid">${mode('m1','Exploração','Controle seu personagem e descubra os cinco lugares do bairro.',0,46)}${mode('m2','Descubra o seu perfil','Oito situações para descobrir como você prefere agir.',4,93)}${mode('m3','Quiz Skills','Dez situações com gabarito, explicações e revisão dos erros.',1,35)}</div></section>`;
$('#m1').onclick=journey;$('#m2').onclick=quick;$('#m3').onclick=train;$('#m4').onclick=pickChar}
/* ---------- Jornada ---------- */
const P=[
{n:'Vila Inicial',it:'gemB',ob:['tree','tree','tree','rock','rock'],en:['relogio'],boss:'relogio',t:'c',k:5,col:'#5ec8f2',obj:'Colete 5 cristais espalhados pela vila, longe do Relógio Implacável.',i:'{nome}, a vila acordou com o sol! O Relógio Implacável marca cada segundo: colete os cristais antes que o tempo se esgote.'},
{n:'Floresta Sussurrante',ob:['tree','tree','tree','tree','rock'],en:['nevoa'],boss:'nevoa',t:'m',k:3,obj:'Repita a trilha de luz enquanto a Névoa da Dúvida ronda por perto.',i:'As árvores sussurram o seu nome, {nome}. A Névoa da Dúvida espreita: repita a trilha de luz para atravessar.'},
{n:'Caverna Cristalina',ob:['crysB','crysB','crysP','rockP','rockP'],en:['espelho','spike'],boss:'espelho',t:'t',k:2,obj:'Atravesse a caverna até a bandeira, desviando do Espelho de Cristal e dos espinhos.',i:'Aqui dentro cada passo ecoa, {nome}. O Espelho de Cristal reflete cada escolha sua: atravesse até a saída.'},
{n:'Cidade Neon',it:'key',ob:['crate','crate','crate','barrel','barrel'],en:['ia'],boss:'ia',t:'c',k:6,col:'#ffd23f',obj:'Recolha 6 chaves de acesso enquanto a IA Sobrecarregada patrulha os prédios.',i:'As luzes da Cidade Neon piscam para você, {nome}. A IA Sobrecarregada falha e dispara: recolha as chaves e destrave a central.'},
{n:'Deserto das Pirâmides',ob:['cactus','cactus','cactus','cactus','rockT','rockT'],en:['esfinge','spike'],boss:'esfinge',t:'m',k:4,obj:'Decifre a sequência de runas sob o olhar da Esfinge dos Enigmas.',i:'O calor distorce o horizonte, {nome}. A Esfinge dos Enigmas observa: decifre as runas para entrar na pirâmide.'},
{n:'Cais do Mar Infinito',ob:['barrel','barrel','crate','crate'],en:['leviata'],boss:'leviata',t:'t',k:3,obj:'Cruze o cais até a bandeira, desviando do Leviatã da Mudança.',i:'As ondas têm compasso próprio, {nome}. O Leviatã da Mudança emerge das águas: cruze o cais sem tocá-lo.'},
{n:'Castelo dos Saberes',it:'scroll',ob:['statue','statue','crate','crate'],en:['guardiao'],boss:'guardiao',t:'c',k:7,col:'#ff5d9e',obj:'Reúna 7 pergaminhos enquanto o Guardião dos Tomos vigia a biblioteca.',i:'Os portões se abriram, {nome}! O Guardião dos Tomos protege cada pergaminho: reúna-os antes que a biblioteca feche.'},
{n:'Torre do Horizonte',ob:['rock','rock','rock','statue','crysB'],en:['fenix'],boss:'fenix',t:'m',k:5,obj:'Complete o código luminoso enquanto o Fênix do Futuro sobrevoa a torre.',i:'Última subida, {nome}! O Fênix do Futuro observa do alto: repita o código luminoso para acender o farol.'}
];
function journey(){const saved=loadGame();if(saved&&saved.nome!==S.nome){confirmSaveChange('Começar outra jornada',()=>{clearSave();journey();});return}resetScore();S.progress=0;S.stageResume=null;if(saved){S.progress=saved.progress??saved.ph??0;S.stageResume=saved.stageResume;sc=saved.sc||sc;tg=saved.tg||{};decisions=saved.decisions||[]}S.mode='Jornada';mapScreen(Math.min(S.progress,P.length-1))}

function phaseScreen(i,resume=false){clr();nav(toggleStagePause);$('#bk').textContent='Pausa';$('#hm').hidden=true;S.ph=i;document.body.classList.add('playing');document.body.classList.remove('splash');const p=P[i];
app.innerHTML=`<div class="pstage"><canvas id="c" width="160" height="100"></canvas></div><div class="dpad" id="dp"><i></i><button data-k="u" aria-label="Cima">▲</button><i></i><button data-k="l" aria-label="Esquerda">◀</button><button data-k="d" aria-label="Baixo">▼</button><button data-k="r" aria-label="Direita">▶</button></div><details class="pinfo"><summary>?</summary><div class="panel"><h2>Fase ${i+1}: ${p.n}</h2><p>${fx(p.i)}</p><p>Objetivo: ${p.obj}</p><p class="keyboard-help"><small>Mover: setas ou WASD. Shift para correr, X para sprint, C para agachar, J para pular, Espaço para esquivar e Esc para pausar.</small></p><div id="chal"></div><p id="st"></p></div></details>`;
app.querySelectorAll('#dp button').forEach(b=>bindArenaButton(b,b.dataset.k));
const w=stage($('#c'),i,S.ch);banner(i);w.play=true;w.auto=false;w.hp=3;w.px=12;w.py=88;
const dn=()=>{if(!w.play)return;w.play=false;w.mv=false;w.motion='idle';w.z=w.dash=0;resetArenaInput();finishExploration(w)};
w.ob=[];w.en=[];w.hp=null;w.completedShops=new Set();w.finishShops=dn;
installStageUI(w);
if(resume)restoreStage(w,dn);
shopStatus(w);}
function cCollect(w,k,it,done){let n=0;const ch=$('#chal'),s=SPR[it];w.items=[];for(let j=0;j<k;j++){const p=pick(w,[[0,64,28,100]],12);w.items.push({x:p.x,y:p.y,g:0})}
const up=()=>ch.innerHTML=`<p>Coletados: ${n}/${k}</p>`;up();
w.draw=t=>w.items.forEach(o=>{if(o.g)return;const b=(t>>3)&1;R(o.x-3,o.y+1,6,1,'#00000055');X.drawImage(s,Math.round(o.x-s.width/2),Math.round(o.y-s.height-2-b))});
w.tick=()=>{w.items.forEach(o=>{if(!o.g&&Math.abs(w.px-o.x)<7&&Math.abs(w.py-o.y)<7){o.g=1;n++;w.fx.push({x:o.x,y:o.y-6,t:0,c:'#ffd23f'});w.happy=40;up();if(n==k)done()}})}}
function cMem(w,k,done){const cols=['#ff5d9e','#ffd23f','#5ec8f2','#5fd35f'],pd=cols.map((c,i)=>({c,x:32+i*32,y:84})),seq=Array.from({length:k},()=>rnd(4)),ch=$('#chal');let pos=0,lock=true,on=-1;w.lit=-1;
ch.innerHTML='<p id="ms"></p>';const ms=$('#ms');
const flash=i=>{w.lit=i;later(()=>{if(w.lit==i)w.lit=-1},380)};
const play=()=>{lock=true;pos=0;ms.textContent='Observe a sequência...';seq.forEach((v,j)=>later(()=>flash(v),700+j*650));later(()=>{lock=false;ms.textContent='Sua vez, '+S.nome+'! Pise nas placas.'},700+k*650)};
w.draw=()=>pd.forEach((p,i)=>{const l=w.lit==i;R(p.x-9,p.y-4,18,10,mix(p.c,0,.5));R(p.x-9,p.y-4,18,8,l?mix(p.c,255,.55):mix(p.c,0,.1));R(p.x-7,p.y-3,14,1,l?'#fff':mix(p.c,255,.3))});
w.tick=()=>{const c=pd.findIndex(p=>Math.abs(w.px-p.x)<8&&Math.abs(w.py-p.y)<4);if(c!=on){on=c;if(c>=0&&!lock){flash(c);if(c!=seq[pos]){lock=true;ms.textContent=say('fail');later(play,1800)}else if(++pos==k){lock=true;done()}}}};play()}
function cGoal(w,done){w.px=12;w.py=88;$('#chal').innerHTML='<p>Alcance a bandeira!</p>';
w.draw=t=>{R(147,88,9,2,'#00000055');R(149,87,3,2,'#8a8fa8');R(150,70,1,18,'#fff');R(151,70+((t>>3)&1),7,5,'#ff5d9e')};
w.tick=()=>{if(w.px>143)done()}}
function quick(){startProfileChallenge();}

/* ---------- Navegação, painéis laterais e fundo panorâmico ---------- */
let BK=null;
function nav(fn){BK=fn;$('#bk').textContent='◀ Voltar';$('#nav').hidden=!fn;$('#hm').hidden=!(S.nome&&fn&&fn!==menu&&fn!==title&&fn!==pickChar)}
$('#bk').onclick=()=>BK?.();$('#hm').onclick=()=>{clr();menu()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&BK&&!$('.save-confirm[open]')){e.preventDefault();if(e.repeat)return;if(document.body.classList.contains('playing')){toggleStagePause();return}clr();BK()}});
const tint=(cv,col)=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d');g.drawImage(cv,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c};
const mount2=(w,h,c,sn)=>spr2(w,h,()=>{for(let x=0;x<w;x++){const hh=Math.round(h*(1-Math.abs(x-w/2)/(w/2))*(.85+.15*Math.sin(x*.7+w)));R(x,h-hh,1,hh,x>w/2?mix(c,0,.25):c);if(sn){const s=Math.round(hh*.28+Math.sin(x*1.3)*1.5);R(x,h-hh,1,Math.max(0,s),x>w/2?'#9fb8e0':'#d8e8ff')}}},null);
const AIR=spr2(44,26,()=>{for(let x=0;x<44;x++){const hh=Math.round(9*Math.sqrt(Math.max(0,1-((x-21.5)/22)**2)));R(x,10-hh,1,hh*2,'#f2f6ff');R(x,10+hh-3,1,3,'#b8c6e6');R(x,9,1,2,'#F7941D');R(x,6,1,1,'#1c78d0')}T(36,12,8,8,'#F7941D');R(14,19,16,5,'#8b5a2b');R(14,19,16,1,'#c08a4a');[17,22,27].forEach(x=>R(x,21,2,2,'#ffe9a0'));R(15,17,1,3,'#3a2a1a');R(28,17,1,3,'#3a2a1a')});
const CLP=[cloudS(34),cloudS(24),cloudS(40),cloudS(28)].map(c=>tint(c,'#ff9a6a40'));
function bgInit(){const cv=$('#bgc'),g=cv.getContext('2d');let st=null,Wd=0,gy=0,t=0,lamps=[],wk=[];const Hd=200;
const build=()=>{Wd=Math.ceil(Hd*innerWidth/Math.max(1,innerHeight));cv.width=Wd;cv.height=Hd;gy=Hd-34;st=document.createElement('canvas');st.width=Wd;st.height=Hd;const o=X;X=st.getContext('2d');
const cols=['#03102a','#051a40','#072a5c','#0b3d7e','#1560b0','#2f86d0','#7aa6d8','#e89a58','#ffc070'],bh=Math.ceil(gy/cols.length);
cols.forEach((c,j)=>{R(0,j*bh,Wd,bh,c);if(j)for(let x=0;x<Wd;x++)for(let y=1;y<4;y++)if((x+y)%4<4-y)R(x,j*bh-y,1,1,c)});
const sx=Math.round(Wd*.7);disc(sx,gy-8,32,'#ffb06a22');disc(sx,gy-8,23,'#ffb06a33');disc(sx,gy-8,15,'#ffd890');disc(sx,gy-8,12,'#fff0c0');
for(let x=-30;x<Wd+40;x+=62+((x*7)&15))putB(mount2(110+((x*5)%40),50+((x*3)%26),'#2c5fa6',true),x,gy-10);
for(let x=-20;x<Wd+40;x+=48+((x*11)&15))putB(mount2(90+((x*7)%30),36+((x*5)%20),'#1a4a8c',false),x,gy-2);
for(let x=0;x<Wd;x++){const h=Math.round(gy-6+Math.sin(x*.045)*4+Math.sin(x*.11)*2);R(x,h,1,Hd-h,'#0c3568');R(x,h,1,1,'#2a6ab0')}
const cx=Math.round(Wd*.2),cl=cx-39,ct=gy+1-58;X.drawImage(tint(castle(),'#0a2a5ccc'),cl,ct);[[37,24,2,6],[11,34,2,5],[65,34,2,5]].forEach(w=>R(cl+w[0],ct+w[1],w[2],w[3],'#ffc85a'));
[[.46,28,16],[.56,24,14],[.9,26,15]].forEach(([fx,w,h])=>{const hs=tint(house(w,h,'#c0392b','#f0d9a0'),'#0a2a5caa'),x0=Math.round(Wd*fx)-hs.width/2,y0=gy+2-hs.height;X.drawImage(hs,Math.round(x0),y0);[3,w-9].forEach(wx=>R(x0+wx+2,y0+16,4,4,'#ffc85a'))});
for(let x=2;x<Wd;x+=24+((x*3)&7))putB(pine(14+((x*3)%6),40+((x*7)%24),'#0a2a58','#07204a'),x,gy+8);
R(0,gy+8,Wd,Hd-gy-8,'#061f40');R(0,gy+8,Wd,1,'#1560b0');for(let y=gy+14;y<Hd;y+=7)for(let x=((y/7|0)%2)*8;x<Wd;x+=16)R(x,y,12,1,'#0a3068');
lamps=[.08,.33,.62,.86].map(f=>Math.round(Wd*f));lamps.forEach(x=>plant(lamp(),x,gy+14));
wk=CH.map((_,k)=>({k,x:Wd*(.2+k*.3),d:k%2?-1:1,s:.3+k*.12}));X=o};
addEventListener('resize',()=>{st=null});
const tick=()=>{if(document.body.classList.contains('playing')||document.body.dataset.intro)return;if(cv.height!==Hd)st=null;g.setTransform(1,0,0,1,0,0);t++;const o=X;X=g;if(!st)build();g.drawImage(st,0,0);
for(let j=0;j<70;j++)if((t>>3)%7!=j%7){const x=(j*89)%Wd,y=(j*47)%(Hd*.5|0);R(x,y,1,1,j%5?'#fff':'#ffe9b0');if(j%9==0&&((t>>2)&3)==0){R(x-1,y,3,1,'#fff');R(x,y-1,1,3,'#fff')}}
const u=t%240;if(u<16)for(let k=0;k<8;k++)R(Wd*.8-u*7-k*3,12+u*3+k*1.2,2,1,k?'#ffffff88':'#fff');
CLP.forEach((c,k)=>put(c,((t*(.1+k*.04)+k*Wd/4)%(Wd+80))-60,20+k*22+(k%2)*10));
for(let x=0;x<Wd;x++){const y=3+Math.round(6*Math.sin(((x%70)/70)*Math.PI));R(x,y,1,1,'#02101f');if(x%14==7){const c=['#F7941D','#7cc4ff','#ffd23f','#ff7aa8'][((x/14|0)+(t>>4))%4];R(x-1,y+1,4,5,c+'33');R(x,y+1,2,3,c)}}
put(AIR,((t*.28)%(Wd+120))-60,50+Math.round(Math.sin(t/25)*2));
for(let k=0;k<4;k++)bird(((t*.4+k*Wd/4)%(Wd+40))-20,36+k*13+Math.sin(t/10+k)*3,(t>>3)&1,'#0a1a3a');
const ow=OWL((t>>5)%9==0,0,1);put(ow,((t*.35+Wd*.4)%(Wd+60))-30,Hd*.3+Math.sin(t/12)*5);
lamps.forEach((x,j)=>{R(x-12,gy-6,25,22,(t>>3)%9==j?'#ffe9a018':'#ffe9a024')});
for(let j=0;j<14;j++){const x=(j*71+Math.sin(t/30+j)*10+t*.1)%Wd,y=gy+6+(j*13)%24+Math.sin(t/17+j*2)*4;R(x-1,y-1,3,3,'#ffe97a22');R(x,y,1,1,'#fff7b0')}
const sx=((t*.22)%(Wd+40))-20,hop=Math.abs(Math.sin(t/9))*7;R(sx-5,Hd-10,10,2,'#00000066');put(SPR['slime'+((t>>3)&1)],sx-6,Hd-19-hop);
const bx=Wd-((t*.5)%(Wd+40))+20;put(SPR['bat'+((t>>2)&1)],bx-6,Hd*.55+Math.sin(t/8)*10);
X=o};tick();setInterval(tick,66);return tick}
const CITY_PICKUPS=[
  {key:'fuel',name:'Galão de gasolina',plural:'Galões',place:'Posto Ochove'},
  {key:'diploma',name:'Diploma',plural:'Diplomas',place:'Senac'},
  {key:'book',name:'Livro',plural:'Livros',place:'Livraria Vogel'},
  {key:'phone',name:'Celular',plural:'Celulares',place:'Benoit'},
  {key:'apple',name:'Maçã',plural:'Maçãs',place:'Mercado Bahniuk'}
];
const TIPS=['Aproxime-se da porta marcada e pressione E para entrar.','Use as setas ou WASD para percorrer o bairro.'];
function side(){const n=$('#sn');if(!n)return;n.textContent=S.nome||'Aventureiro';$('#sr').hidden=true;$('#sm').textContent=(S.mode||'Explorando')+(S.ph>=0?' - Fase '+(S.ph+1)+'/'+P.length:'');$('#sw').innerHTML=P.map((p,i)=>`<li><b style="color:${i<S.ph?'#6df08e':i==S.ph?'#ffe066':'#7fa0c8'}">${i<S.ph?'+':i==S.ph?'>':'-'}</b><span>${p.n}</span></li>`).join('')}
function sideInit(){const im=c=>`<img src="${c.toDataURL()}" alt="">`,spk=spr2(12,10,()=>{R(0,7,12,3,'#4a4e6a');[1,5,9].forEach(x=>T(x,0,3,8,'#d0d4e8'))}),li=a=>a.map(([c,n,d],i)=>`<li style="--row:${i}">${im(c)}<span>${n}<small>${d}</small></span></li>`).join('');
$('#al').innerHTML=`<div class="panel sd side-brand"><canvas id="slg" class="logo"></canvas><span>AVENTURA PROFISSIONAL</span></div><div class="panel sd hero-card"><h2><i>01</i> SEU HERÓI</h2><div class="hero-stage"><canvas id="sh" width="12" height="18"></canvas></div><b id="sn"></b><small id="sr"></small><div class="hero-life"><canvas id="shh" width="25" height="7"></canvas><span>ENERGIA</span></div><small id="sm"></small></div><div class="panel sd inventory-card"><h2><i>02</i> INVENTÁRIO</h2><ul class="lg">${CITY_PICKUPS.map(item=>`<li><img src="assets/modular/pickup-${item.key}.png" alt=""><span>${item.name}<small>${item.place}</small></span></li>`).join('')}</ul></div><div class="panel sd skills-card"><h2><i>03</i> HABILIDADES</h2><div class="skill-group soft"><p>Soft Skills</p><small>Comunicação · Liderança · Empatia · Criatividade · Equipe · Adaptação</small></div><div class="skill-group hard"><p>Hard Skills</p><small>Lógica · Programação · Dados · Ferramentas · Técnica</small></div></div>`;
$('#ar').innerHTML=`<div class="panel sd guide-card"><h2>CORUJA GUIA <i>?</i></h2><div class="owl-stage"><canvas id="so" width="24" height="26"></canvas></div><div class="bub"><p id="st2"></p></div></div><div class="panel sd controls-card"><h2>CONTROLES</h2><p><span class="kc">W</span><br><span class="kc">A</span><span class="kc">S</span><span class="kc">D</span></p><small>Movimento</small><p><span class="kc wide">Esc</span> pausar</p></div><div class="panel sd worlds-card"><h2>MUNDOS</h2><ol id="sw" class="lg"></ol></div>`;
paintLogo($('#slg'));let k=0,ti=0;const tk=()=>{k++;if(!$('#sh'))return;const a=$('#sh').getContext('2d');a.clearRect(0,0,12,18);a.drawImage(chFrame(CH[S.ch],(k>>3)%6<3?'f':'s',1+((k>>1)&3),k%90<4?1:0),0,0,12,18);
const h=$('#shh').getContext('2d'),hp=W&&W.hp!=null?W.hp:3;h.clearRect(0,0,25,7);for(let j=0;j<3;j++)h.drawImage(j<hp?SPR.heart:SPR.heartE,j*9,0);
const o=$('#so').getContext('2d');o.clearRect(0,0,24,26);o.drawImage(OWL(k%34<3,(k%60<8)&&(k>>1)&1,0),0,(k>>3)&1);if(k%60==1){$('#st2').textContent=(ti==0?'Olá, '+(S.nome||'aventureiro')+'! ':'')+TIPS[ti++%TIPS.length]}};tk();setInterval(tk,120);side()}
sideInit();const bgTick=bgInit();
splash();

