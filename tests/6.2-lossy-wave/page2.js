/* ============================================================================
   6.2 损耗媒质中的均匀平面波 —— 页面专属（二）：讲解卡 / 面板装配 / 数据条 / 主循环 / 交互
   ⚠️ 所有进 DOM 的串都必须过 richHTML()（只认 @{...} 与 _x，**不认 Markdown 星号**）。
   ★ 三张讲解卡对应参考图：损耗从哪里来 → α 控制衰减 → 不再同相（复数 η̃）。
   ============================================================================ */
const CARDS=[
  {k:'1',tab:'1. 良导体与趋肤效应',cls:'c1',body:
    '良导体里传导电流远大于位移电流（<b>σ ≫ ωε</b>），波数近似为：'+
    '<div class="frm">k̃ ≈ (1−j)·√(πfμσ)　⇒　<b>α = β = √(πfμσ)</b></div>'+
    '<ul><li>波一进导体就按 <b>e^(−αz)</b> 急剧衰减 —— 深红虚线包络实时收拢</li>'+
    '<li>传导电流把电磁能量就地变成焦耳热，这就是"损耗"的来源</li>'+
    '<li>信息卡里的 <b>tanδ = σ/(ωε₀)</b> 是良导体判据：≫1 才算成立（本页默认参数 ≫1）</li></ul>'+
    '<div class="ex-note">⟶ 对照 6.1：理想介质 σ=0、k 是实数，只移相不衰减；'+
    '良导体是另一个极端 —— α 和 β 一样大，衰减与相位"捆绑"。</div>'},
  {k:'2',tab:'2. 趋肤深度 δ',cls:'c3',body:
    '振幅降到 1/e ≈ 36.8% 的传播距离叫<b>趋肤深度</b>：'+
    '<div class="frm">δ = 1/α = √(2/(ωμσ))</div>'+
    '<ul><li><b>f ↑、μ_r ↑、σ ↑ ⇒ δ ↓</b>：频率越高、磁导率越大、导电越好，波越"进不去"</li>'+
    '<li>例：铜在 1 MHz 下 δ ≈ 66 µm —— 高频电流只走导体表面一薄层（趋肤效应）</li>'+
    '<li>画布上琥珀色尺寸线就是 δ：拖 α 或物性控件，它实时伸缩</li></ul>'+
    '<div class="ex-note">🔑 这正是屏蔽罩、同轴电缆要用良导体的原因：'+
    '电磁波在良导体里走不了多远就被"吃掉"了。</div>'},
  {k:'3',tab:'3. α 总控 × 物性联动',cls:'c4',body:
    '本页四个控件是<b>双向联动</b>的，对应同一个物理关系 α = √(πfμσ)：'+
    '<div class="frm">拖 f / μ_r / σ　⇒　α 滑块跟着动（正解）<br>拖 α 滑块　⇒　反解出 σ（f、μ_r 不动）</div>'+
    '<ul><li>想知道"材料变了衰减怎么变" ⇒ 拖 μ_r / σ</li>'+
    '<li>想知道"多强的损耗对应什么材料" ⇒ 拖 α，看 σ 被反解到多少</li>'+
    '<li>良导体里 <b>@{H} 恒滞后 @{E} 45°</b>（η̃ = (1+j)·√(πfμ/σ)）—— 蓝波峰比红波峰错后 1/8 周期</li>'+
    '<li>能量按 e^(−2αx) 衰减：S_avg（末端/源面）= e^(−2α·9m)</li></ul>'+
    '<div class="ex-note">⟶ 试试：先把 σ 拖大看 δ 变短，再直接拖 α 回到 0.1 —— 注意 σ 滑块自己动回去了。</div>'},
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
  html += kchip('f =', FREQ_LAB[state.freqIdx],'warn');
  html += kchip('α =', p.alpha.toFixed(3)+' Np/m','warn');
  html += kchip('δ =', fmtDelta(),'acc');
  html += kchip('β =', p.k.toFixed(3)+' rad/m');
  html += kchip('λ =', isFinite(p.lam)?p.lam.toFixed(2)+' m':'∞');
  html += kchip('|η| =', fmtEta());
  html += kchip('φ_η =', '45°');
  html += kchip('S_avg（末端） =', (sAvg(X0+WAVE_L)*1000).toFixed(3)+' mW/m²');
  lgT.textContent='良导体：α=β=√(πfμσ)，振幅按 e^(−αx) 衰减';
  lgN.innerHTML=richHTML('δ=1/α 趋肤深度 · @{H} 滞后 45° · f↑/μ_r↑/σ↑ ⇒ δ↓ · 能量被导体吸收');
  strip.innerHTML=html;
  placeLegend();
}
function updateModeTag(){
  const t=document.getElementById('modeTag'); if(!t) return;
  const sb=document.getElementById('moduleSub');
  const p=waveParams();
  t.innerHTML=richHTML('f = <b>'+FREQ_LAB[state.freqIdx]+'</b> · μ_r = '+fmtMur(p.mur)+
    ' · σ = '+fmtSig(p.sigma)+' · α = <b>'+p.alpha.toFixed(3)+' Np/m</b> · δ = <b>'+fmtDelta()+'</b>');
  if(sb) sb.innerHTML=richHTML('良导体 · 趋肤效应 · α 双向联动');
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
