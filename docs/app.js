'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
const icon = n => n === 'github'
  ? '<svg viewBox="0 0 24 24" class="icon" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18A11 11 0 0 1 12 6.25c.98 0 1.96.13 2.88.39 2.19-1.49 3.15-1.18 3.15-1.18.63 1.58.24 2.75.12 3.04.73.8 1.18 1.83 1.18 3.08 0 4.43-2.7 5.41-5.27 5.69.42.36.78 1.06.78 2.14v3.14c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .7Z"/></svg>'
  : '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
    icons[n].map(([tag, a]) => '<' + tag + ' ' + Object.entries(a).map(([k, v]) => k + '="' + v + '"').join(' ') + '/>').join('') + '</svg>';

$$('[data-i]').forEach(el => { el.outerHTML = icon(el.dataset.i); });

const L = a => a;
const taskNames = () => L(
  ['Detection','Referring','Visual Prompt','Pointing','Multi-Image','Multi-Turn','Trajectory','Layout','OCR','GUI'],
  ['目标检测','指代表达','视觉提示','目标指点','多图定位','多轮对话','轨迹定位','版面分析','文字识别','界面定位']
);
const taskIcons = 'det rec vp point multi turn trajectory layout ocr gui'.split(' ');
const navIds = ['overview','method','training','results','examples','cite'];

/* ==================== NAVIGATION, SIDE-NAV & SCROLL ==================== */
function registerNav(){
  const labels = L(['Highlights','Method','Data & Training','Results','Visualizations','Citation'],['亮点','架构','训练','评测','案例','引用']);
  $('#nav').innerHTML = labels.map((n, i) => '<a href="#' + navIds[i] + '">' + n + '</a>').join('') + '<span class="nav-indicator" aria-hidden="true"></span>';
  $('#sideNav').innerHTML = '<a href="#top"><span>' + L('Top','顶部') + '</span></a>' + labels.map((n, i) => '<a href="#' + navIds[i] + '"><span>' + n + '</span></a>').join('');
}
registerNav();

function menu(open){
  $('#nav').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', open);
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click', e => { if(!e.target.closest('#menu')) menu(false); });
document.addEventListener('keydown', e => { if(e.key === 'Escape') menu(false); });

function updateNavIndicator(){
  const ind = $('.nav-indicator');
  const active = $('#nav a.current');
  if(!ind) return;
  if(!active || matchMedia('(max-width:820px)').matches){
    ind.style.opacity = '0';
    return;
  }
  ind.style.opacity = '1';
  ind.style.width = active.offsetWidth + 'px';
  ind.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}

function progress(){
  const h = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  $('.progress').style.transform = 'scaleX(' + Math.min(1, scrollY / h) + ')';
  const heroBottom = $('#top') ? $('#top').getBoundingClientRect().bottom : 200;
  $('#header').classList.toggle('scrolled', scrollY > 180 || heroBottom < 120);
  $('#sideNav').classList.toggle('visible', scrollY > 420);
  let i = navIds.findLastIndex(k => $('#' + k).getBoundingClientRect().top < innerHeight * 0.35);
  if(scrollY >= h - 4) i = navIds.length - 1;
  $$('#nav a').forEach((a, j) => a.classList.toggle('current', j === i));
  $$('#sideNav a').forEach((a, j) => a.classList.toggle('current', (i < 0 && j === 0) || j === i + 1));
  updateNavIndicator();
}
addEventListener('scroll', progress, {passive:true});
addEventListener('resize', () => { updateNavIndicator(); positionTaskPill(); center(); });

/* ==================== SCROLL REVEAL & SPOTLIGHT / TILT ==================== */
const revealObs = new IntersectionObserver(entries => entries.forEach(e => {
  if(e.isIntersecting){
    e.target.classList.remove('pending');
    revealObs.unobserve(e.target);
  }
}), {rootMargin:'80px', threshold:0.06});

$$('.reveal').forEach((el, idx) => {
  const st = el.dataset.stagger ? Number(el.dataset.stagger) * 70 : (idx % 4) * 55;
  el.style.setProperty('--d', st + 'ms');
  if(!reduced && el.getBoundingClientRect().top > innerHeight) el.classList.add('pending');
  revealObs.observe(el);
});

// Cursor spotlight on .spot cards
document.addEventListener('pointermove', e => {
  const card = e.target.closest('.spot');
  if(!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  card.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, {passive:true});

// Subtle 3D tilt on architecture frame
if(!reduced){
  $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1400px) rotateX(${(-py * 2.2).toFixed(2)}deg) rotateY(${(px * 2.6).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

// Stat Count-Up Animation
const statObs = new IntersectionObserver(entries => entries.forEach(e => {
  if(!e.isIntersecting) return;
  statObs.unobserve(e.target);
  if(reduced) return;
  $$('.stat-val[data-count]').forEach(el => {
    const target = Number(el.dataset.count), suffix = el.dataset.suffix || '', dur = 850, t0 = performance.now();
    (function tick(now){
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if(p < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    })(t0);
  });
}), {threshold:0.35});
const statsEl = $('.stats');
if(statsEl) statObs.observe(statsEl);

/* ==================== HERO MINIMAL INTERACTIVE PRECISION GRID ==================== */
(function initHeroCanvas(){
  const canvas = $('#heroCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, active = true, rafId = 0;
  let mx = -9999, my = -9999, smx = -9999, smy = -9999;
  const locks = [];

  function resize(){
    const r = canvas.getBoundingClientRect();
    if(!r.width || !r.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  if(typeof ResizeObserver !== 'undefined'){
    new ResizeObserver(resize).observe(canvas.parentElement);
  }
  addEventListener('resize', resize);

  $('#top').addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top;
    if(smx < -9000){ smx = mx; smy = my; }
  }, {passive:true});
  $('#top').addEventListener('pointerleave', () => { mx = -9999; my = -9999; });
  $('#top').addEventListener('pointerdown', e => {
    if(e.target.closest('a,button,#teaser')) return;
    const r = canvas.getBoundingClientRect();
    locks.push({x:e.clientX - r.left, y:e.clientY - r.top, born:performance.now()});
    if(locks.length > 4) locks.shift();
  });

  function draw(now){
    if(!active) return;
    ctx.clearRect(0, 0, W, H);
    if(!W || !H){ rafId = requestAnimationFrame(draw); return; }

    if(mx > -9000){
      smx += (mx - smx) * 0.14;
      smy += (my - smy) * 0.14;
    }else{
      smx = -9999; smy = -9999;
    }

    const step = 44;
    const radius = 175;
    const fadeBottom = Math.min(H * 0.78, 560);

    // 1. Soft radial light wash & whisper-fine illuminated grid hairlines around cursor
    if(smx > -9000 && smy < fadeBottom){
      const glow = ctx.createRadialGradient(smx, smy, 0, smx, smy, radius);
      glow.addColorStop(0, 'rgba(37,99,235,0.055)');
      glow.addColorStop(0.55, 'rgba(14,165,164,0.025)');
      glow.addColorStop(1, 'rgba(37,99,235,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(smx, smy, radius, 0, Math.PI * 2);
      ctx.fill();

      const startCol = Math.max(0, Math.floor((smx - radius) / step));
      const endCol = Math.min(Math.ceil(W / step), Math.ceil((smx + radius) / step));
      const startRow = Math.max(0, Math.floor((smy - radius) / step));
      const endRow = Math.min(Math.ceil(fadeBottom / step), Math.ceil((smy + radius) / step));

      ctx.lineWidth = 0.7;
      for(let c = startCol; c <= endCol; c++){
        const x = c * step + 0.5;
        const dx = Math.abs(x - smx);
        if(dx > radius) continue;
        const a = Math.pow(1 - dx / radius, 1.4) * 0.11;
        const g = ctx.createLinearGradient(x, Math.max(0, smy - radius), x, Math.min(fadeBottom, smy + radius));
        g.addColorStop(0, 'rgba(37,99,235,0)');
        g.addColorStop(0.5, `rgba(37,99,235,${a.toFixed(3)})`);
        g.addColorStop(1, 'rgba(14,165,164,0)');
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, Math.max(0, smy - radius));
        ctx.lineTo(x, Math.min(fadeBottom, smy + radius));
        ctx.stroke();
      }
      for(let r = startRow; r <= endRow; r++){
        const y = r * step + 0.5;
        const dy = Math.abs(y - smy);
        if(dy > radius) continue;
        const a = Math.pow(1 - dy / radius, 1.4) * 0.1;
        const g = ctx.createLinearGradient(Math.max(0, smx - radius), y, Math.min(W, smx + radius), y);
        g.addColorStop(0, 'rgba(37,99,235,0)');
        g.addColorStop(0.5, `rgba(14,165,164,${a.toFixed(3)})`);
        g.addColorStop(1, 'rgba(37,99,235,0)');
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(Math.max(0, smx - radius), y);
        ctx.lineTo(Math.min(W, smx + radius), y);
        ctx.stroke();
      }
    }

    // 2. Crisp 1:1 miniature '+' calibration crosshairs with smooth cursor illumination
    const wave = reduced ? 0 : now * 0.0005;
    for(let x = step; x < W; x += step){
      for(let y = step; y < fadeBottom; y += step){
        const edgeFade = Math.max(0, 1 - Math.pow(y / fadeBottom, 2.2));
        const dx = x - smx, dy = y - smy, dist = Math.hypot(dx, dy);
        const prox = smx > -9000 && dist < radius ? Math.pow(1 - dist / radius, 1.6) : 0;
        const breath = reduced ? 0 : (Math.sin(wave + x * 0.004 + y * 0.004) * 0.02 + 0.02);
        const alpha = (0.065 + breath + prox * 0.34) * edgeFade;
        if(alpha < 0.015) continue;

        const arm = 1.9 + prox * 1.9;
        ctx.save();
        ctx.translate(x + 0.5, y + 0.5);
        if(prox > 0.04) ctx.rotate(prox * Math.PI * 0.25);
        ctx.strokeStyle = prox > 0.08
          ? `rgba(37,99,235,${alpha.toFixed(3)})`
          : `rgba(0,59,115,${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.8 + prox * 0.3;
        ctx.beginPath();
        ctx.moveTo(-arm, 0); ctx.lineTo(arm, 0);
        ctx.moveTo(0, -arm); ctx.lineTo(0, arm);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Subtle click-to-focus viewfinder lock bracket (zero idle noise, tactile grounding easter egg)
    for(let i = locks.length - 1; i >= 0; i--){
      const lk = locks[i], age = now - lk.born;
      if(age > 950){ locks.splice(i, 1); continue; }
      const p = age / 950;
      const ease = 1 - Math.pow(1 - Math.min(1, p * 2.4), 3);
      const alpha = p < 0.2 ? p / 0.2 : Math.max(0, (1 - p) / 0.8);
      const half = 34 - ease * 10;
      const c = 8;
      ctx.save();
      ctx.strokeStyle = `rgba(37,99,235,${(alpha * 0.45).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lk.x - half, lk.y - half + c); ctx.lineTo(lk.x - half, lk.y - half); ctx.lineTo(lk.x - half + c, lk.y - half);
      ctx.moveTo(lk.x + half - c, lk.y - half); ctx.lineTo(lk.x + half, lk.y - half); ctx.lineTo(lk.x + half, lk.y - half + c);
      ctx.moveTo(lk.x - half, lk.y + half - c); ctx.lineTo(lk.x - half, lk.y + half); ctx.lineTo(lk.x - half + c, lk.y + half);
      ctx.moveTo(lk.x + half - c, lk.y + half); ctx.lineTo(lk.x + half, lk.y + half); ctx.lineTo(lk.x + half, lk.y + half - c);
      ctx.stroke();
      ctx.restore();
    }

    rafId = requestAnimationFrame(draw);
  }

  const visObs = new IntersectionObserver(entries => {
    active = entries[0].isIntersecting;
    if(active){ cancelAnimationFrame(rafId); rafId = requestAnimationFrame(draw); }
  });
  visObs.observe($('#top'));
  rafId = requestAnimationFrame(draw);
})();

/* ==================== SYNCHRONIZED HERO QUERY BAR <-> TEASER CAROUSEL ==================== */
let typerRun = 0;
function syncHeroPrompt(slideIndex){
  const runId = ++typerRun;
  const tagEl = $('#typerTag'), textEl = $('#typerText');
  if(!tagEl || !textEl) return;
  const f = slides[slideIndex];
  if(!f) return;
  const tag = slideLabel(f).toUpperCase();
  const fullText = L(...prompts[f.img]);
  tagEl.textContent = tag;
  if(reduced){
    textEl.textContent = fullText;
    return;
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    textEl.textContent = '';
    const stepMs = Math.max(10, Math.min(24, Math.floor(720 / Math.max(1, fullText.length))));
    for(let i = 1; i <= fullText.length; i++){
      if(runId !== typerRun) return;
      textEl.textContent = fullText.slice(0, i);
      await wait(stepMs);
    }
  })();
}

/* ==================== AUTHORS & ABSTRACT ==================== */
$('#authors').innerHTML = [0, 8].map(i => '<div>' + authors.slice(i, i + 8).map(([n, s]) => '<span>' + n + '<sup>' + s + '</sup></span>').join(' ') + '</div>').join('');

function highlightTerms(paragraphText, terms){
  const p = document.createElement('p');
  const escaped = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp('(' + escaped.join('|') + ')', 'g');
  paragraphText.split(re).forEach(part => {
    if(!part) return;
    if(terms.includes(part)){
      const s = document.createElement('strong');
      s.className = 'abs-key';
      s.textContent = part;
      p.appendChild(s);
    }else{
      p.appendChild(document.createTextNode(part));
    }
  });
  return p;
}

function showAbstract(){
  const translated = '多模态大语言模型在视觉定位方面取得了显著进展，但在多样的自由形式定位任务中同时实现精确目标感知与复杂关系推理仍然具有挑战性。首先，现有方法通常使用文本坐标来表示区域，这只能说明位置，却无法显式保留区分相似实例以及对参考目标进行推理所需的视觉证据。其次，随着目标数量增加，顺序坐标生成不仅会增加解码延迟，还会在回答历史中不断累积坐标词元，使后续定位逐渐偏向先前生成的坐标而非视觉证据。为应对上述挑战，我们提出 ReferAnything，一种将视觉定位建模为视觉证据提取并通过并行解码恢复目标坐标的统一视觉定位基座模型。具体而言，锚点引导的潜在推理（AGLR）利用粗粒度图像块级锚点触发连续视觉隐变量的生成，从而构建区域状态；同时采用显式视觉与空间监督保留区域信息，使每个区域状态既能指导坐标解码，也能作为后续定位的视觉证据。状态引导的并行解码（SGPD）随后在四轮几何约束决策中并行恢复所有目标框，且每个目标框均以其对应的区域状态和推理上下文为条件，从而消除跨框自回归，使坐标解码深度与目标框数量无关。以真实坐标为中心的高斯分布提供距离感知监督，将离散坐标决策与连续几何结构对齐。此外，我们引入双教师在线自蒸馏，在 GRPO 的响应级奖励之外提供步骤级监督，由指代教师与几何教师分别指导目标选择与坐标细化。在涵盖目标检测、指代表达理解、视觉提示定位、目标指点、多图定位、多轮定位、轨迹级定位、OCR、版面定位与 GUI 定位的超过 30 项基准设置上的广泛实验表明，ReferAnything 在多项基准上取得了所评测模型中的最佳结果。';
  const keys = L(
    ['ReferAnything','Anchor-Grounded Latent Reasoning (AGLR)','State-Guided Parallel Decoding (SGPD)','dual-teacher on-policy self-distillation','more than 30 benchmark settings'],
    ['ReferAnything','锚点引导的潜在推理（AGLR）','状态引导的并行解码（SGPD）','双教师在线自蒸馏','超过 30 项基准设置']
  );
  $('#full').replaceChildren(highlightTerms(L(abstractText, translated).trim(), keys));
}
showAbstract();

/* ==================== LIGHTBOX MODAL & TOAST ==================== */
const modal = $('#lightbox');
function show(html){
  $('#modal').innerHTML = html;
  modal.showModal();
  modal.scrollTop = modal.scrollLeft = 0;
  const img = $('#modal>img');
  if(img) img.onclick = () => img.classList.toggle('zoomed');
}
$('.close').onclick = () => modal.close();
modal.onclick = e => { if(e.target === modal) modal.close(); };
function zoom(src, label){ show('<img src="' + src + '" alt=""><p></p>'); $('#modal p').textContent = label; }

let toastTimer = 0;
function showToast(msg, page){
  const el = $('#toast');
  el.innerHTML = '<span></span>';
  el.querySelector('span').textContent = msg;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => { if(!el.classList.contains('show')) el.hidden = true; }, 320);
  }, 4200);
}

$$('[data-resource]').forEach(b => b.onclick = () => {
  const key = b.dataset.resource;
  const info = {
    Models:[L('Model weights coming soon.','模型权重即将发布。'), 16]
  }[key];
  if(info) showToast(info[0], info[1]);
});

const playIcon = (el, on) => {
  el.innerHTML = icon(on ? 'pause' : 'play');
  el.setAttribute('aria-label', on ? L('Pause','暂停') : L('Play','播放'));
};

/* ==================== FEATURED TEASER CAROUSEL ==================== */
const order = [9,7,11,13,10,17,14,8,6,15];
const slides = order.map(i => featured.find(f => f.img === 't' + i));
const prompts = {
  t9:['Find all the boys listening to the man tell a story.','找出所有在听男子讲故事的男孩。'],
  t7:['Find swans like the one in the red box.','找出与红框内天鹅同类的目标。'],
  t15:['Find the bottle with the orange label, the glass farthest from it, then the next glass back toward the bottle.','先找橙色标签的瓶子，再找离它最远的杯子，然后向瓶子方向移一个杯子。'],
  t13:['Find the girl pulled by the dog, then the man on her left.','找出被狗拉着的女孩和她左侧的男子。'],
  t11:['What in the picture can help you identify your car?','图中什么信息能帮你认出自己的车？'],
  t10:['Locate the difference between the two images.','找出两幅图的差异。'],
  t17:['Locate every word.','定位各个单词。'],
  t6:['Find all calculators.','找出所有计算器。'],
  t14:['Locate page headers, section headers, text and tables.','定位页眉、章节标题、正文和表格。'],
  t8:['Find the volume slider.','找到音量滑块。']
};
const sizes = [[1100,778],[640,480],[1100,825],[620,554],[848,420],[603,597],[628,628],[606,744],[612,561],[1024,768]];
const slideLabel = f => f.img === 't11' ? L('Complex Referring','复杂指代') : taskNames()[f.task];

function art(f, i){
  return '<span class="art"><img draggable="false" width="' + sizes[i][0] + '" height="' + sizes[i][1] + '" src="assets/' + f.img + '.webp" alt="' + L(...prompts[f.img]) + '">' +
    f.boxes.filter(b => b[4] !== '5292C6').map(([x, y, w, h, c], j) =>
      '<b style="left:' + x + '%;top:' + y + '%;width:' + w + '%;height:' + h + '%;border-color:#' + c + ';animation-delay:' + (j * 0.055) + 's"></b>'
    ).join('') + '</span>';
}

let pos = 10, running = true, teaserTimer = 0, teaserHover = false;

function scheduleTeaser(ms = 3200){
  clearTimeout(teaserTimer);
  if(!running) return;
  teaserTimer = setTimeout(() => {
    if(!running) return;
    if(modal.open || document.hidden || teaserHover || $('#teaser').getBoundingClientRect().bottom <= 0){
      scheduleTeaser(1200);
      return;
    }
    move(1, true);
  }, ms);
}

let lastSyncedSlide = -1;
function center(animate = false){
  const rail = $('#rail'), card = rail.children[pos];
  if(!card) return;
  rail.style.transition = animate ? 'transform .75s cubic-bezier(.2,.7,.2,1)' : 'none';
  rail.style.transform = 'translateX(' + (($('#teaser').clientWidth - card.offsetWidth) / 2 - card.offsetLeft) + 'px)';
  [...rail.children].forEach((c, idx) => {
    const isCenter = idx === pos;
    if(isCenter && !c.classList.contains('centered')){
      // Re-trigger crisp grounding box lock-in animation on newly centered card
      c.querySelectorAll('.art b').forEach(b => {
        b.style.animation = 'none';
        void b.offsetWidth;
        b.style.animation = '';
      });
    }
    c.classList.toggle('centered', isCenter);
  });
  const sIdx = pos % 10;
  $$('#dots button').forEach((dot, i) => dot.classList.toggle('selected', i === sIdx));
  if(sIdx !== lastSyncedSlide){
    lastSyncedSlide = sIdx;
    syncHeroPrompt(sIdx);
  }
}

function move(step, fromAuto = false){
  pos = 10 + (pos + step + 10) % 10;
  if(Math.abs(step) === 1 && pos === 10 && step > 0) pos = 20;
  else if(Math.abs(step) === 1 && pos === 19 && step < 0) pos = 9;
  center(true);
  scheduleTeaser(fromAuto ? 3200 : 4200);
}

function populate(){
  $('#rail').innerHTML = Array.from({length:3}, (_, k) =>
    slides.map((f, i) =>
      '<button type="button" class="shot" style="--ratio:' + (sizes[i][0] / sizes[i][1]) + '" data-slide="' + i + '" tabindex="' + (k === 1 ? '0' : '-1') + '">' +
      art(f, i) + '<span class="caption">' + icon(taskIcons[f.task]) + slideLabel(f) + icon('arrow') + '</span></button>'
    ).join('')
  ).join('');
  $('#dots').innerHTML = slides.map((f, i) => '<button type="button" aria-label="' + slideLabel(f) + '"></button>').join('');
  $$('#dots button').forEach((b, i) => b.onclick = () => move(i - pos % 10));
  $$('.shot').forEach(b => {
    const i = +b.dataset.slide, f = slides[i];
    b.onpointerenter = () => { teaserHover = true; };
    b.onpointerleave = () => { teaserHover = false; };
    b.onclick = () => { if(!swiped) show('<span class="enlarged art">' + art(f, i) + '</span><p><b>' + slideLabel(f) + '</b> · ' + L(...prompts[f.img]) + '</p>'); };
    b.onfocus = () => { if(b.matches(':focus-visible')){ pos = 10 + i; $('#teaser').scrollLeft = 0; center(); } };
  });
  playIcon($('#motion'), running);
  center();
}

$('#rail').ontransitionend = e => { if(e.target === $('#rail')){ pos = 10 + (pos % 10); center(); } };
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#motion').onclick = () => {
  running = !running;
  playIcon($('#motion'), running);
  if(running) move(1, true);
  else clearTimeout(teaserTimer);
};
let startX, swiped = false;
$('#teaser').onpointerdown = e => { startX = e.clientX; swiped = false; };
$('#teaser').onpointerup = e => { const diff = e.clientX - startX; swiped = Math.abs(diff) > 40; if(swiped){ move(diff < 0 ? 1 : -1); setTimeout(() => swiped = false, 350); } };
$('#teaser').onpointercancel = () => { swiped = false; };
populate();
document.fonts.ready.then(() => { center(); updateNavIndicator(); positionTaskPill(); });
scheduleTeaser(2600);

/* ==================== ARCHITECTURE DIAGRAM & 3 ANIMATED CONCEPT EXPLAINERS ==================== */
let methodAnimTimers = [];

function clearMethodTimers(){
  methodAnimTimers.forEach(id => clearInterval(id));
  methodAnimTimers = [];
}

function buildAglrViz(){
  const host = $('#vizAglr');
  if(!host) return;
  const cells = Array.from({length:25}, (_, i) => {
    const cls = i === 11 ? ' hot' : ([6,7,10,12,16].includes(i) ? ' halo' : '');
    return `<i class="mini-cell${cls}" data-c="${i}"></i>`;
  }).join('');
  host.innerHTML = `<div class="aglr-stage">
      <div class="mini-grid">${cells}<span class="mini-target-box"></span></div>
      <div class="aglr-arrow">→</div>
      <div class="aglr-flow">
        <div class="aglr-step s-phrase" data-s="0"><span>${L('Phrase','目标短语')}</span><code>&lt;query&gt;boy&lt;/query&gt;</code></div>
        <div class="aglr-step s-anchor" data-s="1"><span>${L('Anchor','空间锚点')}</span><code>&lt;P_11&gt;</code></div>
        <div class="aglr-step s-latent" data-s="2"><span>${L('Latents','区域隐变量')}</span><span class="latent-bars"><i style="height:7px"></i><i style="height:12px"></i><i style="height:9px"></i><i style="height:11px"></i></span></div>
      </div>
    </div>
    <div class="viz-foot"><span>${L('Region State','区域状态')}</span><b>(p, [z₁, z₂]) → ${L('Visual Evidence','视觉证据')}</b></div>`;

  let phase = 0;
  const applyPhase = p => {
    host.dataset.phase = p;
    $$('#vizAglr .aglr-step').forEach((el, k) => el.classList.toggle('active', k === p));
    const hot = $('#vizAglr .mini-cell[data-c="11"]');
    if(hot) hot.style.transform = p === 1 ? 'scale(1.18)' : '';
  };
  applyPhase(1);
  if(!reduced){
    methodAnimTimers.push(setInterval(() => { phase = (phase + 1) % 3; applyPhase(phase); }, 1350));
  }
}

function buildSgpdViz(){
  const host = $('#vizSgpd');
  if(!host) return;
  const boxData = [
    {id:'B1', coords:[210,410,390,590], order:[0,2,1,3]},
    {id:'B2', coords:[610,210,790,390], order:[1,3,0,2]},
    {id:'B3', coords:[610,610,790,790], order:[2,0,3,1]}
  ];
  const edgeCls = ['e-l','e-t','e-r','e-b'];

  host.innerHTML = `<div class="sgpd-top">
      <span class="sgpd-round-pill" id="sgpdMiniRound">${L('Round 1 / 4','第 1 / 4 轮')}</span>
      <span class="sgpd-speed">${L('x₁ < x₂, y₁ < y₂ · Parallel','x₁ < x₂, y₁ < y₂ · 并行')}</span>
    </div>
    <div class="sgpd-boxes">
      ${boxData.map((b, i) => `<div class="sgpd-mini-box" data-sb="${i}">${b.id}<span class="sgpd-mini-chk">✓</span></div>`).join('')}
    </div>
    <div class="sgpd-matrix">
      ${boxData.map((b, i) => `<div class="sgpd-mrow" data-sr="${i}"><span>${b.id}</span>${b.coords.map((_, j) => `<i class="sgpd-cell" data-sc="${j}">···</i>`).join('')}</div>`).join('')}
    </div>`;

  let step = 0; // 0..4 (0=r1, 1=r2, 2=r3, 3=r4, 4=hold)
  const renderStep = s => {
    const round = Math.min(4, s + 1);
    const pill = $('#sgpdMiniRound');
    if(pill) pill.textContent = L(`Round ${round} / 4`, `第 ${round} / 4 轮`);
    boxData.forEach((b, bi) => {
      const boxEl = $(`#vizSgpd [data-sb="${bi}"]`);
      if(!boxEl) return;
      boxEl.className = 'sgpd-mini-box';
      for(let r = 0; r < round; r++) boxEl.classList.add(edgeCls[b.order[r]]);
      if(round >= 3) boxEl.classList.add('checked');
      if(round === 4) boxEl.classList.add('locked');

      for(let j = 0; j < 4; j++){
        const cell = $(`#vizSgpd [data-sr="${bi}"] [data-sc="${j}"]`);
        if(!cell) continue;
        const resolvedAt = b.order.indexOf(j);
        if(resolvedAt < round){
          cell.textContent = b.coords[j];
          cell.className = 'sgpd-cell ' + (resolvedAt === round - 1 && s < 4 ? 'now' : 'on');
        }else{
          cell.textContent = '···';
          cell.className = 'sgpd-cell';
        }
      }
    });
  };
  renderStep(3);
  if(!reduced){
    step = 0;
    renderStep(0);
    methodAnimTimers.push(setInterval(() => {
      step = (step + 1) % 5;
      renderStep(step);
    }, 1050));
  }
}

function buildGaussianWidget(){
  const host = $('#gaussianWidget');
  if(!host) return;
  const centerBin = 210, sigma = 1.0;
  const g = d => Math.exp(-d * d / (2 * sigma * sigma));
  const total = Array.from({length:1000}, (_, i) => g(i - centerBin)).reduce((a, b) => a + b, 0);
  const bins = [-4,-3,-2,-1,0,1,2,3,4].map(d => ({d, token:centerBin + d, pct:100 * g(d) / total}));
  const maxPct = bins[4].pct;

  const w = 260, h = 84, padX = 14, baseY = 70;
  const step = (w - padX * 2) / (bins.length - 1);
  const peakX = padX + 4 * step;
  const barsSvg = bins.map((b, i) => {
    const cx = padX + i * step;
    const bh = Math.max(5, (b.pct / maxPct) * 52);
    return `<rect class="gauss-bar${b.d === 0 ? ' peak active' : ''}" data-gi="${i}" x="${(cx - 10).toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="20" height="${bh.toFixed(1)}" rx="4"/>`;
  }).join('');
  const curvePts = Array.from({length:45}, (_, k) => {
    const d = -4 + k * (8 / 44);
    const x = padX + ((d + 4) / 8) * (w - padX * 2);
    const y = baseY - (100 * g(d) / total / maxPct) * 52;
    return `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  host.innerHTML = `<svg class="gauss-svg" viewBox="0 0 ${w} ${h}" aria-label="Gaussian distance-aware distribution">
    <defs><linearGradient id="gaussGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#7C6BC4"/><stop offset="50%" stop-color="#2563EB"/><stop offset="100%" stop-color="#0EA5A4"/></linearGradient></defs>
    <line x1="6" y1="${baseY}" x2="${w - 6}" y2="${baseY}" stroke="#DCE5F0" stroke-width="1"/>
    <line class="gauss-onehot" x1="${peakX.toFixed(1)}" y1="10" x2="${peakX.toFixed(1)}" y2="${baseY}"/>
    <text x="${(peakX + 6).toFixed(1)}" y="15" font-size="8.5" font-family="JetBrains Mono,monospace" fill="#94A3B8">GT v*</text>
    ${barsSvg}
    <path class="gauss-curve" d="${curvePts}"/>
  </svg>
  <div class="gauss-readout"><span id="gOffset"></span><code id="gTok"></code><b id="gPct"></b></div>`;

  let hovered = false, curBin = 4;
  const sweepSeq = [4, 5, 6, 5, 4, 3, 2, 3];
  let sweepIdx = 0;

  function selectBin(i){
    curBin = i;
    const b = bins[i];
    $$('#gaussianWidget .gauss-bar').forEach((el, k) => el.classList.toggle('active', k === i));
    const offTxt = b.d === 0 ? L('GT Target','真值坐标') : L(`${b.d > 0 ? '+' : ''}${b.d} bin${Math.abs(b.d) > 1 ? 's' : ''}`, `偏移 ${b.d > 0 ? '+' : ''}${b.d} 格`);
    $('#gOffset').textContent = offTxt;
    $('#gTok').textContent = `<b_${b.token}>`;
    $('#gPct').textContent = b.pct.toFixed(1) + '%';
  }
  $$('#gaussianWidget .gauss-bar').forEach((el, i) => {
    el.onpointerenter = () => { hovered = true; selectBin(i); };
    el.onclick = e => { e.stopPropagation(); hovered = true; selectBin(i); };
  });
  host.onpointerleave = () => { hovered = false; };
  selectBin(4);

  if(!reduced){
    methodAnimTimers.push(setInterval(() => {
      if(hovered) return;
      sweepIdx = (sweepIdx + 1) % sweepSeq.length;
      selectBin(sweepSeq[sweepIdx]);
    }, 1150));
  }
}

function buildMethodBlocks(){
  clearMethodTimers();
  buildAglrViz();
  buildSgpdViz();
  buildGaussianWidget();
}

function buildDemos(){
  buildMethodBlocks();
  const demos = $$('#steps .concept');
  const arch = $('.architecture'), modes = $$('#archModes button'), regions = $$('.arch-region');

  function focusModule(i){
    arch.dataset.focus = i;
    modes.forEach((button, k) => button.setAttribute('aria-pressed', k === i + 1));
    demos.forEach((card, k) => {
      card.classList.toggle('lit', k === i);
      regions[k].setAttribute('aria-pressed', k === i);
      card.setAttribute('aria-pressed', k === i);
    });
  }
  modes.forEach((button, k) => button.onclick = () => focusModule(k - 1));
  demos.forEach((el, i) => {
    el.onclick = () => focusModule(el.classList.contains('lit') ? -1 : i);
    el.onkeydown = e => { if(['Enter',' '].includes(e.key)){ e.preventDefault(); focusModule(el.classList.contains('lit') ? -1 : i); } };
    regions[i].onclick = () => focusModule(el.classList.contains('lit') ? -1 : i);
  });
  $('#method').addEventListener('keydown', e => { if(e.key === 'Escape') focusModule(-1); });
  focusModule(-1);

  $('#methodZoom').onclick = () => {
    const selected = regions[Number(arch.dataset.focus)];
    const image = $('.arch-image img');
    if(!selected) return zoom(image.src, L('ReferAnything Model Design','ReferAnything 模型设计'));
    const part = selected.getBoundingClientRect(), full = image.getBoundingClientRect();
    const ratio = part.width / part.height;
    show('<div class="arch-detail"><img alt=""></div><p></p>');
    const detail = $('.arch-detail'), img = $('.arch-detail img');
    detail.style.aspectRatio = ratio;
    detail.style.setProperty('--fitted', 'min(84vw,' + (ratio * 73) + 'dvh,1480px)');
    detail.style.setProperty('--natural', Math.round(2700 * part.width / full.width) + 'px');
    img.style.width = 100 * full.width / part.width + '%';
    img.style.left = 100 * (full.left - part.left) / part.width + '%';
    img.style.top = 100 * (full.top - part.top) / part.height + '%';
    img.src = image.src;
    img.alt = selected.getAttribute('aria-label');
    $('#modal p').textContent = demos[arch.dataset.focus].querySelector('.concept-title').textContent;
    detail.onclick = () => detail.classList.toggle('zoomed');
  };
}
buildDemos();

/* ==================== TABS, OPTIONS & TRAINING TIMELINE ==================== */
function tabs(id, names, active, set, withIcons = false){
  const node = $(id);
  node.innerHTML = names.map((n, i) =>
    '<button type="button" aria-pressed="' + (i === active) + '">' + (withIcons ? icon(taskIcons[i]) : '') + n + '</button>'
  ).join('');
  [...node.children].forEach((b, i) => b.onclick = () => {
    [...node.children].forEach(x => x.setAttribute('aria-pressed', x === b));
    set(i);
  });
}
function options(el, names, i){
  el.innerHTML = names.map(n => '<option>' + n + '</option>').join('');
  el.selectedIndex = i;
}

let trainIndex = 0;
function renderTraining(){
  const training = [
    ['engine', L('Data Engine','数据引擎'), L('DATA CONSTRUCTION','数据构建'), L('Data Engine','数据引擎'), L(
      'We construct large-scale grounding data using images collected from LAION, COYO, and SA-1B. Our data engine consists of three stages: (1) Image Selection and Concept Extraction, (2) Bounding Box Generation and Verification, and (3) Referring and Reject Query Construction. The pipeline produces perception data with verified object annotations, reasoning data with complex referring expressions, and negative samples with no valid target.',
      '我们基于 LAION、COYO 与 SA-1B 收集的图像构建大规模定位数据。数据引擎包含三个阶段：（1）图像筛选与概念提取；（2）边界框生成与核验；（3）指代与拒识查询构建。该管线产出经核验的感知数据、含复杂指代表达的推理数据以及无有效目标的负样本。'
    )],
    ['composition', L('Three-Stage SFT','三阶段监督微调'), L('DATA COMPOSITION','数据配比'), L('Three-Stage Supervised Fine-Tuning','三阶段监督微调'), L(
      'We combine public data with data generated by our data engine and sample 151.6M, 68.8M, and 9.6M training examples for the three SFT stages, respectively.',
      '我们将公开数据与数据引擎生成的数据结合，为三个 SFT 阶段分别采样 151.6M、68.8M 和 9.6M 训练样本。'
    )],
    ['rl', L('Dual-Teacher RL','双教师强化学习'), L('REINFORCEMENT LEARNING','强化学习'), L('Dual-Teacher On-Policy Self-Distillation','双教师在线自蒸馏'), L(
      'The referring teacher uses the student’s verified box predictions from earlier regions to guide AGLR’s selection of the next spatial anchor. The geometry teacher uses ground-truth boxes to optimize offsets to the region latents and distills the resulting coordinate distributions into SGPD. GRPO complements this step-level supervision with response-level rewards.',
      '指代教师利用学生对先前区域的已验证框预测，指导 AGLR 选择下一个空间锚点。几何教师利用真值框优化区域隐变量偏移，并将所得坐标分布蒸馏至 SGPD。GRPO 以响应级奖励补充这一步骤级监督。'
    )]
  ];

  function showStage(i){
    trainIndex = i;
    const [src, name, kicker, title, body] = training[i];
    $('#trainKicker').textContent = kicker;
    $('#trainTitle').textContent = title;
    $('#trainText').textContent = body;
    $('#trainZoom img').src = 'assets/' + src + '.webp?v=2';
    $('#trainZoom img').alt = name;
    $('#trainZoom').onclick = () => zoom($('#trainZoom img').src, title);
    $('#stages').innerHTML = '';
    $$('#trainingTabs button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  }

  tabs('#trainingTabs', training.map(x => x[1]), trainIndex, showStage);
  showStage(trainIndex);
}
renderTraining();

/* ==================== VISUAL SHOWCASE (COMPACT SINGLE-ROW HORIZONTAL STRIP) ==================== */
let task = 0;
const cardSteps = new Map();
const cardInputs = new Map();
const LAYOUT_COLORS = ['#0EA5E9','#8B5CF6','#10B981','#F59E0B','#EC4899','#3B82F6','#14B8A6'];

// Per-task uniform compact image height (single scrollable horizontal row, zero black bars)
const TASK_IMG_HEIGHT = {
  0: 210, // Detection
  1: 215, // Referring
  2: 215, // Visual Prompt
  3: 215, // Pointing
  4: 205, // Multi-Image
  5: 215, // Multi-Turn
  6: 215, // Trajectory
  7: 255, // Layout (portrait pages stay crisp & legible)
  8: 195, // OCR (widescreen 16:9 scenes)
  9: 215  // GUI (widescreen 16:9 desktop screenshots)
};

function positionTaskPill(){
  const container = $('#tasks');
  if(!container || matchMedia('(max-width:1000px)').matches) return;
  let pill = container.querySelector('.tab-pill');
  if(!pill){
    pill = document.createElement('span');
    pill.className = 'tab-pill';
    pill.setAttribute('aria-hidden', 'true');
    container.prepend(pill);
  }
  const active = container.querySelector('button[aria-pressed=true]');
  if(!active) return;
  pill.style.width = active.offsetWidth + 'px';
  pill.style.height = active.offsetHeight + 'px';
  pill.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
}
if(typeof ResizeObserver !== 'undefined' && $('#tasks')){
  new ResizeObserver(() => positionTaskPill()).observe($('#tasks'));
}

function buildVectorSvg(item, boxes, extraCtx = []){
  const W = item.w || 1000, H = item.h || 1000;
  const minD = Math.min(W, H);
  const ptR = Math.max(4.5, minD * 0.0145);
  let parts = [];

  const drawShape = (b, cls, strokeOverride = null, isGui = false) => {
    if(b.length === 2){
      const cx = (b[0] * W / 1000).toFixed(1), cy = (b[1] * H / 1000).toFixed(1);
      parts.push(`<circle class="sc-pt-halo" cx="${cx}" cy="${cy}" r="${(ptR * 1.48).toFixed(1)}"/>`);
      parts.push(`<circle class="sc-pt-ring" cx="${cx}" cy="${cy}" r="${(ptR * 1.16).toFixed(1)}"/>`);
      parts.push(`<circle class="sc-pt-dot${cls}" cx="${cx}" cy="${cy}" r="${(ptR * 0.82).toFixed(1)}"/>`);
    }else if(b.length >= 4){
      const x = b[0] * W / 1000, y = b[1] * H / 1000;
      const bw = Math.max(2, (b[2] - b[0]) * W / 1000), bh = Math.max(2, (b[3] - b[1]) * H / 1000);
      const st = strokeOverride ? ` style="stroke:${strokeOverride};fill:${strokeOverride}14"` : '';
      parts.push(`<rect class="sc-box-halo" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2"/>`);
      parts.push(`<rect class="sc-box${cls}"${st} x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2"/>`);
      if(isGui){
        const cx = (x + bw / 2).toFixed(1), cy = (y + bh / 2).toFixed(1);
        const rr = Math.max(22, Math.max(bw, bh) * 0.9, minD * 0.042).toFixed(1);
        parts.push(`<circle class="sc-gui-ring" cx="${cx}" cy="${cy}" r="${rr}"/>`);
      }
    }
  };

  (item.vp || []).forEach(b => drawShape(b, ' m-vp'));
  (extraCtx || []).forEach(b => drawShape(b, ' m-ctx'));
  (boxes || []).forEach((b, i) => {
    const col = (item.colors && item.colors[i]) ? item.colors[i] : (item.multiColor ? LAYOUT_COLORS[i % LAYOUT_COLORS.length] : null);
    drawShape(b, '', col, !!item.guiTask);
  });

  return `<svg class="sc-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${parts.join('')}</svg>`;
}

function getActiveInputIdx(item, key){
  if(!item.inputs || !item.inputs.length) return -1;
  return cardInputs.has(key) ? cardInputs.get(key) : item.targetIdx;
}

function openShowcaseModal(itemIdx){
  const item = showcase[task][itemIdx];
  const key = `${task}-${itemIdx}`;
  const stepIdx = cardSteps.get(key) || 0;
  const activeInIdx = getActiveInputIdx(item, key);
  const isTargetView = !item.inputs || activeInIdx === item.targetIdx;
  const activeData = item.steps ? item.steps[stepIdx] : item;
  const boxes = activeData.preds.ra || [];
  const ctx = activeData.ctx || [];
  const ratio = item.w / item.h;
  const maxW = Math.round(Math.min(920, window.innerHeight * 0.72 * ratio));
  const displaySrc = isTargetView ? item.img : item.inputs[activeInIdx];

  const inputStrip = item.inputs ? `<div class="sc-inputs sc-modal-inputs">${item.inputs.map((im, ii) =>
    `<button type="button" class="sc-in-thumb${ii === activeInIdx ? ' is-active' : ''}" data-min="${ii}" aria-pressed="${ii === activeInIdx}"><img src="assets/showcase/${im}" alt="Img ${ii + 1}"><span>Img ${ii + 1}${ii === item.targetIdx ? ' ★' : ''}</span></button>`
  ).join('')}</div>` : '';

  const stepBtns = item.steps ? `<div class="sc-steps">${item.steps.map((_, si) =>
    `<button type="button" class="sc-step-btn" data-ms="${si}" aria-pressed="${si === stepIdx}">${task === 6 ? L('Step ','步骤 ') : L('Turn ','轮次 ')}${si + 1}</button>`
  ).join('')}</div>` : '';
  const rejectBadge = (isTargetView && boxes.length === 0) ? `<span class="sc-reject">${L('Correctly rejected · No matching target','正确拒识 · 图中无匹配目标')}</span>` : '';

  show(`<div class="sc-modal">
    <div class="sc-modal-stage">
      <div class="sc-stage-fit" style="aspect-ratio:${item.w}/${item.h};max-width:${maxW}px">
        <img src="assets/showcase/${displaySrc}" alt="${activeData.q}" style="object-fit:${isTargetView ? 'fill' : 'contain'}">
        ${isTargetView ? buildVectorSvg(item, boxes, ctx) : ''}
      </div>
    </div>
    <div class="sc-modal-foot">
      ${inputStrip}
      <div class="sc-modal-q">${activeData.q}</div>
      ${rejectBadge}
      ${stepBtns}
    </div>
  </div>`);

  $$('#modal [data-ms]').forEach(b => b.onclick = () => {
    cardSteps.set(key, +b.dataset.ms);
    renderShowcaseGrid();
    openShowcaseModal(itemIdx);
  });
  $$('#modal [data-min]').forEach(b => b.onclick = () => {
    cardInputs.set(key, +b.dataset.min);
    renderShowcaseGrid();
    openShowcaseModal(itemIdx);
  });
}

function updateShowcaseNav(){
  const track = $('#showcaseGrid'), prev = $('#scPrev'), next = $('#scNext'), fill = $('#scScrollFill');
  if(!track) return;
  const isTraj = task === 6;
  track.classList.toggle('is-trajectory', isTraj);
  const hint = document.querySelector('.sc-scroll-hint');
  if(hint) hint.style.display = '';
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
  track.classList.toggle('is-centered', !isTraj && maxScroll <= 6);
  if(prev) prev.classList.toggle('hidden-nav', track.scrollLeft <= 6);
  if(next) next.classList.toggle('hidden-nav', maxScroll <= 6 || track.scrollLeft >= maxScroll - 6);
  if(fill){
    const viewRatio = Math.min(1, track.clientWidth / Math.max(1, track.scrollWidth));
    const pct = maxScroll > 0 ? track.scrollLeft / maxScroll : 0;
    const barW = Math.max(24, Math.round(viewRatio * 100));
    fill.style.width = barW + '%';
    fill.style.transform = `translateX(${((100 - barW) / barW * 100 * pct).toFixed(1)}%)`;
  }
}

function renderTrajectoryRow(item, i, targetH){
  const arrowSvg = `<span class="sc-traj-arrow" aria-hidden="true">${icon('right')}</span>`;
  const stepW = Math.round(targetH * (item.w / item.h));
  const stepBtns = item.steps.map((s, si) => {
    const boxes = s.preds.ra || [];
    const ctx = s.ctx || [];
    return `<button type="button" class="sc-traj-step-btn" data-open="${i}" data-open-step="${si}" aria-label="Enlarge Step ${si + 1}">
      <span class="sc-traj-badge">${si + 1}</span>
      <div class="sc-stage-fit" style="aspect-ratio:${item.w}/${item.h}">
        <img loading="lazy" src="assets/showcase/${item.img}" alt="Step ${si + 1}: ${s.q}">
        ${buildVectorSvg(item, boxes, ctx)}
      </div>
    </button>`;
  });
  const fullQuery = item.q || item.steps.map((s, si) => `${si + 1}. ${s.q}`).join(' · ');
  return `<article class="sc-card sc-traj-block" style="--tw:${stepW}px">
    <div class="sc-traj-strip" role="group" aria-label="Trajectory case ${i + 1} steps">${stepBtns.join(arrowSvg)}</div>
    <div class="sc-body">
      <p class="sc-query sc-traj-query">${fullQuery}</p>
    </div>
  </article>`;
}

function renderShowcaseCard(item, i, targetH){
  const key = `${task}-${i}`;
  const stepIdx = cardSteps.get(key) || 0;
  const activeInIdx = getActiveInputIdx(item, key);
  const isTargetView = !item.inputs || activeInIdx === item.targetIdx;
  const activeData = item.steps ? item.steps[stepIdx] : item;
  const boxes = activeData.preds.ra || [];
  const ratio = item.w / item.h;
  const cardW = Math.max(188, Math.min(390, Math.round(targetH * ratio)));
  const displaySrc = isTargetView ? item.img : item.inputs[activeInIdx];

  const inputStrip = item.inputs ? `<div class="sc-inputs">${item.inputs.map((im, ii) =>
    `<button type="button" class="sc-in-thumb${ii === activeInIdx ? ' is-active' : ''}" data-card="${i}" data-in="${ii}" aria-pressed="${ii === activeInIdx}" aria-label="View Img ${ii + 1}"><img loading="lazy" src="assets/showcase/${im}" alt="Img ${ii + 1}"><span>Img ${ii + 1}${ii === item.targetIdx ? ' ★' : ''}</span></button>`
  ).join('')}</div>` : '';

  const stepsBar = item.steps ? `<div class="sc-steps">${item.steps.map((_, si) =>
    `<button type="button" class="sc-step-btn" data-card="${i}" data-step="${si}" aria-pressed="${si === stepIdx}">${task === 6 ? L('Step ','步骤 ') : L('Turn ','轮次 ')}${si + 1}</button>`
  ).join('')}</div>` : '';

  const rejectBadge = (isTargetView && boxes.length === 0) ? `<span class="sc-reject">${L('Correctly rejected · No matching target','正确拒识 · 图中无匹配目标')}</span>` : '';

  return `<article class="sc-card" style="--cw:${cardW}px">
    ${inputStrip}
    <button type="button" class="sc-stage-btn" data-open="${i}" aria-label="${L('Enlarge prediction','放大查看预测')}">
      <div class="sc-stage-fit" style="aspect-ratio:${item.w}/${item.h}">
        <img loading="lazy" src="assets/showcase/${displaySrc}" alt="${activeData.q}" style="object-fit:${isTargetView ? 'fill' : 'contain'}">
        ${isTargetView ? buildVectorSvg(item, boxes, activeData.ctx || []) : ''}
      </div>
      <span class="sc-zoom-hint">${icon('expand')}</span>
    </button>
    <div class="sc-body">
      <p class="sc-query">${activeData.q}</p>
      ${rejectBadge}
      ${stepsBar}
    </div>
  </article>`;
}

function renderShowcaseGrid(resetScroll = false){
  const items = showcase[task] || [];
  const track = $('#showcaseGrid');
  const targetH = TASK_IMG_HEIGHT[task] || 210;
  const prevScroll = resetScroll ? 0 : track.scrollLeft;

  if(task === 6){
    track.innerHTML = items.map((item, i) => renderTrajectoryRow(item, i, targetH)).join('');
  }else{
    track.innerHTML = items.map((item, i) => renderShowcaseCard(item, i, targetH)).join('');
  }
  track.scrollLeft = prevScroll;

  $$('#showcaseGrid [data-open]').forEach(b => b.onclick = () => {
    const idx = +b.dataset.open;
    if(b.dataset.openStep !== undefined){
      cardSteps.set(`${task}-${idx}`, +b.dataset.openStep);
    }
    openShowcaseModal(idx);
  });
  $$('#showcaseGrid [data-step]').forEach(b => b.onclick = () => {
    cardSteps.set(`${task}-${b.dataset.card}`, +b.dataset.step);
    renderShowcaseGrid(false);
  });
  $$('#showcaseGrid [data-in]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    cardInputs.set(`${task}-${b.dataset.card}`, +b.dataset.in);
    renderShowcaseGrid(false);
  });
  requestAnimationFrame(updateShowcaseNav);
}

$('#showcaseGrid').addEventListener('scroll', updateShowcaseNav, {passive:true});
$('#scPrev').onclick = () => { const t = $('#showcaseGrid'); t.scrollBy({left:-Math.round(t.clientWidth * 0.72), behavior:'smooth'}); };
$('#scNext').onclick = () => { const t = $('#showcaseGrid'); t.scrollBy({left:Math.round(t.clientWidth * 0.72), behavior:'smooth'}); };
addEventListener('resize', updateShowcaseNav);

function gallery(){
  tabs('#tasks', taskNames(), task, i => {
    task = i;
    positionTaskPill();
    renderShowcaseGrid(true);
  }, true);
  requestAnimationFrame(positionTaskPill);
  renderShowcaseGrid(true);
}

gallery();
renderBenchmarks();

/* ==================== CITATION ==================== */
$('pre').textContent = citation;
$('#copy').onclick = async () => {
  let ok = false;
  try{ await navigator.clipboard.writeText(citation); ok = true; }
  catch{
    const r = document.createRange();
    r.selectNodeContents($('pre'));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    ok = document.execCommand('copy');
  }
  const btn = $('#copy');
  btn.classList.toggle('copied', ok);
  btn.querySelector('span').textContent = ok ? L('Copied ✓','已复制 ✓') : L('Press Ctrl+C','请按 Ctrl+C');
  setTimeout(() => {
    btn.classList.remove('copied');
    btn.querySelector('span').textContent = L('Copy','复制');
  }, 1800);
};

progress();
