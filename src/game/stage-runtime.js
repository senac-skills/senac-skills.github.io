/* The arena uses ground coordinates; jump height only affects rendering and low hazards. */
const ARENA_VIEW = 160, ARENA_HEIGHT = 100, GROUND_TOP = 74, GROUND_BOTTOM = 97;
const STEP_MS = 20, DASH_COOLDOWN = 70;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const lerp = (a, b, f) => a + (b - a) * f;

function stageViewport(cv) {
  cv.classList.add('world-canvas');
  const ctx = cv.getContext('2d');
  let dpr = 0, viewWidth = ARENA_VIEW;
  const resize = () => {
    dpr = window.devicePixelRatio || 1;
    const rect = cv.getBoundingClientRect();
    const width=Math.round(rect.width*dpr), height=Math.round(rect.height*dpr);
    if(!width||!height)return;
    const scale=height/ARENA_HEIGHT;
    viewWidth=width/scale;
    if(cv.width!==width)cv.width=width;
    if(cv.height!==height)cv.height=height;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(cv);
  return {ctx,get width(){return viewWidth;},refresh() { if (dpr !== (window.devicePixelRatio || 1)) resize(); }, dispose() { observer.disconnect(); }};
}

function approach(value, target, amount) {
  return value + clamp(target - value, -amount, amount);
}

const HERO_WIDTH=18.65, HERO_HEIGHT=23.3;
const WALK_STEP=10.5, RUN_STEP=13.8;

function advanceGait(w,dx,dy,running){
  const distance=Math.hypot(dx,dy);
  if(!distance)return;
  w.stepLength=approach(w.stepLength??WALK_STEP,running?lerp(RUN_STEP,16,clamp((distance-1.23)/.29,0,1)):WALK_STEP,.45);
  w.stride+=2*distance/w.stepLength;
  const blend=(w.gaitX??0)*dx+(w.gaitY??0)*dy<=0?1:.67;
  w.gaitX=lerp(w.gaitX??dx/distance,dx/distance,blend);
  w.gaitY=lerp(w.gaitY??dy/distance,dy/distance,blend);
}

function moveHero(w) {
  const dx = Number(!!K.r) - Number(!!K.l), dy = Number(!!K.d) - Number(!!K.u);
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length, uy = dy / length;
  const run = K.runLeft || K.runRight || K.sprint;
  if (w.dashCooldown > 0 && --w.dashCooldown === 0) citySound('ready');
  if ((w.tapDash || (K.dash && !w.dashHeld)) && !w.dashCooldown) {
    w.dash = 13;
    w.dashCooldown = DASH_COOLDOWN;
    w.inv = Math.max(w.inv, 8);
    w.dashX = dx || dy ? ux : w.dir;
    w.dashY = uy;
  }
  if (w.tapJump || (K.jump && !w.jumpHeld)) w.jumpBuffer = 6;
  w.tapJump=w.tapDash=false;
  if (!K.jump && w.jumpHeld && w.vz > .65) w.vz = .65;
  if (w.jumpBuffer > 0 && !w.z && !w.dash) {
    w.vz = K.jump ? 2.25 : 1.55;
    w.jumpBuffer = 0;
  }
  if (w.jumpBuffer > 0) w.jumpBuffer--;
  w.dashHeld = !!K.dash;
  w.jumpHeld = !!K.jump;
  const airborne = w.z > 0;
  w.z = Math.max(0, w.z + w.vz);
  w.vz = w.z ? w.vz - .25 : 0;
  if (w.landTicks > 0) w.landTicks--;
  if (w.interactTicks > 0) w.interactTicks--;
  if (airborne && !w.z) w.landTicks = 6;

  const crouching = K.crouch && !w.z && !w.dash;
  w.crouch = approach(w.crouch || 0, crouching ? 1 : 0, .2);
  const speed = crouching ? .43 : K.sprint ? 1.52 : run ? 1.23 : .84;
  // Limit the velocity change as a vector so diagonals respond like straight lines.
  const ax = ux*speed-w.vx, ay = uy*speed-w.vy;
  const reverse = ux*w.vx + uy*w.vy < 0;
  const accel = !dx && !dy ? .34 : reverse ? .53 : .27;
  const gain = Math.min(1, accel*(w.z ? .81 : 1)/(Math.hypot(ax,ay)||1));
  w.vx += ax*gain;
  w.vy += ay*gain;
  const dash = w.dash > 0;
  const dashSpeed = lerp(.8, 1.72, Math.min(1, w.dash / 4));
  const mx = dash ? w.dashX * dashSpeed : w.vx, my = dash ? w.dashY * dashSpeed : w.vy;
  const maxX = w.bounds?.maxX ?? 153;
  const desiredX = clamp(w.px + mx, 7, maxX);
  const nx = w.limitX ? w.limitX(desiredX) : desiredX, ny = clamp(w.py + my, GROUND_TOP, GROUND_BOTTOM);
  const x0 = w.px, y0 = w.py;
  if (!blk(w, nx, w.py)) w.px = nx; else w.vx = 0;
  if (!blk(w, w.px, ny)) w.py = ny; else w.vy = 0;
  if (dash) w.dash--;
  const faceX = w.px-x0, faceY = w.py-y0;
  if (Math.abs(faceX-mx)>.0001) w.vx=0;
  if (Math.abs(faceY-my)>.0001) w.vy=0;
  const traveled = Math.hypot(faceX,faceY);
  w.mv = traveled > .001;
  if (w.mv) {
    if (Math.abs(faceX) > Math.abs(faceY)*.65) {
      w.dir=Math.sign(faceX);
      w.vw='s';
    } else w.vw=faceY<0?'b':'f';
  }
  const grounded = !dash && !w.z;
  w.motion = dash ? 'dash' : w.z ? 'jump' : crouching ? 'crouch' :
    !w.mv ? 'idle' : traveled>1.32 ? 'sprint' : traveled>.9 ? 'run' : 'walk';
  w.gaitWeight=approach(w.gaitWeight||0,grounded?Math.min(1,traveled/.55):0,.28);
  if (grounded && w.mv) advanceGait(w,faceX,faceY,traveled>.9);
  if (dash && !w.dash) {
    w.vx=faceX*.7; w.vy=faceY*.7;
  }
  if(w.practice)teachPosto(w);
}

function enemyTick(w, t) {
  for (const o of w.en) {
    if (o.combat) continue;
    if (o.t !== 'spike') {
      const flying = o.t === 'bat' || o.t === 'drone', nx = o.x + o.d * o.s;
      if (nx > (o.boundR ?? 140) || nx < (o.boundL ?? 34) || (!flying && blk(w, nx, o.y))) o.d *= -1;
      else o.x = nx;
      if (flying) o.y = clamp(o.y0 + Math.sin((t + o.b) / 9) * 9, 70, 96);
    } else if (((t >> 5) & 1) || w.z >= 3) continue;
    const boss = BOSSK.has(o.t);
    if (Math.abs(w.px - o.x) < (boss ? 10 : 6) && Math.abs(w.py - o.y) < (boss ? 8 : 5)) hurt(w, o);
  }
}

function playStage(cv, w) {
  const surface = stageViewport(cv);
  let raf, previous, pending = 0, steps = 0, before;
  const snapshot = () => ({x:w.px,y:w.py,z:w.z,crouch:w.crouch||0,land:w.landTicks||0,stride:w.stride||0,gaitWeight:w.gaitWeight||0,stepLength:w.stepLength??WALK_STEP,vx:w.vx||0,vy:w.vy||0});
  const step = () => {
    before = snapshot();
    if (w.paused) return;
    if (w.introTicks > 0) {
      if(K.l||K.r||K.u||K.d||K.jump||K.dash||K.crouch||w.tapJump||w.tapDash)w.introTicks=0;
      else { w.introTicks--; return; }
    }
    if (w.play) moveHero(w);
    else if (w.auto) {
      w.vw='s';
      w.gaitWeight=1;
      advanceGait(w,w.dir*.3,0,false);
      w.px += w.dir * .3;
      if (w.px > 140 || w.px < 20) w.dir *= -1;
      w.mv = true;
      w.motion = 'walk';

    }
    if (++steps % 2) return;
    const t = steps / 2;
    w.fx = w.fx.filter(f => ++f.t < 14);
    if (!w.play) return;
    if (w.inv > 0) w.inv--;
    if (w.respawnTicks > 0) w.respawnTicks--;
    if (w.happy > 0) w.happy--;
    w.en.forEach(o => { o.prevX = o.x; o.prevY = o.y; });
    w.brain?.(t);
    enemyTick(w, t);
    w.tick?.(t);
  };
  const frame = now => {
    if (!cv.isConnected) { surface.dispose(); return; }
    surface.refresh();
    const dt = previous === undefined ? 0 : Math.min(STEP_MS * 5, now - previous);
    previous = now;
    pending += dt;
    while (pending >= STEP_MS) { step(); pending -= STEP_MS; }
    const alpha = pending / STEP_MS;
    const prior = before || snapshot();
    // Teleports (spawn, checkpoint and knockback) should land immediately.
    const interpolate = Math.hypot(w.px - prior.x, w.py - prior.y) < 5;
    const enemyAlpha = (steps % 2 + alpha) / 2;
    const current=snapshot();
    w.visual={...current,enemyAlpha,dt};
    if(interpolate)for(const key of ['x','y','z','crouch','land','stride','gaitWeight','stepLength','vx','vy'])w.visual[key]=lerp(prior[key],current[key],alpha);
    X = surface.ctx;
    w.viewWidth=surface.width;
    drawScene(w, (steps+alpha)/2+(w.introTicks>0?(84-w.introTicks)/2:0));
    w.visual = null;
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); surface.dispose(); };
}

const movementKeys = {arrowleft:'l', a:'l', arrowright:'r', d:'r', arrowup:'u', w:'u', arrowdown:'d', s:'d'};
const actionKeys = {Space:'dash', KeyJ:'jump', KeyX:'sprint', KeyC:'crouch', ShiftLeft:'runLeft', ShiftRight:'runRight'};
const arenaInputs = new Map();

function setArenaInput(source, key) {
  const previous = arenaInputs.get(source);
  if (previous === key) return;
  if (key) {
    arenaInputs.set(source, key);
    // Keep short presses that begin and end between two simulation ticks.
    if (!K[key] && W?.play && !W.paused) {
      if(key==='jump') W.tapJump=true;
      if(key==='dash') W.tapDash=true;
    }
    K[key] = 1;
  } else arenaInputs.delete(source);
  if (previous) K[previous] = Number([...arenaInputs.values()].includes(previous));
}

function resetArenaInput() {
  arenaInputs.clear();
  if(W) W.tapJump=W.tapDash=false;
  for (const key of Object.keys(K)) K[key] = 0;
}

const keyboardSource = e => `keyboard:${e.code && e.code !== 'Unidentified' ? e.code : e.key.toLowerCase()}`;
addEventListener('keydown', e => {
  const key = actionKeys[e.code] || movementKeys[e.key.toLowerCase()];
  if (!key || !W?.play || W.paused || e.altKey || e.ctrlKey || e.metaKey) return;
  if (key === 'dash' && e.target instanceof Element && e.target.closest('button, summary')) return;
  e.preventDefault();
  if (!e.repeat) setArenaInput(keyboardSource(e), key);
});
addEventListener('keyup', e => setArenaInput(keyboardSource(e)));

function bindArenaButton(button, key) {
  const directions=['l','r','u','d'];
  if(directions.includes(key))button.addEventListener('pointermove',e=>{
    if(!button.hasPointerCapture(e.pointerId)||!W?.play||W.paused)return;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#dp button');
    const next=target?.dataset.k;
    setArenaInput('pointer:'+e.pointerId,directions.includes(next)?next:null);
  });
  button.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !W?.play || W.paused) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    setArenaInput(`pointer:${e.pointerId}`, key);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(event, e => setArenaInput(`pointer:${e.pointerId}`));
  }
  button.addEventListener('click', e => {
    if (e.detail || !W?.play || W.paused) return;
    const source = Symbol();
    setArenaInput(source, key);
    later(() => setArenaInput(source), STEP_MS * 3);
  });
}
