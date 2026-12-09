/* ============================================================================
   5.1 变化的磁场激发电场 —— 页面专属（二）：讲解卡 / 面板装配 / 数据条 / 主循环 / 交互
   ============================================================================ */
const CARDS=[
  {k:'1',tab:'1. 磁通一变，就有电动势',cls:'c1',body:
    '电磁炉线圈通高频交流 ⇒ 锅底处的磁通 Φ 跟着正弦变化 ⇒ 锅底这块金属里出现感应电动势（法拉第电磁感应定律）：'+
    '<div class="frm">ℰ = −dΦ/dt　　Φ = ∫ @{B}·d@{S}</div>'+
    '<ul><li>这里是"感生"情形：<b>锅不动、磁场自己在变</b>（PPT 5.1 第 5 页的分类①）</li>'+
    '<li>ℰ 正比于 <b>dB/dt 而不是 B</b> —— B 最大的那一刻 ℰ 恰好为 0（看底部波形条：两条曲线的峰错开 1/4 周期）</li>'+
    '<li>负号 = <b>楞次定律</b>：涡流的效果总是阻碍磁通的变化，所以 Φ 增大与减小时涡流方向相反</li></ul>'+
    '<div class="ex-note">⟶ 把 f 从 5 kHz 拖到 40 kHz：B 没变，但 dB/dt 大了 8 倍 ⇒ ℰ、涡流、发热功率同步变大。</div>'},
  {k:'2',tab:'2. 涡流：电场自己在金属里绕圈',cls:'c2',body:
    '电动势的背后是一种真实存在的电场——<b>感应电场 @{E}_i</b>：'+
    '<div class="frm">∮ @{E}_i·d@{l} = −dΦ/dt ≠ 0　　∇×@{E}_i = −∂@{B}/∂t</div>'+
    '<ul><li>它的场线是<b>闭合涡旋</b>（红环），没有起点终点 —— 和静电场的"从 + 到 −"完全不同</li>'+
    '<li><b>关键</b>：锅底里没有导线、没有回路，电子照样被这个电场推着绕圈 ⇒ 这就是<b>涡流</b></li>'+
    '<li>对照 3.2：驻立电荷的库仑场 ∮@{E}·d@{l} = 0 —— <b>保守与非保守的分水岭就在这一页</b></li>'+
    '<li>把"涡流环"层关掉：红环（电场）还在，说明场不依附于电流</li></ul>'+
    '<div class="ex-note">⭐ PPT 第 6 页："感应电场是非保守场"—— 方框里的关键词就是这里画出来的东西。</div>'},
  {k:'3',tab:'3. 为什么必须铁锅、为什么要高频',cls:'c3',body:
    '涡流在金属里烧出的焦耳热：'+
    '<div class="frm">p = σE² ∝ σ·(dB/dt)² ∝ σ·f²·B₀²</div>'+
    '<ul><li><b>频率</b>：功率 ∝ f² ⇒ 市电 50 Hz 几乎不发热，电磁炉必须做到 20–40 kHz（面板读数里 P 随 f 平方涨）</li>'+
    '<li><b>材料</b>：铝的电导率其实比铁高 20 倍，但 μ_r=1 ⇒ 磁通绕开锅底、涡流反磁场又强 ⇒ 净效果只有铁的 <b>1/3</b>；玻璃不导电 ⇒ 完全不热</li>'+
    '<li>面板用<b>等效耦合系数 κ</b> 把这两件事打包（铁 1.00 / 铝 0.35 / 玻璃 0）—— 严格算要解涡流反磁场，超出本页范围</li></ul>'+
    '<div class="ex-note">🔑 反例实验：把材料切到"玻璃锅"，红环照转、温度却不涨 —— 说明<b>发热是涡流的焦耳热，不是磁场本身在发热</b>。</div>'},
];
function renderExplain(sec){
  sec.innerHTML='';
  sec.appendChild(h('<div class="sec-title">讲解</div>'));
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
function placeLegend(){
  const st=document.getElementById('coordStrip'), lg=document.getElementById('legend');
  if(!st||!lg) return;
  /* 波形条占住画布底部 ⇒ 图例让位（波形条自带图例） */
  if(state.show.wave){ lg.style.display='none'; return; }
  lg.style.display='';
  lg.style.bottom=(st.offsetHeight+14)+'px';
}

/* ══════════════════════════ 画布下方实时数据条 ══════════════════════════ */
function updateReadout(){
  const strip=document.getElementById('coordStrip'); if(!strip) return;
  if(!state.showReadout){ strip.innerHTML=''; placeLegend(); return; }
  let html='';
  html += kchip('B(t) =', (Bt(state.t)*1000).toFixed(1)+' mT','warn');
  html += kchip('dB/dt =', dBdt(state.t).toFixed(0)+' T/s');
  html += kchip('ℰ =', fmtEmf(),'acc');
  html += kchip('P =', potPower().toFixed(0)+' W');
  html += kchip('锅底 =', state.temp.toFixed(0)+' °C');
  html += kchip('慢放 =', '×'+Math.round(slowX()).toLocaleString());
  strip.innerHTML=html;
  placeLegend();
}
function updateModeTag(){
  const t=document.getElementById('modeTag'); if(!t) return;
  const sb=document.getElementById('moduleSub');
  t.innerHTML=richHTML('电磁炉涡流 · P = <b>'+potPower().toFixed(0)+' W</b> · B₀='+(state.B0*1000).toFixed(1)+' mT · f='+(state.fHz/1000).toFixed(1)+' kHz');
  if(sb) sb.innerHTML=richHTML('感生电动势 · 涡流 · 楞次定律');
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
let _lastT=0;
function tick(ts){
  try{
    const dt=_lastT?Math.min(0.05,(ts-_lastT)/1000):0.016; _lastT=ts||0;
    if(state.playing){
      state.t+=dt;
      const P=periodT();            /* 视觉周期随时可切档 ⇒ 每帧现取，别缓存 */
      if(state.t>=P) state.t-=P;
      state.flow+=emfAt(rEff(),state.t)*K_FLOW*dt;   /* 涡流跑动 ∝ ℰ（负号=换向） */
      if(state.flow>1e6) state.flow%=(2*Math.PI);
      stepTemp(dt);                                   /* 演示时间升温（1 s ≈ 真实 40 µs，明示慢放） */
      needsRender=true;
    }
    if(state.autoRotate){ cam.az+=0.0045; needsRender=true; }
    if(needsRender) draw();
  }catch(err){ needsRender=false; console.error('draw/tick error:',err); }
  requestAnimationFrame(tick);
}
function updateAll(){ needsRender=true; syncSliders(); updateReadout(); updateModeTag(); placeLegend(); }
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
document.getElementById('btnViewReset').onclick=()=>{ cam.az=CAM0.az; cam.el=CAM0.el; cam.zoom=1.1; cam.px=0; cam.py=0; needsRender=true; };
document.getElementById('btnRotate').onclick=e=>{state.autoRotate=!state.autoRotate;e.target.classList.toggle('on',state.autoRotate);};
document.getElementById('btnPanReset').onclick=()=>{cam.px=0;cam.py=0;needsRender=true;};
function bindFold(bid,cls){document.getElementById(bid).onclick=()=>{document.body.classList.toggle(cls);setTimeout(resize,60);setTimeout(resize,260);};}
bindFold('foldNav','nav-off'); bindFold('foldPanel','panel-off');
document.getElementById('tglNav').onclick=()=>{document.body.classList.toggle('nav-off');setTimeout(resize,260);};
document.getElementById('tglPanel').onclick=()=>{document.body.classList.toggle('panel-off');setTimeout(resize,260);};
window.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
  if(e.key==='['){document.body.classList.toggle('nav-off');setTimeout(resize,260);}
  if(e.key===']'){document.body.classList.toggle('panel-off');setTimeout(resize,260);}});

/* ══════════ 面板拖宽 ══════════ */
const PANEL_W0=398, PANEL_WMIN=260;
const panelEl=document.getElementById('panel'), panelRz=document.getElementById('panelResizer');
function panelMaxW(){
  const navW=document.body.classList.contains('nav-off')?0:236;
  return Math.max(PANEL_WMIN+60, Math.min(760, window.innerWidth-navW-330));
}
function setPanelW(px,save){
  const w=Math.max(PANEL_WMIN, Math.min(panelMaxW(), Math.round(px)));
  document.documentElement.style.setProperty('--panel-w', w+'px');
  if(save){ try{ localStorage.setItem('em51-panel-w', String(w)); }catch(e){} }
  return w;
}
(()=>{ let v=0; try{ v=parseInt(localStorage.getItem('em51-panel-w')||'0',10)||0; }catch(e){}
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
/* el 不能太接近 1.45（俯视）——垂直盘面的 B 箭头会缩成点；0.86 兼顾"看清圆盘"与"看清箭头" */
const CAM0={az:-1.02, el:0.86};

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

cam.az=CAM0.az; cam.el=CAM0.el; cam.zoom=1.1;
resize();
renderPanel();
updateAll();
tick(0);
