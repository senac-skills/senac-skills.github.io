let decisions=[];
const TOUCH_CITY = matchMedia('(pointer: coarse), (hover: none)');
let cityAudio;
function citySound(kind) {
  if (cityAudio?.state !== 'running' || !SET.volume) return;
  const notes = {collect: [620, 920], ready: [740, 740, 1110], warning: [275, 180]}[kind];
  notes.forEach((frequency, i) => {
    const osc = cityAudio.createOscillator(), gain = cityAudio.createGain();
    const start = cityAudio.currentTime + i * .075;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0001,.045*SET.volume/100), start + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, start + .11);
    osc.connect(gain).connect(cityAudio.destination);
    osc.start(start);
    osc.stop(start + .12);
  });
}
function unlockCitySound() {
  if (!window.AudioContext || !SET.volume) return;
  cityAudio ??= new AudioContext();
  cityAudio.resume().catch(() => {});
}
addEventListener('pointerdown', unlockCitySound, {passive: true});
addEventListener('keydown', unlockCitySound);

// Only the current stop owns a checkpoint. A practice run cannot overwrite it.
function saveStage(w) {
  if (S.mode !== 'Jornada' || w.i !== (S.progress || 0)) return;
  S.stageResume = {i:w.i, shops:[...(w.completedShops||[])], x:w.px, y:w.py, hp:w.hp, checkpoint:w.checkpoint,
    items:w.items?.map(p=>p.g), challenge:w.challenge?.snapshot(),
    memory:w.memoryState?.snapshot(), tutorial:w.tutorialWarning, practice:w.practice};
  saveGame();
}
addEventListener('pagehide',()=>{
  if(W && document.body.classList.contains('playing') && W.play)saveStage(W);
});

function restoreStage(w, done) {
  const s = S.stageResume;
  if (s?.i !== w.i || s.i !== (S.progress || 0) || !Number.isFinite(s.x) || !Number.isFinite(s.y)) return;
  w.introTicks=0;w.hp=clamp(s.hp||3,1,3);w.checkpoint=s.checkpoint;w.inv=35;
  w.px=clamp(s.x,7,w.bounds.maxX);w.py=clamp(s.y,GROUND_TOP,GROUND_BOTTOM);
  if(blk(w,w.px,w.py)){w.px=w.spawnX;w.py=w.spawnY??88;}
  for(const d of w.doors||[])if(s.shops?.includes(d.row))w.completedShops.add(d.row);
  w.hp=null;
  w.restoreItems?.(s.items);
  w.challenge?.restore(s.challenge);
  w.memoryState?.restore(s.memory);
  w.tutorialWarning=!!s.tutorial;
  if(w.practice&&s.practice)w.practice=s.practice;
  if (w.memoryState && w.memoryState.position===w.memoryState.sequence.length) done();
}

function finishExploration(w) {
  const firstVisit = w.i === (S.progress || 0);
  if(firstVisit){
    S.progress=w.i+1;
    if(sessionStorage.getItem("senacTeam"))syncRanking().catch(()=>{});
    S.stageResume=null;
    saveGame();
  }
  const back = () => mapScreen(Math.min(S.progress || 0, P.length - 1));
  introScreen('journey', back);
  const next = P[S.progress];
  app.innerHTML = `<section class="city-completion">
    <canvas width="224" height="136" data-facade="${w.i}" aria-hidden="true"></canvas>
    <p>Fase ${w.i+1} concluída</p><h1>${esc(P[w.i].n)}</h1>
    <p>${next ? (firstVisit ? 'Próxima parada desbloqueada' : 'Próxima parada') + ' · ' + esc(next.n) : 'Você explorou todo o bairro!'}</p>
    <button class="btn" id="return-map">Voltar ao mapa</button></section>`;
  $('#return-map').onclick = back;
  $('#return-map').focus();
  paintFacades();
}

function paintFacades(root=app) {
  SENAC_WORLD_ART_READY.then(ready=>{
    if(ready)root.querySelectorAll('[data-facade]').forEach(cv=>SENAC_MODULAR_DEBUG.facade(Number(cv.dataset.facade),cv));
  });
}

function mapScreen(i) {
  clr();nav(menu);S.mode='Jornada';S.ph=i;
  const progress=S.progress??i;
  document.body.classList.remove('playing','splash');
  document.body.dataset.intro='journey';
  saveGame();hud(null);
  app.innerHTML=`<section class="city-map">
    <header><div><h1>Explorar o bairro</h1><p>${progress===P.length?'Bairro explorado! Escolha um lugar para jogar novamente.':'Escolha uma fase para ver o objetivo.'}</p></div><p class="city-progress"><strong>${progress}/${P.length}</strong> fases exploradas</p></header>
    <div class="street-window"><ol class="neighborhood-street">${P.map((p,j)=>`<li class="street-lot ${j<progress?'complete':''}">
      <button type="button" data-phase="${j}" aria-pressed="${j===i}" ${j===progress?'aria-current="step"':''}>
        <span class="street-view" aria-hidden="true">${j===0?'<canvas class="street-duo" width="434" height="410"></canvas>':''}</span>
        <span class="street-route" aria-hidden="true"><span class="street-marker">${j>progress?'🔒︎':j<progress?'✓':''}</span></span>
        <span class="street-card">
          <img src="assets/modular/journey-stop-${j+1}.png" alt="" width="128" height="128">
          <span class="street-card-copy"><b>${esc(p.n)}</b><small>${j<progress?'Explorada':j===progress?'Próxima parada':'Bloqueada'}</small></span>
        </span>
      </button></li>`).join('')}</ol></div>
    <div class="street-detail"><div aria-live="polite"><h2></h2><p></p></div><button class="btn" id="go"></button></div>
    <footer><label>Personagem <select id="city-hero">${CH.map((hero,j)=>`<option value="${j}" ${S.ch===j?'selected':''}>${esc(hero.n)}</option>`).join('')}</select></label><button id="ranking" class="btn sm">Ranking da turma</button></footer>
  </section>`;
  const duo=$('.street-duo'), panorama=new Image();
  panorama.src='assets/modular/journey-sunset.png';
  Promise.all([panorama.decode(),SENAC_HERO_ART_READY]).then(()=>{
    const g=duo.getContext('2d');g.imageSmoothingEnabled=false;
    g.drawImage(panorama,211,294,65,116,103,294,65,116);
    CH.forEach((hero,j)=>g.drawImage(chFrame(hero,'f',0,0),89+j*63,279,85,132));
  });
  $("#ranking").onclick=openRanking;
  const stops = [...app.querySelectorAll('[data-phase]')];
  function selectStop(j) {
    i = j;
    stops.forEach((stop,n)=>stop.setAttribute('aria-pressed',n===i));
    $('.street-detail h2').textContent = P[i].n;
    $('.street-detail p').textContent = P[i].obj;
    const go = $('#go');
    go.disabled = i > progress;
    go.textContent = go.disabled ? 'Bloqueada' : S.stageResume?.i===i ? 'Retomar exploração' : 'Explorar';
  }
  stops.forEach((button,j)=>button.onclick=()=>selectStop(j));
  $('#go').onclick=()=>phaseScreen(i,true);
  $('#city-hero').onchange=e=>{S.ch=Number(e.target.value);saveGame();side();};
  selectStop(i);
  const street = $('.street-window');
  street.scrollLeft = stops[i].offsetLeft - (street.clientWidth-stops[i].offsetWidth)/2;
}

function toggleStagePause() {
  const dialog = $('#stage-pause');
  if (!W || !dialog || document.querySelector('.shop-task[open]')) return;
  if (dialog.open) { dialog.close(); return; }
  saveStage(W);
  W.paused = true;
  resetArenaInput();
  dialog.showModal();
}

function teachPosto(w){
  if(w.i!==0||w.practice===3||!w.items?.[0]?.g||w.px>63)return;
  const before=w.practice;
  if(before===1&&w.motion==='dash')w.practice=2;
  else if(before===2&&w.motion==='jump')w.practice=3;
  if(w.practice!==before){citySound('ready');saveStage(w);}
}

function postoHint(w){
  const touch=TOUCH_CITY.matches;
  if(!w.items?.[0]?.g)return touch?'Coruja: use as setas na tela para pegar o galão vermelho.':'Coruja: use as setas ou WASD para pegar o galão vermelho.';
  if(w.practice===1)return touch?'Coruja: toque em Esquiva na faixa de treino.':'Coruja: pressione Espaço para esquivar na faixa de treino.';
  if(w.practice===2)return touch?'Coruja: toque em Pular para saltar a faixa.':'Coruja: pressione J para saltar a faixa.';
  return 'Coruja: siga pela rua e encontre os outros galões de gasolina.';
}

function pauseInactiveStage() {
  if (W?.play && !W.paused && document.body.classList.contains('playing')) toggleStagePause();
  else resetArenaInput();
}
addEventListener('blur', pauseInactiveStage);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseInactiveStage();
});

function installStageUI(w) {
  const controls = document.createElement('div');
  controls.className = 'touch-strip';
  controls.append($('#dp'));
  controls.insertAdjacentHTML('beforeend', `<div class="touch-actions">
    <button id="jump" class="arena-action">Pular</button><button id="evade" class="arena-action">Esquiva</button>
    <button id="sprint" class="arena-action">Sprint</button><button id="crouch" class="arena-action">Agachar</button></div>`);
  app.append(controls);
  bindArenaButton($('#sprint'), 'sprint');
  bindArenaButton($('#crouch'), 'crouch');
  bindArenaButton($('#jump'), 'jump');
  bindArenaButton($('#evade'), 'dash');
  app.insertAdjacentHTML('beforeend', `<div class="city-objective"><div class="city-stage-sign"><b>${esc(P[w.i].n)}</b><ol aria-label="Parada ${w.i+1} de ${P.length}">${P.map((_,i)=>`<li ${i===w.i?'aria-current="step"':''} class="${i<(S.progress||0)?'visited':''}" aria-hidden="true">${i+1}</li>`).join('')}</ol></div><div class="city-stage-status" role="status"><strong></strong><span></span><small></small></div><p class="city-danger" role="status" hidden></p><button id="slow-sequence" class="btn alt sm" hidden>Rever mais devagar</button></div>
    <dialog id="stage-pause" aria-labelledby="pause-title"><h2 id="pause-title">Fase pausada</h2>
    <button class="btn" id="resume" autofocus>Retomar</button><button class="btn alt" id="restart">Reiniciar fase</button><button class="btn alt" id="back-map">Voltar ao mapa</button>
    <div class="pause-settings"><button class="btn alt" id="pause-contrast">Alto contraste</button><button class="btn alt" id="pause-calm">Ritmo tranquilo</button>${volumeControl('pause-volume')}</div></dialog>`);
  const button=w.doorButton=document.createElement('button');
  button.className='door-action';
  button.hidden=true;
  button.onclick=w.useDoor;
  $('.pstage').append(button);
  bindVolume('pause-volume');
  const dialog = $('#stage-pause');
  const resume = () => {
    w.paused = false;
    resetArenaInput();
  };
  dialog.addEventListener('close', resume);
  $('#resume').onclick = () => dialog.close();
  $('#restart').onclick = () => { if(!w.tour&&S.stageResume?.i===w.i){S.stageResume=null;saveGame();} dialog.close(); phaseScreen(w.i,false,w.tour); };
  $('#back-map').onclick = () => { dialog.close(); mapScreen(Math.min(S.progress || 0, P.length - 1)); };
  for (const key of ['contrast','calm']) {
    const setting=$('#pause-'+key);setting.setAttribute('aria-pressed',SET[key]);
    setting.onclick=()=>{SET[key]=!SET[key];saveSettings();if(key==='calm')w.memoryState?.setTempo();setting.setAttribute('aria-pressed',SET[key]);};
  }
  $('#slow-sequence').onclick = () => {if(w.play&&w.memoryState){w.memoryState.slow();saveStage(w);}};
}

function practiceScreen(screen) {
  document.body.classList.remove('playing', 'splash');
  document.body.dataset.intro = screen;
  hud(null);
}

function practiceHeader(title, detail, progress) {
  return `<header class="practice-header"><div><h1>${esc(title)}</h1>${detail ? `<p>${esc(detail)}</p>` : ''}</div>${progress ? `<span class="practice-progress">${esc(progress)}</span>` : ''}</header>`;
}

function train(){startKnowledgeQuiz();}

async function syncRanking(){
  const player=JSON.parse(sessionStorage.getItem('senacTeam'));
  const result=await fetch('https://wsveteadszbcttmsaqgn.supabase.co/rest/v1/rpc/ranking_senac',{
    method:'POST',headers:{apikey:'sb_publishable_FtvHDsGU_TlzQaXJsdUqhg_TZ7npZZ9','Content-Type':'application/json'},
    body:JSON.stringify({...player,progresso:S.progress||0})
  });
  if(!result.ok)throw Error('Ranking indisponível');
  return result.json();
}

function openRanking(){
  const box=document.createElement('dialog');
  box.style.cssText='margin:auto;padding:24px;width:min(420px,94vw);max-height:85vh;overflow:auto;border:2px solid #ffab38;border-radius:18px;background:#08294c;color:white;font:18px/1.5 sans-serif';
  document.body.append(box);
  box.innerHTML='<h2>Ranking da turma</h2><p>100 pontos por fase concluída</p><section></section><button class="btn sm">Fechar</button>';
  box.querySelector('button').onclick=()=>box.close();
  box.onclose=()=>box.remove();
  const area=box.querySelector('section');
  box.showModal();
  async function render(){
    const player=JSON.parse(sessionStorage.getItem('senacTeam'));
    if(!player){
      area.innerHTML='<form><label>Código da turma <input required pattern="[a-zA-Z0-9]{4,12}" maxlength="12" placeholder="Ex. SALA01"></label><br><label>Apelido <input required maxlength="24" pattern=".*\\S.*"></label><p>Use um apelido sem dados pessoais. Quem entrar com o mesmo código verá seu apelido e progresso. A participação vale nesta aba.</p><button class="btn">Participar</button></form>';
      const form=area.querySelector('form');
      form.onsubmit=e=>{
        e.preventDefault();
        sessionStorage.setItem('senacTeam',JSON.stringify({codigo:form.elements[0].value.toUpperCase(),nome:form.elements[1].value.trim(),chave:crypto.randomUUID()}));
        render();
      };
      return;
    }
    area.textContent=player.codigo+' · '+player.nome;
    const list=document.createElement('div');
    list.textContent='Atualizando…';
    area.append(list);
    for(const title of ['Atualizar','Sair da turma']){
      const button=document.createElement('button');
      button.className='btn sm';button.textContent=title;
      button.onclick=()=>{
        if(title==='Sair da turma')sessionStorage.removeItem('senacTeam');
        render();
      };
      area.append(button);
    }
    try{
      const rows=await syncRanking();
      list.replaceChildren();
      for(const row of rows){
        const line=document.createElement('p');
        line.textContent=row.posicao+'º · '+row.participante+' — '+row.total+' pts';
        list.append(line);
      }
    }catch{list.textContent='Sem conexão com o placar. Tente atualizar mais tarde.';}
  }
  render();
}
