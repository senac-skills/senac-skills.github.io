/* Training questions with a key are independent of the career profile. */
const TRAINING_CHECKS = [
  {
    q: 'Qual ação é um exemplo de escuta ativa em uma reunião?',
    explanation: 'Reformular o que você ouviu e confirmar com a outra pessoa ajuda a evitar mal-entendidos.',
    o: [
      ['Resumir a ideia com suas palavras e confirmar se entendeu.', {correct: true}],
      ['Preparar sua resposta enquanto a outra pessoa ainda fala.', {}],
      ['Interromper a conversa assim que surgir uma solução.', {}]
    ]
  },
  {
    q: 'Qual tarefa demonstra diretamente uma habilidade técnica em análise de dados?',
    explanation: 'Filtrar uma tabela com SQL exige conhecimento de uma ferramenta e de sua linguagem.',
    o: [
      ['Escrever uma consulta SQL para filtrar uma tabela.', {correct: true}],
      ['Mediar um desacordo entre duas pessoas da equipe.', {}],
      ['Pedir feedback sobre a clareza da sua comunicação.', {}]
    ]
  },
  {
    q: 'Qual teste ajuda a descobrir se um formulário valida os campos obrigatórios?',
    explanation: 'Tentar enviar com um campo obrigatório em branco permite verificar se o envio é bloqueado e se aparece uma mensagem clara.',
    o: [
      ['Tentar enviar o formulário deixando um dos campos obrigatórios em branco.', {correct: true}],
      ['Preencher todos os campos e conferir apenas a cor do botão.', {}],
      ['Abrir a página sem interagir com os campos.', {}]
    ]
  }
];

// Normalized eye positions in each cropped guardian sprite.


function showQuestion(host, section){
  host.replaceChildren(section);
  if(host.id!=='qh')return;
  for(const sibling of host.parentElement.children){
    if(sibling!==host&&sibling.id!=='stage-pause')sibling.inert=true;
  }
  section.addEventListener('keydown',event=>{
    if(event.key!=='Tab'||$('#stage-pause')?.open)return;
    const controls=[...section.querySelectorAll('summary,button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea')]
      .filter(el=>el.getClientRects().length);
    const first=controls[0],last=controls.at(-1),active=document.activeElement;
    if(!first)return;
    if(event.shiftKey&&(active===first||active.id===section.getAttribute('aria-labelledby'))){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&active===last){event.preventDefault();first.focus();}
  });
}

function question(q, host, onContinue, label = 'Continuar') {
  const choices = sh(q.o), graded = choices.some(([, meta]) => meta.correct === true);
  const modal = host.id === 'qh';
  const section = document.createElement('section');
  section.className = q.work ? 'quiz-card work-card' : 'quiz-card';
  section.setAttribute('role', modal ? 'dialog' : 'region');
  section.setAttribute('aria-labelledby', 'quiz-title');
  if (modal) section.setAttribute('aria-modal', 'true');
  section.innerHTML = `
    <header class="quiz-header">
      ${q.work ? '' : '<canvas class="quiz-owl" width="192" height="208" aria-hidden="true"></canvas>'}
      <div><p class="quiz-kicker">${q.mission ? esc(q.progress) : graded ? 'Teste de conhecimento' : 'Decisão de perfil'}</p>
        ${q.title ? `<p class="work-title">${esc(q.title)}</p>` : ''}
        <h2 id="quiz-title" tabindex="-1">${esc(q.q)}</h2>
      </div>
      ${q.work ? '<button class="btn alt sm work-pause" type="button">Pausa</button>' : ''}
    </header>
    ${q.work ? `<div class="work-card-body"><figure class="work-scene"><canvas width="320" height="144" aria-hidden="true"></canvas>${q.work.opening ? `<figcaption>${esc(q.work.opening)}</figcaption>` : ''}</figure><div>` : ''}
    ${q.scene ? `<div class="quiz-scene" aria-label="Cena">${q.scene.map(([name,line],i)=>`<figure><canvas width="56" height="84" data-speaker="${i}" aria-hidden="true"></canvas><figcaption><b>${esc(name)}</b><p>${esc(line)}</p></figcaption></figure>`).join('')}</div>` : ''}
    ${q.context ? `<p class="quiz-context">${esc(q.context)}</p>` : ''}
    ${q.clues ? `<ul class="quiz-clues" aria-label="Pistas encontradas">${q.clues.map(clue=>`<li>${esc(clue)}</li>`).join('')}</ul>` : ''}
    ${q.work?.facts ? `<details class="work-facts"><summary>${esc(q.work.inspect)}</summary><dl>${q.work.facts.map(([name,fact])=>`<div><dt>${esc(name)}</dt><dd>${esc(fact)}</dd></div>`).join('')}</dl></details>` : ''}
    ${q.pack ? `<fieldset class="work-pack"><legend>Conferência de nome e quantidade</legend><p class="pack-status" role="status">${q.work.action.packed?.length||0} de ${q.work.items.length} itens na sacola</p><div class="pack-groups">${[['ana','Ana'],['beto','Beto']].map(([group,name])=>`<div><strong>${name}</strong>${q.work.items.filter(item=>item.group===group).map(({id,label})=>`<label><input type="checkbox" value="${id}" aria-label="${name}: ${esc(label)}" ${q.work.action.packed?.includes(id)?'checked':''}> ${esc(label)}</label>`).join('')}</div>`).join('')}</div></fieldset>` : ''}
    <p class="quiz-help">${q.work?.facts ? 'Abra as pistas da cena para liberar as decisões.' : q.pack ? 'Marque cada item ao conferir a sacola correspondente.' : q.mission ? 'Escolha como agir.' : graded ? 'Escolha a alternativa correta.' : 'Escolha a opção que mais combina com você. Não há resposta certa.'}</p>
    <div class="quiz-choices">
      ${choices.map(([text], i) => `<button type="button" class="opt quiz-option" aria-pressed="false">
        <span class="quiz-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span>
        <span class="quiz-option-copy">${esc(text)}<small></small></span>
      </button>`).join('')}
    </div>
    <div class="quiz-feedback" role="status" aria-atomic="true"></div>
    ${q.justify ? `<label class="work-justify" hidden>${esc(q.justify)} <textarea rows="2" maxlength="180" placeholder="Escreva uma frase curta."></textarea></label>` : ''}
    ${q.compare ? '<button class="quiz-next quiz-compare" type="button" hidden>Experimentar outra resposta</button>' : ''}
    <button id="nx" class="quiz-next" type="button" hidden>${esc(label)} <span aria-hidden="true">→</span></button>${q.work?'</div></div>':''}`;
  showQuestion(host,section);
  if(q.work)$('.work-pause',section).onclick=toggleStagePause;

  const owl = $('.quiz-owl', section)?.getContext('2d');
  const drawSpeakers = (mood=0) => section.querySelectorAll('[data-speaker]').forEach(canvas=>{
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,56,84);
    if(q.scene[Number(canvas.dataset.speaker)][0]==='Ana'){paintAna(ctx,28,80,4,mood);return;}
    ctx.drawImage(chFrame(CH[(Number(canvas.dataset.speaker)+1)%CH.length],'f',0,mood),0,0,56,84);
  });
  drawSpeakers();
  if (owl) owl.imageSmoothingEnabled = false;
  const drawOwl = mood => {
    if (!owl) return;
    owl.clearRect(0, 0, 192, 208);
    owl.drawImage(OWL(false,false,mood),0,0,192,208);
  };
  drawOwl(1);

  const buttons = [...section.querySelectorAll('.quiz-option')], next = $('#nx', section), feedback = $('.quiz-feedback', section), compare=$('.quiz-compare', section);
  const justify=$('.work-justify',section), reason=$('textarea',section);
  let answered = false, advanced = false, selectedChoice, compared=false, earlier=-1, initialDetail;
  let view;
  const syncAvailability = () => {
    const ready=!view||view.ready();
    buttons.forEach((button,i)=>button.disabled=answered || earlier===i || !ready);
    if(q.work&&ready&&(q.work.facts||q.pack))$('.quiz-help',section).textContent='Escolha como agir.';
  };
  if(q.work)view=mountWorkScene(section,q.work,syncAvailability);
  if(reason)reason.oninput=()=>{next.disabled=reason.value.trim().length<3;};
  syncAvailability();
  const select = index => {
    if (answered || buttons[index].disabled) return;
    answered = true;
    selectedChoice ??= choices[index];
    const [, option] = choices[index];
    const correct = option.correct === true;
    buttons.forEach((button, i) => {
      const selected = i === index;
      const state = graded && choices[i][1].correct && (!q.mission || selected) ? 'correct' : selected ? graded ? 'incorrect' : 'selected' : 'muted';
      button.dataset.state = state;
      button.setAttribute('aria-pressed', String(selected));
      $('small', button).textContent = {correct: selected ? 'Você acertou' : 'Alternativa correta', incorrect: 'Sua resposta · incorreta', selected: 'Sua escolha'}[state] || '';
      button.disabled = true;
    });
    view?.lock();

    let title, detail;
    if (q.mission) {
      title = correct ? 'O que mudou' : 'O que ainda falta';
      detail = option.comment;
      if (graded && !correct) next.textContent = 'Tentar novamente';
    } else if (graded) {
      title = correct ? 'Resposta correta' : 'Resposta incorreta';
      detail = option.comment || (correct ? q.explanation : `Com essa decisão, a dúvida continua. ${q.explanation}`);
    } else {
      const [skill, description] = TG[option.g];
      recordDecision({text: choices[index][0], k: option.k, g: option.g});
      title = `${option.k === 's' ? 'Soft Skill' : 'Hard Skill'} · ${skill}`;
      detail = `Essa escolha indica que ${description}.`;
    }
    if(graded)citySound(correct?"collect":"warning");
    drawOwl(graded && !correct ? 0 : 2);
    drawSpeakers(graded && !correct ? 3 : 2);
    feedback.dataset.state = graded ? correct ? 'correct' : 'incorrect' : 'selected';
    feedback.innerHTML = `${compared ? `<p><b>Primeira decisão:</b> ${esc(initialDetail)}</p>` : ''}<strong>${esc(title)}</strong><p>${esc(detail)}</p>`;
    if(S.mode==='Quiz'&&graded&&correct&&!SET.reduced){
      feedback.insertAdjacentHTML('beforeend',`<div class="quiz-celebration" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i style="--dx:${(i-4.5)*22}px;--dy:${-35-(i%3)*20}px;--turn:${(i%2?1:-1)*160}deg;--delay:${i*.018}s"></i>`).join('')}</div>`);
    }
    if(q.work){
      feedback.insertAdjacentHTML('afterbegin','<canvas class="work-reaction" width="320" height="144" aria-hidden="true"></canvas>');
      view.react(option,$('.work-reaction',feedback));
    }
    if(compare&&!compared){earlier=index;initialDetail=detail;compare.hidden=false;}
    next.hidden = false;
    if(justify&&correct){
      justify.hidden=false;next.disabled=true;reason.focus();
    }else next.focus();
  };
  if(compare)compare.onclick=()=>{
    compared=true;answered=false;compare.hidden=next.hidden=true;
    buttons.forEach(button=>{delete button.dataset.state;button.setAttribute('aria-pressed','false');$('small',button).textContent='';});
    syncAvailability();feedback.innerHTML=`<p><b>Primeira decisão:</b> ${esc(initialDetail)}</p>`;buttons.find(button=>!button.disabled)?.focus();
  };
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  next.addEventListener('click', () => {
    if (!answered || advanced || next.disabled) return;
    advanced = true;
    onContinue(selectedChoice, justify&&!justify.hidden ? reason.value.trim() : undefined);
  });
  $('#quiz-title', section).focus({preventScroll: modal});
}
