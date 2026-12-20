// Each station sits on the front edge of the corresponding shop counter.
const shopTasks = {
  0: ['Caixa',34,'scanner','O preço da etiqueta difere do visor. Qual é o próximo passo?',['Conferir o item e a etiqueta','Finalizar a compra'],0],
  1: ['Examinar balança',46,'scale','O pedido é de 5 kg de milho. A balança já marca 3 kg com a tara descontada.',['Acrescentar 5 kg','Acrescentar 2 kg','Retirar 2 kg'],1],
  2: ['Conferir geladeira',120,'cooler','Chegou um lote de sucos. Onde colocar os que vencem primeiro?',['Atrás do lote novo','Na frente da prateleira'],1],
  4: ['Conferir hortifrúti',45,'scale','Uma caixa de maçãs chegou com frutas amassadas.',['Separar para avaliação','Misturar tudo na banca'],0],
  5: ['Usar terminal',122,'screen','A turma precisa inscrever-se na oficina. Qual lista abrir?',['Estoque de produtos','Matrículas da oficina'],1],
  9: ['Organizar banca',52,'scale','A banca recebeu tomates e bananas. Como facilitar a escolha?',['Misturar por tamanho','Separar e identificar cada produto'],1],
  10: ['Conversar no balcão',118,'perfume','Cliente: “Gosto de aromas leves de limão. Perfumes doces me incomodam.” Qual amostra apresentar?',['Baunilha intensa','Colônia cítrica suave','Caramelo e âmbar'],1],
  11: ['Separar material',38,'screen','O pedido escolar inclui um caderno quadriculado. Qual separar?',['Caderno para gráficos','Bloco de folhas lisas'],0],
  13: ['Separar na esteira',48,'belt','Uma lata de alumínio chegou à esteira. Para onde encaminhar?',['Papel','Metal','Vidro'],1,['Agora chegou uma caixa de papelão limpa.',['Metal','Vidro','Papel'],2]],
  14: ['Conferir pedido',118,'screen','O pedido é de 24 unidades. Cada caixa contém 6.',['Separar 4 caixas','Separar 6 caixas'],0],
  15: ['Consultar catálogo',42,'screen','O espaço para o armário mede 80 cm de largura. Qual modelo cabe?',['Modelo de 90 cm','Modelo de 75 cm'],1],
  16: ['Conferir engradados',120,'screen','O cliente pediu 12 garrafas retornáveis. Cada engradado leva 6.',['Preparar 2 engradados','Preparar 3 engradados'],0],
  17: ['Atender no balcão',42,'scanner','Uma cliente quer orientação sobre o uso de um medicamento.',['Sugerir uma dose','Chamar o farmacêutico'],1],
  18: ['Usar leitor do caixa',121,'scanner','Dois pacotes passaram pelo caixa, mas só um aparece no visor.',['Cobrar apenas um','Ler o segundo código'],1]
};

const stationSheets=new Map();
function stationArt(kind){
  if(stationSheets.has(kind))return stationSheets.get(kind);
  const sheet=document.createElement('canvas');sheet.width=96;sheet.height=16;
  const g=sheet.getContext('2d');
  for(let f=0;f<4;f++){
    const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(f*24+x,y,w,h)};
    const dark='#233246', metal='#8196a2',light='#bef2d6',amber='#ffae47';
    rect(1,13,22,3,dark);rect(2,13,20,1,metal);
    if(kind==='belt'){
      rect(0,8,24,5,dark);rect(1,9,22,2,metal);
      for(let x=f;x<23;x+=5)rect(x,10,2,1,light);
      rect(3+3*f,4,5,4,amber);rect(4+3*f,3,3,1,'#c88742');
    }else if(kind==='perfume'){
      for(const x of [4,11,17]){rect(x,6,4,7,'#cf8cae');rect(x+1,4,2,2,amber);rect(x+1,8,2,3,'#ffe6cd')}
      rect(4+(f%3)*6,7,1,2,'#fff');
    }else if(kind==='scale'){
      rect(1,9,11,2,dark);rect(3,6,7,3,'#d4a762');rect(5,5,4,1,'#e4c27f');rect(5,11,3,2,metal);
      rect(16,4,2,9,metal);rect(12,1,11,5,dark);rect(14,3,3+f,1,light);
    }else if(kind==='cooler'){
      rect(5,0,14,13,dark);rect(7,2,10,9,'#749fb3');rect(8,6,8,1,light);
      rect(8+f,3,1,3,'#e6ffff');rect(10,8,3,3,amber);
    }else{
      rect(4,2,16,9,dark);rect(6,4,12,5,kind==='scanner'?'#603d47':'#316478');
      rect(7,kind==='scanner'?4+f:5,9,1,kind==='scanner'?'#ff926e':light);
      rect(10,11,4,2,metal);
    }
  }
  stationSheets.set(kind,sheet);return sheet;
}

function shopStatus(w){
  const pending=w.doors.filter(d=>!w.completedShops.has(d.row));
  w.objective='Tarefas das lojas · '+w.completedShops.size+'/'+w.doors.length;
  w.hint=pending.length?'Visite '+pending.map(d=>d.name).join(' • '):'Saia da loja para concluir a fase.';
}
function stationNearby(h){
  return !h.z&&Math.abs(h.px-shopTasks[h.door.row][1])<=15&&Math.abs(h.py-76)<=12;
}
function openShopTask(w){
  if(w.paused||!w.room)return;
  const {row,name}=w.room.door,task=shopTasks[row];
  const dialog=document.createElement('dialog');
  dialog.className='shop-task';dialog.setAttribute('aria-label',name);
  dialog.innerHTML='<h2></h2><p></p><div></div><p role="status"></p><button class="btn alt">Voltar à loja</button>';
  const [title,question,choices,feedback,close]=dialog.children;
  title.textContent=name+' · '+task[0];close.onclick=leave;
  const preview=document.createElement('canvas');preview.width=56;preview.height=16;
  preview.style.cssText='display:block;width:168px;height:48px;image-rendering:pixelated;margin:.6rem auto';
  preview.setAttribute('aria-hidden','true');question.after(preview);
  const context=preview.getContext('2d');let animation;
  function showResult(done,firstSort=false){
    cancelAnimationFrame(animation);
    const start=performance.now();
    function paint(now){
      const progress=done?(SET.reduced?1:Math.min(1,(now-start)/650)):0;
      drawTaskResult(context,row,done,progress,firstSort);
      if(done&&progress<1&&dialog.isConnected)animation=requestAnimationFrame(paint);
    }
    paint(start);
  }
  showResult(w.completedShops.has(row),true);
  function ask(prompt,answers,right,next){
    question.textContent=prompt;choices.replaceChildren();
    answers.forEach((label,i)=>{
      const b=document.createElement('button');b.className='btn';b.textContent=label;
      b.onclick=()=>{
        if(i!==right){feedback.textContent='Confira o pedido e tente de novo.';return}
        showResult(true,!!next);
        if(next){feedback.textContent='Lata encaminhada para metal.';ask(...next);return}
        w.completedShops.add(row);shopStatus(w);saveStage(w);choices.replaceChildren();
        feedback.textContent='Tarefa concluída! Você já pode sair da loja.';citySound('collect');close.focus();
      };choices.append(b);
    });
  }
  if(w.completedShops.has(row))question.textContent='Você já concluiu a tarefa desta loja.';
  else ask(task[3],task[4],task[5],task[6]);
  w.paused=true;resetArenaInput();app.append(dialog);
  function leave(){cancelAnimationFrame(animation);dialog.close();dialog.remove();w.paused=false;resetArenaInput()}
  dialog.oncancel=e=>{e.preventDefault();leave()};
  dialog.showModal();
}