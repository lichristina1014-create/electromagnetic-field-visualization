/* ============================================================================
   6.1 理想介质中的均匀平面波 —— 页面专属（一）：图元助手 / 场景装配 / 信息卡 / 面板上半
   ⚠️ 所有进画布的串都必须走 parseRich()（@{...} 矢量 / _x 下标），
      所有进 DOM 的串都必须走 richHTML()；本引擎**不认 Markdown 星号**，加粗只能用 <b>。
   ★ 2026-12-14 改版：场景零件全部在"物理三轴" (u=传播, v=E, w=H) 里写，
      经 mapP 置换到世界坐标 —— 方向自选只改 dirInfo()，零件代码零改动。
   ============================================================================ */

/* ---------- 画布小卡助手（与 2.1~2.5 / 3.x / 4.x / 5.8 同源） ---------- */
function txt(x,y,str,o={}){
  ctx.save();
  const lo=richLayout(ctx,parseRich(str),o.size||12,!!o.bold);
  richDraw(ctx,lo,x,y,o.align||'left',o.color||C.ink);
  ctx.restore();
}
function rrPath(x,y,w,h,r){
  ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w,y+h-r);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x+r,y+h);
  ctx.lineTo(x,y+h-r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
}
function crd(x,y,w,h){
  ctx.save(); ctx.shadowColor='rgba(30,60,80,.10)'; ctx.shadowBlur=8; ctx.shadowOffsetY=2;
  rrPath(x,y,w,h,10); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.fill(); ctx.restore();
  ctx.save(); rrPath(x,y,w,h,10); ctx.strokeStyle='#DCE6EB'; ctx.lineWidth=1; ctx.stroke(); ctx.restore();
}
const ZL = 1e4+40;                 /* 标注深度档：压在场景之上 */
const E_HEX   = '#D04A3A';         /* 电场 E（红） */
const H_HEX   = '#0F9ED5';         /* 磁场 H（蓝） */
const P_HEX   = '#3E9B4F';         /* 传播方向（绿） */
const S_HEX   = '#E97132';         /* 坡印廷矢量 S（橙） */
const PH_HEX  = '#9B59B6';         /* 相位点（紫） */
const AXI_HEX = '#8AA3AF';         /* 参考轴线（浅灰青） */

/* ══════════════════════════ 右上角信息卡 ══════════════════════════ */
function infoCard(title,rows,h){
  const x0=CARD_X(), y0=CARD_Y, w=CARD_W;
  crd(x0,y0,w,h);
  txt(x0+12,y0+15,title,{size:11.5,bold:true,color:'#1F3D4C'});
  rows.forEach((r,i)=>{
    const y=y0+38+i*19;
    /* ⚠️ 章节行要同时认两种写法：['§','文本'] 与 ['§ 文本'] */
    const markerOnly=(r[0]==='§');
    if(markerOnly || (r.length===1 && String(r[0]||'')[0]==='§')){
      const lab=markerOnly ? String(r[1]==null?'':r[1]) : String(r[0]).slice(1);
      txt(x0+11,y,lab.trim(),{size:11,bold:true,color:r[2]||'#1F3D4C'}); return;
    }
    let lab=String(r[0]==null?'':r[0]);
    if(lab[0]==='§') lab=lab.slice(1).trim();
    txt(x0+13,y,lab,{size:11,color:'#5F7482'});
    txt(x0+w-13,y,r[1]==null?'':String(r[1]),{size:11,bold:true,color:r[2]||'#0E4A66',align:'right'});
  });
}

/* ══════════════════════════ 场景零件（全部 (u,v,w) 物理三轴坐标） ══════════════════════════ */
/* 方向三脚架（左下角）：绿 = 传播、红 = @{E}、蓝 = @{H} —— 随方向自选实时换轴 */
function drawTriad(){
  if(!state.show.triad) return;
  const d=dirInfo();
  const o=mapP(X0-0.02,-0.30,-0.26);
  arrow(o, vadd(o,mapP(EXT_AX,0,0)), {color:P_HEX,w:2.2,headScale:1.1,z:ZL-2});
  arrow(o, vadd(o,mapP(0,EXT_AX,0)), {color:E_HEX,w:2.2,headScale:1.1,z:ZL-2});
  arrow(o, vadd(o,mapP(0,0,EXT_AX)), {color:H_HEX,w:2.2,headScale:1.1,z:ZL-2});
  /* ⚠️ 三脚架标签必须按臂的**屏幕投影方向**自适应：固定 dx=+8 在 prop=y 时
     H 臂（世界 x）投影朝屏幕左，文字却向右排 ⇒ 回盖传播臂与标签（vis61 实测 99%）。
     按臂端投影的 ux 符号选 align：臂朝右则文字向右排、臂朝左则 align right。 */
  function triLab(armVec, name, color, dy){
    const S0=pr(o), S1=pr(vadd(o,armVec));
    const side=(S1.x-S0.x)>=0?1:-1;
    text(vadd(o,armVec), name, {color,size:11,bold:true,dx:side*8,dy:dy,
                                align:side>0?'left':'right',z:ZL});
  }
  /* ⚠️ 传播臂**不挂标签**：它与波列下方的"传播方向"标签在斜视角下必撞
     （vis61 实测 prop=x·az=0.6 撞 30~44%），且绿臂颜色已自明 ⇒ 只标 E/H 两臂
     （E/H 的 ± 号是右手定则结果，教学信息必须留）。 */
  triLab(mapP(0,EXT_AX,0), d.eName+' @{E}', E_HEX, 0);
  triLab(mapP(0,0,EXT_AX), d.hName+' @{H}', H_HEX, -4);
}
/* 波源面（u = X0 的半透明薄片） */
function drawSourcePlane(){
  const g=0.21;
  poly([mapP(X0,-g,-g),mapP(X0,g,-g),mapP(X0,g,g),mapP(X0,-g,g)],
       {fill:'#BFD6DE',stroke:'#5B7C8A',w:1.0,fillAlpha:0.28,strokeAlpha:0.85,z:ZL-6});
  /* ⚠️ 标签放波源面**顶边上方**（w 向）：放底部会撞三脚架的 @{E} 标签（5.8 实测 80%）。
     prop=z（纵深）时 align right/dx−12 会在 az=1.2 机位撞相位点标签（vis61 实测 48%）
     ⇒ 换 align left/dx+8。 */
  const sp = state.propAxis===2 ? {dx:8,align:'left'} : {dx:-12,align:'right'};
  text(mapP(X0,0,g), '波源面', {color:'#40606E',size:11,bold:true,dx:sp.dx,dy:-10,align:sp.align,z:ZL});
}
/* 参考轴线（波列所在的传播轴，浅灰细线） */
function drawAxisLine(){
  curve([mapP(X0,0,0),mapP(X0+WAVE_L,0,0)],{color:AXI_HEX,w:1.0,alpha:0.8});
}
/* E 箭头列（红，沿 v 方向；长度 ∝ 当地 E，下限以下不画 —— 学 2.1 的 LE 口径） */
const N_ST=36;
function drawEArrows(){
  if(!state.show.eArr) return;
  const d=dirInfo();
  for(let i=0;i<=N_ST;i++){
    const u=X0+WAVE_L*i/N_ST, E=waveE(u,state.t), len=E*LE_K;
    if(Math.abs(len)<LE_MIN) continue;             /* 节点处不画（节点本身就可见） */
    arrow(mapP(u,0,0), mapP(u,clampLen(Math.abs(len),0,LE_MAX)*Math.sign(E),0),
          {color:E_HEX,w:1.8,headScale:0.9,alpha:0.92});
  }
  /* ⚠️ 标签锚点/偏移按传播轴分档（vis61 实测逐轴调定）：
     prop=x/y 沿用 5.8 的第 3 站上偏左；prop=z（纵深）时第 3 站撞波源面标签（57%）、
     第 10 站又在预设机位撞"传播方向"标签（62%）⇒ 挪到第 30 站（u≈+0.37 远端）。 */
  const EST=[3,3,30][state.propAxis];
  const ul=X0+WAVE_L*EST/N_ST;
  /* ⚠️ 标签与 H 标签同站错向：E 向上偏左（align right）、H 向下偏右（5.8 实测 46%） */
  text(mapP(ul,LE_K*1.02,0), '@{E}（沿 '+d.eName+' 振荡）', {color:E_HEX,size:11.5,bold:true,dx:-6,dy:-10,align:'right',z:ZL});
}
/* H 箭头列（蓝，沿 w 方向） */
function drawHArrows(){
  if(!state.show.hArr) return;
  const d=dirInfo();
  for(let i=0;i<=N_ST;i++){
    const u=X0+WAVE_L*i/N_ST, H=waveH(u,state.t), len=H*LH_K;
    if(Math.abs(len)<LH_MIN) continue;
    arrow(mapP(u,0,0), mapP(u,0,clampLen(Math.abs(len),0,LH_MAX)*Math.sign(H)),
          {color:H_HEX,w:1.8,headScale:0.9,alpha:0.92});
  }
  /* ⚠️ H 标签要放到第一波程之外：相位点的波峰恒在 u∈[−0.55,−0.18] 内巡游
     （第一波长 λ_w≈0.37），第 6 站（u≈−0.36）必撞 ⇒ 放到第 14 站（u≈−0.12） */
  /* ⚠️ H 标签站点/dy 按传播轴分档：prop=y 时 dy=+14 撞 @{S} 标签（vis61 实测 35%）
     ⇒ 改放上方；prop=z 时第 14 站撞三脚架传播标签（az=1.2 实测 38%）、
     第 20 站又撞"传播方向"标签（u≈0 中点区，76%）⇒ 挪到第 26 站（u≈+0.245 远端）。 */
  const HST=[14,14,26][state.propAxis];
  const HDY=[14,-12,14][state.propAxis];
  const ul=X0+WAVE_L*HST/N_ST;
  text(mapP(ul,0,LH_K/ETA0*1.05), '@{H}（沿 '+d.hName+' 振荡）', {color:H_HEX,size:11.5,bold:true,dx:8,dy:HDY,z:ZL});
}
/* 波形曲线：E 在 uv 平面（红）、H 在 uw 平面（蓝） —— 与箭头尖端重合；理想介质无衰减 */
function drawWaves(){
  if(!state.show.wave) return;
  const N=200, pe=[], ph=[];
  for(let i=0;i<=N;i++){
    const u=X0+WAVE_L*i/N;
    pe.push(mapP(u, waveE(u,state.t)*LE_K, 0));
    ph.push(mapP(u, 0, waveH(u,state.t)*LH_K));
  }
  curve(pe,{color:E_HEX,w:2.2,alpha:0.95,z:ZL-3});
  curve(ph,{color:H_HEX,w:2.2,alpha:0.95,z:ZL-3});
}
/* 传播方向：绿色粗箭头（固定在波列 v 负侧） */
function drawProp(){
  if(!state.show.prop) return;
  const d=dirInfo();
  const y=-0.27;
  arrow(mapP(X0+0.06,y,0), mapP(X0+WAVE_L-0.06,y,0), {color:P_HEX,w:3.0,headScale:1.3,z:ZL-4});
  text(mapP(X0+WAVE_L/2,y,0), '传播方向 '+d.pName, {color:P_HEX,size:11.5,bold:true,dx:0,dy:16,align:'center',z:ZL});
}
/* 坡印廷矢量 S = E×H（橙，恒沿传播向；长度 ∝ 瞬时能流，隔站画；理想介质处处等幅） */
function drawSVec(){
  if(!state.show.sVec) return;
  for(let i=2;i<=N_ST;i+=4){
    const u=X0+WAVE_L*i/N_ST, S=waveE(u,state.t)*waveH(u,state.t);
    const len=clampLen(Math.abs(S)*LS_K,0,0.14);
    if(len<0.01) continue;
    arrow(mapP(u,0,0), mapP(u+len*Math.sign(S),0,0), {color:S_HEX,w:2.6,headScale:1.05,alpha:0.95,z:ZL-1});
  }
  /* ⚠️ S 标签不能放波列中点上方（az=0.6 时三脚架旋进中区，连撞两处）⇒
     放传播箭头尾端右下（与"传播方向"标签一左一右拉开） */
  text(mapP(X0+WAVE_L,-0.27,0), '@{S}=@{E}×@{H}（能流，橙）',
       {color:'#B85A1E',size:11.5,bold:true,dx:-4,dy:32,align:'right',z:ZL});
}
/* 相位点（紫）：盯住一个波峰 —— "向前跑的是它，不是箭头" */
function drawPhaseMark(){
  if(!state.show.phase) return;
  const kw=kWorld();
  const m=Math.floor(OM_D*state.t/(2*Math.PI));
  const uRel=(OM_D*state.t-2*Math.PI*m)/kw;        /* 视野内第一个波峰 */
  const u=X0+uRel, E=waveE(u,state.t);
  line(mapP(u,0,0), mapP(u,E*LE_K,0), {color:PH_HEX,w:1.2,dash:[4,3],z:ZL-2});
  marker(mapP(u,E*LE_K,0), {r:5.2,color:PH_HEX,ring:'#E4D5F0',z:ZL+2});
  /* ⚠️ 相位点标签放波峰**下方**：E 标签在波列上方，紫点在波峰上，
     再上移必撞（5.8 实测 88%） */
  text(mapP(u,E*LE_K,0), '相位点', {color:PH_HEX,size:11,bold:true,dx:10,dy:14,z:ZL+2});
}

/* ══════════════════════════ 场景装配 ══════════════════════════ */
function buildScene(){
  prims=[];                     /* ★ 第一句必须是 prims=[]（否则每次重绘再叠一层整场景） */
  drawAxisLine();
  drawSourcePlane();
  drawTriad();
  drawEArrows();
  drawHArrows();
  drawWaves();
  drawProp();
  drawSVec();
  drawPhaseMark();
}

/* ══════════ 信息卡内容 ══════════ */
function currentCard(){
  const p=waveParams(), d=dirInfo();
  const rows=[
    ['频率 f', FREQS[state.freqIdx]+' MHz'],
    ['波数 k = ω/c（μ_r=ε_r=1）', p.k.toFixed(3)+' rad/m'],
    ['波速 v = c', '3.00×10⁸ m/s'],
    ['波长 λ = c/f', p.lam.toFixed(2)+' m'],
    ['波阻抗 η = η₀（实数）', p.eta.toFixed(1)+' Ω'],
    ['S_avg（处处相同）', (sAvg(X0)*1000).toFixed(3)+' mW/m²'],
    ['§ 三个方向（你的选择）'],
    ['传播方向', d.pName,'#3E9B4F'],
    ['@{E} 方向（自选）', d.eName,'#D04A3A'],
    ['@{H} 方向（右手定则锁定）', d.hName,'#0F9ED5'],
    ['§ 理想介质中的均匀平面波'],
    ['@{E} ⊥ @{H} ⊥ 传播方向','@{E}×@{H} ∥ '+d.pName,'#2E7D32'],
    ['η 是实数 ⇒ @{E} 与 @{H} 同相','振幅不衰减（α=0）','#2E7D32'],
  ];
  return ['理想介质 · 无耗（α=0）', rows, 38+rows.length*19+8];
}
function drawOverlays(){ const c=currentCard(); infoCard(c[0],c[1],c[2]); }

/* ══════════════════════════ 面板底部的实时结论条 ══════════════════════════ */
function subNote(){
  const d=dirInfo();
  return '你选了传播方向 <b>'+d.pName+'</b>、@{E} 沿 <b>'+d.eName+'</b> —— 蓝箭头 @{H} 被右手定则'+
    '锁定在 <b>'+d.hName+'</b>（@{E}×@{H} 必须指向传播方向）。<b>三者两两垂直</b>；'+
    'η 是实数 ⇒ @{E} 与 @{H} 同相、不衰减。换一组方向再观察 @{H} 怎么跟。';
}

/* ══════════════════════════ 右侧面板（上半） ══════════════════════════ */
const panel=document.getElementById('panel');
function h(html){const d=document.createElement('div');d.innerHTML=html;return d;}
let _toastTimer=0;
function toastMsg(msg){
  const el=document.getElementById('toast'); if(!el) return;
  el.textContent=msg; el.classList.add('show');
  clearTimeout(_toastTimer); _toastTimer=setTimeout(()=>el.classList.remove('show'),1700);
}
function kchip(k,v,cls){return '<span class="coord-chip '+(cls||'')+'">'+richHTML(k)+'<b>'+richHTML(v)+'</b></span>';}
function chipRow(parent,items,isOn,onPick){
  const box=h('<div class="sub-chips"></div>').firstChild;
  items.forEach(it=>{
    const lab=richHTML(String(it.t??it.sub??it.label??''));
    const b=h('<button class="chip '+(it.col||'')+(isOn(it.k)?' on':'')+'" data-k="'+it.k+'">'+lab+'</button>').firstChild;
    b.onclick=()=>onPick(it.k);
    box.appendChild(b);
  });
  parent.appendChild(box);
  return box;
}
const SHOW_ITEMS=[
  {k:'eArr',t:'电场 @{E}（红）'},{k:'hArr',t:'磁场 @{H}（蓝）'},{k:'wave',t:'波形曲线'},
  {k:'sVec',t:'坡印廷矢量 @{S}'},{k:'phase',t:'相位点'},{k:'prop',t:'传播方向'},{k:'triad',t:'方向三脚架'},
];
function mkRange(sec,d){
  const r=h('<div class="slider-row'+(d.wide?' w':'')+'"><label>'+richHTML(d.label)+'</label>'+
    '<input type="range" id="s_'+d.k+'" min="'+d.min+'" max="'+d.max+'" step="'+d.step+'" value="'+d.get()+'">'+
    '<span class="val" id="v_'+d.k+'">'+d.fmt(d.get())+'</span></div>');
  const inp=r.querySelector('input');
  inp.oninput=()=>{
    /* ⚠️ 必须用 d.set() 的**返回值**（生效值）来回写滑块（钳制契约） */
    const eff=d.set(parseFloat(inp.value));
    const v=(eff==null||!isFinite(eff))?parseFloat(inp.value):eff;
    if(String(inp.value)!==String(v)) inp.value=String(v);
    document.getElementById('v_'+d.k).textContent=d.fmt(v);
    needsRender=true; updateReadout(); updateModeTag();
    if(d.after) d.after();
  };
  sec.appendChild(r);
}
function btnRow(sec,specs){
  const bx=h('<div class="sub-chips"></div>').firstChild;
  specs.forEach(s=>{ const b=h('<button class="chip '+(s.col||'')+(s.on?' on':'')+'">'+richHTML(s.t)+'</button>').firstChild;
    b.onclick=s.act; bx.appendChild(b); });
  sec.appendChild(bx);
}
function renderSubSec(sec){
  sec.innerHTML='';
  sec.appendChild(h('<div class="sec-title">显示</div>'));
  chipRow(sec,SHOW_ITEMS,k=>state.show[k],k=>{
    const next=!state.show[k];
    /* ⚠️ 不许把层全关掉：全关 ⇒ prims=0 ⇒ 整块画布纯白 */
    const othersOn=SHOW_ITEMS.some(it=>it.k!==k && state.show[it.k]);
    if(!next && !othersOn){ toastMsg('至少保留一层显示'); return; }
    state.show[k]=next; needsRender=true; renderPanel();
  });
  sec.appendChild(h('<div class="ex-note" style="margin-top:7px">'+richHTML(subNote())+'</div>'));
}
const SLIDER_FMT={
  t:v=>'t = '+v.toFixed(2)+' s',
};
function syncSliders(){
  const set=(k,v)=>{ const s=document.getElementById('s_'+k); if(s) s.value=v;
    const e=document.getElementById('v_'+k); if(e) e.textContent=SLIDER_FMT[k]?SLIDER_FMT[k](v):String(v); };
  set('t',state.t);
}
function renderSliders(sec){
  sec.innerHTML='';
  /* ---------- 方向自选（本页主角） ---------- */
  sec.appendChild(h('<div class="slider-group-label">方向自选（μ_r = ε_r = 1）</div>'));
  sec.appendChild(h('<div class="slider-group-label g">传播方向</div>'));
  chipRow(sec,[{k:'p0',t:'+x'},{k:'p1',t:'+y'},{k:'p2',t:'+z'}],
    k=>state.propAxis===+k.slice(1),
    k=>{ state.propAxis=+k.slice(1); clampState(); resetView(); renderPanel(); updateAll(); });
  sec.appendChild(h('<div class="slider-group-label q" style="margin-top:8px">电场 @{E} 方向（⊥ 传播的两轴）</div>'));
  const eChips=[];
  for(let a=0;a<3;a++){
    if(a===state.propAxis) continue;
    for(const s of [1,-1]) eChips.push({k:'e'+a+(s>0?'p':'m'), t:(s>0?'+':'−')+AXN[a], a, s});
  }
  chipRow(sec,eChips,
    k=>{ const it=eChips.find(x=>x.k===k); return it.a===state.eAxis && it.s===state.eSign; },
    k=>{ const it=eChips.find(x=>x.k===k); state.eAxis=it.a; state.eSign=it.s;
         clampState(); renderPanel(); updateAll(); });
  const d=dirInfo();
  sec.appendChild(h('<div class="ex-note" style="margin-top:7px">'+richHTML(
    '@{H} 方向被右手定则锁定：<b>'+d.hName+'</b>（@{E}×@{H} 必须指向 '+d.pName+'）')+'</div>'));
  /* ---------- 频率与时间 ---------- */
  sec.appendChild(h('<div class="slider-group-label" style="margin-top:10px">频率</div>'));
  chipRow(sec,[{k:'f0',t:'低 · 100 MHz'},{k:'f1',t:'中 · 200 MHz'},{k:'f2',t:'高 · 400 MHz'}],
    k=>state.freqIdx===+k.slice(1),
    k=>{ state.freqIdx=+k.slice(1); renderPanel(); updateAll(); });
  sec.appendChild(h('<div class="slider-group-label o" style="margin-top:10px">时间进程</div>'));
  mkRange(sec,{k:'t',label:'时间 t（拖动看箭头原地振荡、相位点前进）',wide:true,min:0,max:T_D,step:0.01,
    get:()=>state.t,set:v=>{state.playing=false; state.t=v;},fmt:v=>'t = '+v.toFixed(2)+' s'});
  btnRow(sec,[
    {t:state.playing?'⏸ 暂停':'▶ 播放', on:!!state.playing, col:'acc',
      act:()=>{ playPause(); renderPanel(); }},
    {t:'↺ t = 0（回到初始相位）', on:false,
      act:()=>{ state.playing=false; state.t=0; renderPanel(); updateAll(); }},
  ]);
}
