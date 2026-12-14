/* ============================================================================
   6.1 理想介质中的均匀平面波 —— 页面专属（二）：四步推导讲解卡 / 面板装配 / 数据条 / 主循环 / 交互
   ⚠️ 所有进 DOM 的串都必须过 richHTML()（只认 @{...} 与 _x，**不认 Markdown 星号**）。
   ★ 四张讲解卡对应参考图的四步推导链：麦克斯韦方程组 → 波动方程 → 平面波解 → 波阻抗。
   ============================================================================ */
const CARDS=[
  {k:'1',tab:'① 麦克斯韦方程组',cls:'c1',body:
    '理想介质：电导率 σ = 0，<b>没有传导电流</b>，只有位移电流。时谐场（e^(jωt) 约定）下：'+
    '<div class="frm">∇×@{H} = jωε@{E}　　∇×@{E} = −jωμ@{H}<br>∇·@{H} = 0　　　　∇·@{E} = 0</div>'+
    '<ul><li>两个旋度方程互相"咬合"：@{E} 变出 @{H}、@{H} 变出 @{E}，波动由此产生</li>'+
    '<li>两个散度方程排除"源头"：波一旦离开波源，空间里既没有电荷也没有磁荷托着它</li></ul>'+
    '<div class="ex-note">⟶ 与导电媒质对比：导电媒质里 ∇×@{H} = σ@{E}+jωε@{E} = jωε̃@{E}，'+
    '等效介电常数 ε̃ 变成<b>复数</b>（见 6.2）—— 后面每一步都跟着变。</div>'},
  {k:'2',tab:'② 波动方程',cls:'c2',body:
    '对 ∇×@{E} = −jωμ@{H} 两边再取旋度，代入另一个旋度方程和 ∇·@{E}=0，就得到<b>齐次亥姆霍兹方程</b>：'+
    '<div class="frm">∇²@{E} + k²@{E} = 0，　k = ω√(με)（<b>实数</b>）</div>'+
    '<ul><li>k 是<b>相位常数</b>（波数）：单位长度上相位落后多少弧度</li>'+
    '<li>k 是实数 ⇒ 解出来的波<b>只移相、不衰减</b>（这是理想介质的标志）</li>'+
    '<li>同样的方程对 @{H} 也成立：∇²@{H} + k²@{H} = 0</li></ul>'+
    '<div class="ex-note">数据条上的 k 读数 = ω√(με) = (2πf/c)·√ε_r —— 拖 ε_r 或换频率看它变。</div>'},
  {k:'3',tab:'③ 平面波的解',cls:'c3',body:
    '设波沿 +z 传播、@{E} 只有 E_x 分量，方程退化为 d²E_x/dz² + k²E_x = 0，通解 e^(±jkz)。取 +z 方向行波：'+
    '<div class="frm">@{E} = @{E}_0·e^(−jkz)　　@{H} = (1/η)·@{e}_z×@{E}</div>'+
    '<ul><li>写成时域：E_x(z,t) = E_xm·cos(ωt − kz + φ_x) —— 画布上红蓝两条就是它</li>'+
    '<li>等相位面（波阵面）是 z = 常数的<b>平面</b>，且场在平面上处处相同 ⇒ "均匀平面波"</li>'+
    '<li>@{E}、@{H}、传播方向三者<b>两两垂直</b>（横波，TEM 波）</li></ul>'+
    '<div class="ex-note">🔑 本页画的是 E 沿 y、H 沿 z、传播沿 x —— 只是换了一组轴，关系完全一样。</div>'+
    '<div class="ex-note">🔑 <b>振荡 ≠ 跑动</b>：红蓝箭头只在各自的 y / z 方向<b>原地振荡</b>（拖 t 滑块慢慢看），'+
    '向前跑的是紫色<b>相位点</b>（相位以 v = ω/k 匀速前进）和橙色 @{S}（能量跟着相位走）—— '+
    '传播的是相位与能量，不是电场箭头沿 x 跑过去。</div>'},
  {k:'4',tab:'④ 波阻抗 η（实数）',cls:'c4',body:
    '把解代回 ∇×@{E} = −jωμ@{H}，得到 @{E} 与 @{H} 的量值关系：'+
    '<div class="frm">η = √(μ/ε)（<b>实数</b>）　⇒　−E_y/H_x = E_x/H_y = η</div>'+
    '<ul><li>η 的量纲是欧姆：自由空间 η₀ ≈ 376.73 Ω（≈ 377 Ω），介质里 η = η₀/√ε_r</li>'+
    '<li><b>η 是实数 ⇒ @{E} 与 @{H} 同相</b>：同时到峰、同时过零（画布上红蓝波形峰峰对齐）</li>'+
    '<li>ε_r 越大 ⇒ η 越小 ⇒ 同样的 E，H 越强（蓝箭头更长）</li></ul>'+
    '<div class="ex-note">⟶ 6.2 里 ε̃ 变复数，η̃ 跟着变复数，@{H} 开始滞后 @{E} —— 同相关系被打破。</div>'},
];
function renderExplain(sec){
  sec.innerHTML='';
  sec.appendChild(h('<div class="sec-title">讲解 · 四步推导链</div>'));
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
  html += kchip('k =', p.k.toFixed(3)+' rad/m');
  html += kchip('v =', fmtV());
  html += kchip('λ =', p.lam.toFixed(2)+' m','acc');
  html += kchip('η =', p.eta.toFixed(1)+' Ω（实数）');
  html += kchip('S_avg =', (sAvg(X0)*1000).toFixed(3)+' mW/m²');
  lgT.textContent='理想介质：η 是实数，E 与 H 同相';
  lgN.innerHTML=richHTML('@{E}（红·y）⊥ @{H}（蓝·z）⊥ 传播（绿·x）· 同相 · 不衰减 · @{S}=@{E}×@{H}');
  strip.innerHTML=html;
  placeLegend();
}
function updateModeTag(){
  const t=document.getElementById('modeTag'); if(!t) return;
  const sb=document.getElementById('moduleSub');
  t.innerHTML=richHTML('均匀平面波 · f = <b>'+FREQS[state.freqIdx]+' MHz</b> · ε_r = '+state.epsr+
    ' · 理想介质 · λ = <b>'+waveParams().lam.toFixed(2)+' m</b>');
  if(sb) sb.innerHTML=richHTML('四步推导 · 均匀平面波');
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
  if(save){ try{ localStorage.setItem('em61-panel-w', String(w)); }catch(e){} }
  return w;
}
(()=>{ let v=0; try{ v=parseInt(localStorage.getItem('em61-panel-w')||'0',10)||0; }catch(e){}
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
