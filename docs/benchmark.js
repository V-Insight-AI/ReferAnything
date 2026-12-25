'use strict';
// Task order, markers, colors and aggregates aligned with radar_web.html.
const radarModels = [
  {name:'ReferAnything', color:'#2365b2', symbol:'dot', dash:'none', unsupported:[]},
  {name:'LocateAnything', color:'#8193a5', symbol:'diamond', dash:'none', unsupported:['Visual Prompt','Trajectory']},
  {name:'GroundAnything', color:'#c18c58', symbol:'square', dash:'5.5 2.5', unsupported:['Multi-image','Trajectory']},
  {name:'WeVisOne-VL', color:'#68a18d', symbol:'up', dash:'9.5 2.5 1.5 2.5', unsupported:[]},
  {name:'Rex-Omni', color:'#a47791', symbol:'cross', dash:'5.5 2.5', unsupported:[]},
  {name:'Qwen3.5-9B', color:'#9290be', symbol:'down', dash:'1.6 2.6', unsupported:[]}
];

const axes = [
  ['Detection', '目标检测', [64.73,55.50,46.27,58.50,52.87,50.47]],
  ['Referring', '指代表达', [93.18,88.65,84.30,91.35,83.65,89.32]],
  ['Rejection Referring', '拒识指代', [90.27,24.97,4.27,49.90,16.17,13.37]],
  ['Complex Referring', '复杂指代', [71.51,50.37,24.51,58.63,47.74,58.89]],
  ['Multi-image', '多图定位', [77.40,8.80,0,17.40,16.60,38.00]],
  ['Trajectory', '轨迹定位', [47.03,0,0,35.13,35.23,28.70]],
  ['Multi-turn', '多轮对话', [87.85,59.65,61.75,73.15,58.60,78.35]],
  ['Visual Prompt', '视觉提示', [67.40,0,33.53,44.80,30.78,47.23]],
  ['Layout', '版面分析', [74.60,73.45,62.55,30.05,63.15,26.05]],
  ['OCR', '文字识别', [61.65,34.85,42.45,49.90,34.35,33.60]],
  ['GUI', '界面定位', [72.57,69.17,84.27,55.87,57.03,68.23]],
  ['Pointing', '目标指点', [77.17,66.43,66.57,78.93,57.60,63.63]]
];

const displayExponents = {Referring:2.4, GUI:0.55, Layout:2.4};
const unsupportedRadius = 0.005;

const taskAxes = [0,1,7,11,4,6,5,8,9,10];
const referringAxis = 1, rejectionAxis = 2, complexAxis = 3;
let category = 0, dataset = 0, barRafIds = [];

function marker(k, x, y){
  const {symbol, color} = radarModels[k];
  const shapes = {
    dot:`<circle r="3.4" fill="${color}" stroke="${color}" stroke-width="1"/>`,
    diamond:'<path d="M0 -3.8 3.8 0 0 3.8 -3.8 0Z"/>',
    square:'<rect x="-2.8" y="-2.8" width="5.6" height="5.6"/>',
    up:'<path d="M0 -3.2 3.2 2.8 -3.2 2.8Z"/>',
    down:'<path d="M0 3.2 3.2 -2.8 -3.2 -2.8Z"/>',
    cross:'<path d="M-1 -3H1V-1H3V1H1V3H-1V1H-3V-1H-1Z"/>'
  };
  const op = k === 0 ? '' : ' fill-opacity="0.9" stroke-opacity="0.9"';
  return `<g transform="translate(${x} ${y})" stroke="${color}" stroke-width="1.35" stroke-linejoin="miter" fill="#ffffff"${op}>${shapes[symbol]}</g>`;
}

function axisFraction(axis, k){
  const [name,,values] = axis;
  if(radarModels[k].unsupported.includes(name)) return unsupportedRadius;
  const score = values[k], max = Math.max(...values);
  if(!max) return 0;
  return Math.pow(score / max, displayExponents[name] ?? 1);
}

function showRadarTooltip(axisIdx, event){
  const tip = $('#radarTooltip');
  const stage = $('.radar-stage');
  if(!tip || !stage) return;
  const [en, cn, values] = axes[axisIdx];
  const maxVal = Math.max(...values);
  const ranked = radarModels.map((m, k) => ({
    name:m.name, color:m.color, val:values[k], ours:k === 0,
    unsupported:m.unsupported.includes(en)
  })).sort((a, b) => b.val - a.val);
  tip.innerHTML = `<h5>${L(en, cn)}</h5>` + ranked.map(r => {
    const scoreTxt = r.unsupported ? 'N/A' : r.val.toFixed(2);
    const gap = maxVal - r.val;
    const gapTxt = r.unsupported ? '—' : gap === 0 ? '0' : `−${gap.toFixed(2)}`;
    return `<div class="tt-row${r.ours ? ' tt-ours' : ''}"><span><i style="background:${r.color}"></i>${r.name}</span><b>${scoreTxt}<em>${gapTxt}</em></b></div>`;
  }).join('');
  tip.hidden = false;
  const rect = stage.getBoundingClientRect();
  const tw = tip.offsetWidth || 220, th = tip.offsetHeight || 165;
  let left = (event ? event.clientX - rect.left + 14 : rect.width * 0.5);
  let top = (event ? event.clientY - rect.top - th / 2 : 20);
  if(left + tw > rect.width - 8) left = Math.max(8, (event ? event.clientX - rect.left - tw - 14 : rect.width - tw - 8));
  top = Math.max(8, Math.min(rect.height - th - 8, top));
  tip.style.left = left + 'px';
  tip.style.top = top + 'px';
}

function hideRadarTooltip(){
  const tip = $('#radarTooltip');
  if(tip) tip.hidden = true;
}

function drawRadar(){
  const point = (i, r) => [315 + Math.sin(Math.PI * i / 6) * r, 270 - Math.cos(Math.PI * i / 6) * r].map(v => +v.toFixed(2));
  const radius = 208;
  const poly = r => axes.map((_, j) => point(j, r)).join(' ');
  const segments = radarModels.map((m, k) => axes.map((axis, j) => point(j, radius * axisFraction(axis, k))));
  let html = '<svg viewBox="-34 -10 698 560" aria-label="' + L('Scores across twelve tasks', '十二类任务得分') + '">';
  // Soft tinted 12-gon backdrop & grid aligned with radar_web.html
  html += '<polygon points="' + poly(radius) + '" fill="#f7fafd"/>';
  html += '<g fill="none" stroke="#dce5ed" stroke-width="0.9">';
  for(let i = 1; i <= 4; i++) html += '<polygon points="' + poly(i * radius / 5) + '"/>';
  axes.forEach((a, i) => html += '<path d="M315 270L' + point(i, radius) + '"/>');
  html += '</g>';
  html += '<polygon points="' + poly(radius) + '" fill="none" stroke="#c8d6e4" stroke-width="1.2"/>';
  html += '<polygon points="' + segments[0].join(' ') + '" fill="#2365b2" fill-opacity="0.085"/>';

  for(const k of [1,2,3,4,5,0]){
    const m = radarModels[k], coords = segments[k].join(' ');
    html += '<g class="curve' + (k === 0 ? ' curve-ours' : '') + '" data-series="' + k + '" stroke-linejoin="round" fill="none">';
    html += '<polygon points="' + coords + '" stroke="' + m.color + '"' + (k ? ' stroke-opacity="0.9"' : '') + ' stroke-width="' + (k ? 1.85 : 3.4) + '"' + (m.dash !== 'none' ? ' stroke-dasharray="' + m.dash + '"' : '') + '/>';
    segments[k].forEach(([x, y]) => html += marker(k, x, y));
    html += '</g>';
  }

  const positions = [[315,20],[466,49],[559,137],[581,270],[561,401],[463,492],[315,521],[165,493],[78,401],[56,270],[62,139],[163,49]];
  axes.forEach(([en, cn], i) => {
    const [x, y] = positions[i], name = L(en, cn), words = name.split(' ');
    const a = point(i - 0.5, 215), b = point(i + 0.5, 215);
    const text = words.map((w, j) => '<tspan x="' + x + '" y="' + (y + 6 + 21 * (j - (words.length - 1) / 2)) + '">' + w + '</tspan>').join('');
    html += `<g data-axis="${i}" tabindex="0" role="button" aria-label="${name}" aria-pressed="false">
      <path d="M315 270L${a}A215 215 0 0 1 ${b}Z" fill="transparent"/>
      <text text-anchor="middle">${text}</text></g>`;
  });
  $('#chart').innerHTML = html + '</svg>';

  $('#legend').innerHTML = radarModels.map(({name, color, dash}, i) => `<button type="button" data-key="${i}"><svg viewBox="0 0 46 16" aria-hidden="true">
    <path d="M2 8H44" stroke="${color}" stroke-width="${i ? 1.8 : 3}"${dash !== 'none' ? ` stroke-dasharray="${dash}"` : ''}/>${marker(i, 23, 8)}</svg>${name}</button>`).join('');

  $$('#chart [data-axis]').forEach((el, i) => {
    el.onclick = () => selectAxis(i);
    el.onpointerenter = e => showRadarTooltip(i, e);
    el.onpointermove = e => showRadarTooltip(i, e);
    el.onpointerleave = hideRadarTooltip;
    el.onfocus = () => showRadarTooltip(i, null);
    el.onblur = hideRadarTooltip;
    el.onkeydown = e => { if(['Enter',' '].includes(e.key)){ e.preventDefault(); selectAxis(i); } };
  });

  const highlightSeries = k => {
    $$('#chart .curve').forEach(line => {
      const idx = +line.dataset.series;
      line.classList.toggle('emphasis', idx === k);
      line.classList.toggle('dimmed', k >= 0 && idx !== k);
    });
  };
  $$('#legend button').forEach((b, i) => {
    b.onpointerenter = b.onfocus = () => highlightSeries(i);
    b.onpointerleave = b.onblur = () => highlightSeries(-1);
    b.onclick = () => highlightSeries(i);
  });
}

function groupOf(name){
  if(/^ReferAnything/.test(name)) return 'ours';
  if(/^(WeDetect|WeVisOne|Rex-Omni|LocateAnything|GroundAnything|DeepEyes|Seg-Zero|VisionReasoner|RegionReasoner)/.test(name)) return 'ground';
  if(/^(Grounding DINO|Falcon Perception|PP-OCR|T-Rex2)/.test(name)) return 'specialist';
  return 'general';
}

function groupLabel(g){
  return {
    ours:'ReferAnything',
    ground:L('Grounding VLMs', '视觉定位模型'),
    general:L('General VLMs', '通用多模态模型'),
    specialist:L('Specialists', '专用检测器')
  }[g] || g;
}

function animateScore(el, target, decimals){
  if(reduced){
    el.textContent = target.toFixed(decimals);
    return;
  }
  const dur = 720, t0 = performance.now();
  function tick(now){
    const p = Math.min(1, (now - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(decimals);
    if(p < 1){
      const id = requestAnimationFrame(tick);
      barRafIds.push(id);
    }
  }
  barRafIds.push(requestAnimationFrame(tick));
}

function bars(el, rows, decimals){
  barRafIds.forEach(cancelAnimationFrame);
  barRafIds = [];
  rows.sort((a, b) => b.value - a.value);
  // Dynamic horizontal scale: highest displayed score fills 100% of track
  const maxVal = Math.max(...rows.map(r => r.value), 1);

  const children = rows.map(({name, value}, idx) => {
    const pct = Math.max(2, Math.min(100, (value / maxVal) * 100));
    const row = document.createElement('div');
    row.className = 'score-row ' + groupOf(name);
    row.dataset.model = name;
    row.style.setProperty('--bar-delay', (idx * 38) + 'ms');
    row.innerHTML = '<span class="model"></span><span class="track"><i style="width:0%"></i></span><strong>0</strong>';
    row.querySelector('.model').textContent = name;
    const fill = row.querySelector('i');
    const num = row.querySelector('strong');
    if(reduced){
      fill.style.width = pct.toFixed(2) + '%';
      num.textContent = value.toFixed(decimals);
    }else{
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fill.style.width = pct.toFixed(2) + '%';
      }));
      animateScore(num, value, decimals);
    }
    return row;
  });
  el.replaceChildren(...children);
}

function renderDetailsTable(rows, decimals, metricLabel){
  const wrap = $('#detailsTableWrap');
  if(!wrap) return;
  const header = `<tr><th>#</th><th>${L('Model','模型')}</th><th>${L('Category','类别')}</th><th>${metricLabel}</th></tr>`;
  const body = rows.map((r, i) => {
    const g = groupOf(r.name);
    return `<tr class="${g === 'ours' ? 'ours-row' : ''}"><td>${i + 1}</td><td>${r.name}</td><td>${groupLabel(g)}</td><td>${r.value.toFixed(decimals)}</td></tr>`;
  }).join('');
  wrap.innerHTML = `<table class="details-table"><thead>${header}</thead><tbody>${body}</tbody></table>`;
}

const summaries = [
  ['det',[['COCO',2,'F1@mIoU'],['LVIS',5,'F1@mIoU'],['OdinW-13',6,'F1@mIoU']]],
  ['rec',[['RefCOCO',[0,1,2],'Mean F1@0.5'],['RefCOCO+',[3,4,5],'Mean F1@0.5'],['RefCOCOg',[6,7],'Mean F1@0.5'],['Ref-L4',8,'F1@0.5'],
          ['GroundingME',0,'F1@0.5','complex_rec'],['Ref-Adv-s',1,'F1@0.5','complex_rec'],['PR-Bench',2,'mAcc','complex_rec'],
          ['ReasonSeg',4,'Pr','complex_rec'],['gRefCOCO',5,'Pr','complex_rec'],['gRefCOCO · Rejection',6,'N-Acc','complex_rec'],
          ['HumanRef',7,'DF1','complex_rec'],['PBench',5,'Avg','pbench']]],
  null, null,
  ['multi_image',[['MIG-Bench',10,'Overall Acc']]],
  ['trajectory',[['ReferFlow-Bench',[0,1,2],'Mean (Q-Acc, T-Acc, F-Acc)']]],
  ['multi_turn',[['RegionDial · RefCOCO+',7,'Avg AP50'],['RegionDial · RefCOCOg',15,'Avg AP50']]],
  ['visual_prompt',[['COCO · Box',2,'F1@mIoU'],['COCO · Point',5,'F1@mIoU'],['LVIS · Box',8,'F1@mIoU'],['LVIS · Point',11,'F1@mIoU']]],
  ['layout',[['DocLayNet',2,'F1@mIoU'],['M6Doc',5,'F1@mIoU']]],
  ['ocr',[['ICDAR2015',2,'F1@mIoU'],['TotalText',5,'F1@mIoU']]],
  ['gui',[['ScreenSpot-v2',6,'Overall Acc'],['OSWorld-G',7,'Exact Acc'],['ScreenSpot-Pro',12,'Avg','scpro']]],
  ['pointing',[['COCO',2,'F1@Point'],['LVIS',5,'F1@Point'],['Point-Bench',6,'Overall Acc']]]
];

const preferredModels = new Set(['Qwen3.5-4B','Qwen3.5-9B','LocateAnything-3B',
  'GroundAnything-4B','WeVisOne-VL-4B','Rex-Omni-3B']);

function benchmarkRows(source, indices){
  const candidates = [];
  for(const [name, values] of Object.entries(results[source])){
    const scores = indices.map(j => values[j]);
    if(!scores.every(Number.isFinite)) continue;
    const group = groupOf(name);
    const priority = group === 'ours' || preferredModels.has(name) ? 0 : group === 'general' ? 2 : 1;
    candidates.push({name, priority, value:scores.reduce((a, b) => a + b, 0) / scores.length});
  }
  return candidates.sort((a, b) => a.priority - b.priority || b.value - a.value).slice(0, 10);
}

function referringSpoke([,,label,source]){
  if(label === 'N-Acc') return rejectionAxis;
  return source ? complexAxis : referringAxis;
}

function showBenchmark(){
  const [key, list] = summaries[category];
  const [name, columns, label, source = key] = list[dataset];
  const selectedAxis = category === referringAxis ? referringSpoke(list[dataset]) : category;
  $$('#chart [data-axis]').forEach((el, i) => {
    el.classList.toggle('active', i === selectedAxis);
    el.setAttribute('aria-pressed', i === selectedAxis);
  });
  const indices = [columns].flat();
  const rows = benchmarkRows(source, indices);
  const decimals = indices.length > 1 ? 2 : 1;
  $('#measure').textContent = name.split(' · Rejection')[0] + ' · ' + label;
  bars($('#barChart'), rows, decimals);
  renderDetailsTable(rows, decimals, label);

  const labels = {ours:'ReferAnything', ground:L('Grounding VLMs','视觉定位模型'), general:L('General VLMs','通用多模态模型'), specialist:L('Specialists','专用检测器')};
  $('#groups').innerHTML = Object.entries(labels).filter(([k]) => rows.some(r => groupOf(r.name) === k))
    .map(([k, n]) => '<span class="' + k + '">' + n + '</span>').join('');
}

function selectAxis(axis){
  const task = axis === rejectionAxis || axis === complexAxis ? referringAxis : axis;
  const index = task === referringAxis ? summaries[task][1].findIndex(d => referringSpoke(d) === axis) : 0;
  selectTask(task, index);
  if(matchMedia('(max-width:980px)').matches && $('#barChart').getBoundingClientRect().top > innerHeight - 100){
    $('.benchmark').scrollIntoView({block:'start'});
  }
}

function selectTask(task, index = 0){
  category = task;
  dataset = index;
  $$('#categories button').forEach((el, i) => el.setAttribute('aria-pressed', taskAxes[i] === task));
  const names = summaries[task][1].map(([name,,label]) => label === 'N-Acc' ? L(name, 'gRefCOCO · 拒识') : name);
  $('#benchmarks').hidden = names.length === 1;
  const picker = $('#benchmarkSelect');
  picker.setAttribute('aria-label', L('Benchmark', '评测基准'));
  options(picker, names, dataset);
  function selectBenchmark(idx){
    dataset = idx;
    picker.selectedIndex = idx;
    [...$('#benchmarks').children].forEach((el, j) => el.setAttribute('aria-pressed', j === idx));
    showBenchmark();
  }
  tabs('#benchmarks', names, dataset, selectBenchmark);
  picker.onchange = () => selectBenchmark(picker.selectedIndex);
  showBenchmark();
}

function renderBenchmarks(){
  drawRadar();
  const labels = taskAxes.map(i => L(axes[i][0], axes[i][1]));
  tabs('#categories', labels, taskAxes.indexOf(category), i => selectTask(taskAxes[i]));
  selectTask(category, dataset);
}
