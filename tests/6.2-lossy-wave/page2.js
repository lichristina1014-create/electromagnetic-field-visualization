/* ============================================================================
   6.2 损耗媒质中的均匀平面波 —— 页面专属（二）：讲解卡 / 面板装配 / 数据条 / 主循环 / 交互
   ⚠️ 所有进 DOM 的串都必须过 richHTML()（只认 @{...} 与 _x，**不认 Markdown 星号**）。
   ★ 三张讲解卡对应参考图：损耗从哪里来 → α 控制衰减 → 不再同相（复数 η̃）。
   ============================================================================ */
const CARDS=[
  {k:'1',tab:'1. 损耗从哪里来',cls:'c1',body:
    '损耗媒质（导电媒质）里 σ ≠ 0，<b>传导电流 σ@{E} 与位移电流 jωε@{E} 并存</b>：'+
    '<div class="frm">∇×@{H} = σ@{E} + jωε@{E} = jω·ε̃·@{E}，　ε̃ = ε − jσ/ω（<b>复数</b>）</div>'+
    '<ul><li>等效介电常数 ε̃ 变复数 ⇒ 波数跟着变复数：k̃ = ω√(με̃) = <b>β − jα</b></li>'+
    '<li>传导电流让电磁能量就地变成焦耳热 —— 这就是"损耗"的物理来源</li>'+
    '<li>σ/ωε（= tanδ）越大，传导电流占比越高，损耗越重</li></ul>'+
    '<div class="ex-note">⟶ 对照 6.1 第①步：理想介质 σ=0、ε̃=ε 是实数，k 也是实数 —— 只移相、不衰减。'+
    '本页从"实数 ε"到"复数 ε̃"的一小步，换来了衰减与相位差两大变化。</div>'},
  {k:'2',tab:'2. α：衰减常数',cls:'c3',body:
    '把 k̃ = β − jα 代回行波解，指数拆成两项：'+
    '<div class="frm">E_x = E_xm·e^(−αz)·e^(−jβz+jφ_x)<br>E_x(z,t) = E_xm·e^(−αz)·cos(ωt − βz + φ_x)</div>'+
    '<ul><li><b>振幅项 E_xm·e^(−αz)</b>：沿传播方向按<b>指数规律</b>衰减 —— 画布上的深红虚线包络</li>'+
    '<li><b>相位项 ωt−βz+φ_x</b>：β 是相位常数，决定波长 λ=2π/β 与相速度 v=ω/β</li>'+
    '<li><b>穿透深度 δ = 1/α</b>：振幅降到 1/e ≈ 36.8% 的传播距离（琥珀竖线），'+
    'α 越大 δ 越短、波"进不去"</li></ul>'+
    '<div class="ex-note">🔑 拖 α 滑块：包络实时收拢、δ 标记前移；α=0 时包络变平线，'+
    '退回理想介质 —— 衰减程度完全由 α 一个旋钮控制。</div>'},
  {k:'3',tab:'3. 不再同相：复数 η̃',cls:'c4',body:
    '波阻抗也跟着变复数：'+
    '<div class="frm">η̃ = √(μ/ε̃) = |η|·e^(jφ_η)，　φ_η = ½·atan(tanδ)</div>'+
    '<ul><li>@{H} = (1/η̃)·@{e}_z×@{E} ⇒ <b>@{H} 比 @{E} 滞后 φ_η</b>：蓝波峰比红波峰错后一点（α 越大越明显）</li>'+
    '<li>平均能流 S_avg = E₀²·e^(−2αx)/(2|η|)·cosφ_η：既按 e^(−2αx) 衰减，'+
    '又被 cosφ_η 打折 —— 相位差也在"吃"能量</li>'+
    '<li>良导体极限（σ≫ωε）：α≈β≈√(πfμσ)，φ_η→45°，δ 极薄 —— 这就是趋肤效应</li></ul>'+
    '<div class="ex-note">⟶ 数据条同时给源面与末端的 S_avg：两者的比值就是 e^(−2α·9m)，'+
    '能量沿程被介质吸收的直接证据。</div>'},
];
function renderExplain(sec){
  sec.innerHTML='';
  sec.appendChild(h('<div class="sec-title">讲解 · 损耗媒质</div>'));
  const tabs=h('<div class="card-tabs"></div>').firstChild;
  CARDS.forEach(c=>{
    const b=h('<button class="card-tab '+c.cls+(c.k===state.cardTab?' on':'')+'">'+c.tab+'</button>').firstChild;
    b.onclick=()=>{ state.cardTab=c.k; renderPanel(); };
    tabs.appendChild(b);
  });
  sec.appendChild(tabs);
  const cur=CARDS.find(c=>c.k===state.cardTab)||CARDS[0];
  const body=h('<div class="card-body '+cur.cls+'"><div class="ex-title">'+richHTML(cur.tab)+'</div></div>').firstChild;
  body.appendChild(h('<div class="ex-body">'+richHTML(cur.body)+'</div>').firstChild);
  sec.appendChild(body);
}
function renderPanel(){
  ['subSec','sliderSec','explainSec'].forEach(id=>{const el=document.getElementById(id);if(el)el.remove();});
  const mk=id=>{const d=document.createElement('div');d.className='panel-sec';d.id=id;return d;};
  let tog=document.getElementById('toggleSec');
  if(!tog){
    tog=mk('toggleSec');
    tog.appendChild(h('<label class="readout-toggle"><input type="checkbox" id="showReadoutCb"'+(state.showReadout?' checked':'')+'><span>在<b>画布下方</b>显示<b>实时数据</b>条</span></label>'));
    tog.querySelector('#showReadoutCb').onchange=e=>{state.showReadout=e.target.checked;updateReadout();};
    panel.appendChild(tog);
  }else tog.querySelector('#showReadoutCb').checked=state.showReadout;
  const s=mk('subSec'), sl=mk('sliderSec'), ex=mk('explainSec');
  panel.appendChild(s); panel.appendChild(sl); panel.appendChild(ex);
  renderSubSec(s); renderSliders(sl); renderExplain(ex);
  updateReadout(); updateModeTag();
}
/* ⚠️ 图例（.cv-legend）absolute + bottom:14，而 .canvas-card 里还有一条数据条（.coord-strip）
   也贴在底部 ⇒ 图例默认会压在数据条上。修法：bottom = 数据条高度 + 14。 */
function placeLegend(){
  const st=document.getElementById('coordStrip'), lg=document.getElementById('legend');
  if(!st||!lg) return;
  lg.style.bottom=(st.offsetHeight+14)+'px';
}

/* ══════════════════════════ 画布下方实时数据条 ══════════════════════════ */
function updateReadout(){
  const strip=document.getElementById('coordStrip'); if(!strip) return;
  if(!state.showReadout){ strip.innerHTML=''; placeLegend(); return; }
  const lgT=document.getElementById('lgTitle'), lgN=document.getElementById('lgNote');
  const p=waveParams();
  let html='';
  html += kchip('f =', FREQS[state.freqIdx]+' MHz','warn');
  html += kchip('α =', p.alpha.toFixed(2)+' Np/m','warn');
  html += kchip('β =', p.k.toFixed(3)+' rad/m');
  html += kchip('δ =', fmtDelta(),'acc');
  html += kchip('λ =', p.lam.toFixed(2)+' m');
  html += kchip('|η| =', p.eta.toFixed(1)+' Ω');
  html += kchip('φ_η =', (p.phiEta*57.2958).toFixed(1)+'°','acc');
  html += kchip('S_avg（末端） =', (sAvg(X0+WAVE_L)*1000).toFixed(3)+' mW/m²');
  lgT.textContent=p.alpha>1e-9?'损耗媒质：振幅沿程按 e^(−αx) 衰减':'α=0：退化为理想介质（不衰减）';
  lgN.innerHTML=richHTML(p.alpha>1e-9
    ? '振幅 e^(−αx) 衰减 · @{H} 滞后 @{E} φ_η · 穿透深度 δ=1/α · 能量被介质吸收'
    : '@{E}（红·y）⊥ @{H}（蓝·z）⊥ 传播（绿·x）· 同相 · @{S}=@{E}×@{H}');
  strip.innerHTML=html;
  placeLegend();
}
function updateModeTag(){
  const t=document.getElementById('modeTag'); if(!t) return;
  const sb=document.getElementById('moduleSub');
  t.innerHTML=richHTML('均匀平面波 · f = <b>'+FREQS[state.freqIdx]+' MHz</b> · ε_r = '+state.epsr+
    ' · α = <b>'+waveParams().alpha.toFixed(2)+' Np/m</b> · δ = <b>'+fmtDelta()+'</b>');
  if(sb) sb.innerHTML=richHTML('α 控制衰减 · 复数 η̃');
}

/* ══════════════════════════════ 主循环 ══════════════════════════════ */
let needsRender=true;
function draw(){
  setupCamera(); ctx.clearRect(0,0,W,H);
  buildScene();
  prims.sort((a,b)=>a.z-b.z);
  for(const p of prims) p.draw(ctx);
  drawOverlays();
  const tg=document.getElementById('panTag');
  if(tg) tg.classList.toggle('show',Math.abs(cam.px)>2||Math.abs(cam.py)>2);
  needsRender=false;
}
/* ⚠️ tick 里的 draw 必须包 try/catch：任何一帧抛异常 ⇒ 渲染循环永久停摆。 */
let _lastT=0;
function tick(ts){
  try{
    const dt=_lastT?Math.min(0.05,(ts-_lastT)/1000):0.016; _lastT=ts||0;
    if(state.playing){
      state.t+=dt;
      if(state.t>=T_D) state.t-=T_D;
      needsRender=true;                       /* 波在动 ⇒ 每帧都要重画 */
    }
    if(state.autoRotate){ cam.az+=0.0045; needsRender=true; }
    if(needsRender) draw();
  }catch(err){ needsRender=false; console.error('draw/tick error:',err); }
  requestAnimationFrame(tick);
}
function updateAll(){ needsRender=true; syncSliders(); updateReadout(); updateModeTag(); }
function playPause(){ state.playing=!state.playing; }

/* ══════════════════════════════ 交互 ══════════════════════════════ */
let drag=null;
function localPos(ev){const r=canvas.getBoundingClientRect();return{x:ev.clientX-r.left,y:ev.clientY-r.top};}
canvas=document.getElementById('cv');
ctx=canvas.getContext('2d');
canvas.addEventListener('pointerdown',ev=>{
  try{ canvas.setPointerCapture(ev.pointerId); }catch(e){}
  const m=localPos(ev);
  drag={x:m.x,y:m.y,btn:ev.button,mode:(ev.button===2||ev.ctrlKey)?'pan':'rot'};
  ev.preventDefault();
});
canvas.addEventListener('pointermove',ev=>{
  const m=localPos(ev);
  if(!drag) return;
  const dx=m.x-drag.x, dy=m.y-drag.y; drag.x=m.x; drag.y=m.y;
  if(drag.mode==='pan'){ cam.px+=dx; cam.py+=dy; needsRender=true; }
  else { cam.az-=dx*0.0075; cam.el=Math.max(-1.45,Math.min(1.45,cam.el+dy*0.0062)); needsRender=true; }
});
canvas.addEventListener('pointerup',()=>{ drag=null; });
canvas.addEventListener('pointercancel',()=>{ drag=null; });
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=Math.max(.45,Math.min(3.2,cam.zoom*(e.deltaY<0?1.09:1/1.09)));needsRender=true;},{passive:false});
function resetView(){ cam.az=CAM0.az; cam.el=CAM0.el; cam.zoom=1.05; cam.px=0; cam.py=0; needsRender=true; }
document.getElementById('btnViewReset').onclick=resetView;
document.getElementById('btnRotate').onclick=e=>{state.autoRotate=!state.autoRotate;e.target.classList.toggle('on',state.autoRotate);};
document.getElementById('btnPanReset').onclick=()=>{cam.px=0;cam.py=0;needsRender=true;};
function bindFold(bid,cls){document.getElementById(bid).onclick=()=>{document.body.classList.toggle(cls);setTimeout(resize,60);setTimeout(resize,260);};}
bindFold('foldNav','nav-off'); bindFold('foldPanel','panel-off');
document.getElementById('tglNav').onclick=()=>{document.body.classList.toggle('nav-off');setTimeout(resize,260);};
document.getElementById('tglPanel').onclick=()=>{document.body.classList.toggle('panel-off');setTimeout(resize,260);};
window.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
  if(e.key==='['){document.body.classList.toggle('nav-off');setTimeout(resize,260);}
  if(e.key===']'){document.body.classList.toggle('panel-off');setTimeout(resize,260);}});

/* ══════════ 右侧面板：拖动抓取条自由调整宽度 ══════════ */
const PANEL_W0=398, PANEL_WMIN=260;
const panelEl=document.getElementById('panel'), panelRz=document.getElementById('panelResizer');
function panelMaxW(){
  const navW=document.body.classList.contains('nav-off')?0:236;
  return Math.max(PANEL_WMIN+60, Math.min(760, window.innerWidth-navW-330));
}
function setPanelW(px,save){
  const w=Math.max(PANEL_WMIN, Math.min(panelMaxW(), Math.round(px)));
  document.documentElement.style.setProperty('--panel-w', w+'px');
  if(save){ try{ localStorage.setItem('em62-panel-w', String(w)); }catch(e){} }
  return w;
}
(()=>{ let v=0; try{ v=parseInt(localStorage.getItem('em62-panel-w')||'0',10)||0; }catch(e){}
      if(v>=PANEL_WMIN) setPanelW(v,false); })();
let _rz=null;
function rzEnd(){
  if(_rz) setPanelW(panelEl.getBoundingClientRect().width,true);
  _rz=null; document.body.classList.remove('resizing'); panelRz.classList.remove('dragging');
}
panelRz.addEventListener('pointerdown',ev=>{
  if(document.body.classList.contains('panel-off')) return;
  try{ panelRz.setPointerCapture(ev.pointerId); }catch(e){}
  _rz={x:ev.clientX, w:panelEl.getBoundingClientRect().width};
  document.body.classList.add('resizing'); panelRz.classList.add('dragging');
  ev.preventDefault();
});
panelRz.addEventListener('pointermove',ev=>{ if(!_rz) return; setPanelW(_rz.w-(ev.clientX-_rz.x), false); });
panelRz.addEventListener('pointerup',rzEnd);
panelRz.addEventListener('pointercancel',rzEnd);
panelRz.addEventListener('dblclick',()=>setPanelW(PANEL_W0,true));
window.addEventListener('resize',()=>{ const cur=panelEl.getBoundingClientRect().width;
  if(cur>panelMaxW()) setPanelW(cur,true); });

/* ══════════════════════════════ 相机与启动 ══════════════════════════════ */
const CAM0={az:-0.95, el:0.42};

function resize(){
  const r=canvas.getBoundingClientRect();
  const nw=Math.max(60,Math.round(r.width)),nh=Math.max(60,Math.round(r.height));
  DPR=Math.min(2,window.devicePixelRatio||1);
  if(nw===W&&nh===H&&canvas.width===Math.round(nw*DPR))return;
  W=nw;H=nh;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);
  ctx.setTransform(DPR,0,0,DPR,0,0); needsRender=true;
  placeLegend();
}
new ResizeObserver(()=>resize()).observe(canvas);

const nav=document.getElementById('nav');
NAV.forEach(g=>{nav.appendChild(h('<div class="nav-ch">'+g.ch+'</div>'));
  g.items.forEach(it=>{const cls='nav-item'+(it.active?' active':'')+(it.ready?'':' soon');
    nav.appendChild(h('<a class="'+cls+'" '+(it.href?'href="'+it.href+'"':'')+'><span class="dot"></span>'+it.t+'</a>'));});});

cam.az=CAM0.az; cam.el=CAM0.el; cam.zoom=1.05;
resize();
renderPanel();
updateAll();
tick(0);
