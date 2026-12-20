function startProfileChallenge(){
 clr();nav(menu);practiceScreen('training');
 const cases=sh(PROFILE_CASES),votes=[];
 function show(i){
  if(i===cases.length){
   const soft=votes.filter(v=>v==='s').length,hard=i-soft;
   app.innerHTML='<section class="practice-shell"><h1>'+ (soft===hard?'Preferências equilibradas':soft>hard?'Preferência por soft skills':'Preferência por hard skills')+'</h1><p>Em '+soft+' situações você priorizou relações e comunicação. Em '+hard+', análise ou execução técnica.</p><p>As escolhas descrevem suas preferências neste jogo.</p><button class="quiz-next">Voltar ao menu</button></section>';
   $('.quiz-next').onclick=menu;return;
  }
  const q=cases[i],options=['s','h'].map(kind=>q.options.filter(o=>PROFILE_AXES[o.axis].kind===kind)[i%2]);
  app.innerHTML='<section class="practice-shell profile-scenario">'+practiceHeader('Descubra o seu perfil','Qual seria sua primeira ação?',(i+1)+' de '+cases.length)+'<div class="quiz-card"><h2>'+esc(q.title)+'</h2><p>'+esc(q.context)+'</p>'+sh(options).map(o=>'<button class="btn opt" data-kind="'+PROFILE_AXES[o.axis].kind+'">'+esc(o.text)+'</button>').join('')+'</div></section>';
  app.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{votes[i]=b.dataset.kind;show(i+1)});
 }show(0);
}
function startKnowledgeQuiz(){
  clr();nav(menu);S.mode='Quiz';S.ph=-1;practiceScreen('training');
  const questions=sh(KNOWLEDGE_QUIZ),answers=[];
  const quizBrand='<div class="quiz-brand"><img src="assets/branding/senac-cover.png" alt="Senac"></div>';
  function step(){
    const index=answers.length;
    if(index===questions.length)return review();
    const task=questions[index];
    app.innerHTML=`<section class="practice-shell knowledge-quiz">${quizBrand}${practiceHeader('Quiz Skills','Leia o cenário e escolha a ação mais adequada.',`Questão ${index+1} de ${questions.length}`)}<div class="assessment-progress" role="progressbar" aria-label="Questões respondidas" aria-valuemin="0" aria-valuemax="${questions.length}" aria-valuenow="${index}"><i style="--progress-from:${Math.max(0,index-1)/questions.length*100}%;width:${index/questions.length*100}%"></i></div><div id="q"></div></section>`;
    question(task,$('#q'),choice=>{answers.push({task,choice});step();},index===questions.length-1?'Ver revisão':'Próxima questão');
    window.scrollTo(0,0);
  }
  function review(){
    const correct=answers.filter(answer=>answer.choice[1].correct).length;
    const weak=[...new Set(answers.filter(answer=>!answer.choice[1].correct).map(answer=>answer.task.area))];
    app.innerHTML=`<section class="practice-shell knowledge-review">${quizBrand}${practiceHeader('Resultado do Quiz Skills',`${correct} acertos em ${questions.length} questões`)}<p>${correct===questions.length?'Você resolveu todos os cenários. Releia as explicações para consolidar o raciocínio.':`Para revisar: ${weak.map(esc).join(', ')}. Veja abaixo a resposta de cada cenário e o motivo.`}</p><ol class="knowledge-answers">${answers.map(({task,choice})=>`<li data-correct="${!!choice[1].correct}"><p class="quiz-kicker">${esc(task.area)} · ${choice[1].correct?'Acertou':'Para revisar'}</p><h2>${esc(task.q)}</h2><p><b>Sua resposta:</b> ${esc(choice[0])}</p>${!choice[1].correct?`<p><b>Resposta correta:</b> ${esc(task.o.find(([,meta])=>meta.correct)[0])}</p>`:''}<p>${esc(task.explanation)}</p></li>`).join('')}</ol><div class="assessment-actions"><button class="quiz-next" id="quiz-retry">Refazer Quiz Skills</button><button class="intro-link" id="assessment-menu">Voltar aos modos</button></div></section>`;
    $('#quiz-retry').onclick=startKnowledgeQuiz;$('#assessment-menu').onclick=menu;
    $('.knowledge-review h1').tabIndex=-1;$('.knowledge-review h1').focus({preventScroll:true});window.scrollTo(0,0);
  }
  step();
}
