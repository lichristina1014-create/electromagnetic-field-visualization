/* ============================================================================
   6.2 损耗媒质中的均匀平面波 —— 页面专属（一）：图元助手 / 场景装配 / 信息卡 / 面板上半
   ⚠️ 所有进画布的串都必须走 parseRich()（@{...} 矢量 / _x 下标），
      所有进 DOM 的串都必须走 richHTML()；本引擎**不认 Markdown 星号**，加粗只能用 <b>。
   ★ 本页独有的两个视觉件：
       ① 振幅包络 ±E₀·e^(−αx)（红虚线，与波形相切）—— "振幅按指数规律衰减"的直观锚
       ② 穿透深度 δ=1/α 标记（橙色竖虚线 + 圆点）—— 振幅降到 36.8% 的位置
   ============================================================================ */

/* ---------- 画布小卡助手（与 2.1~2.5 / 3.x / 4.x / 5.8 / 6.1 同源） ---------- */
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
const E_HEX   = '#D04A3A';         /* 电场 E（红，y 方向） */
const H_HEX   = '#0F9ED5';         /* 磁场 H（蓝，z 方向） */
const P_HEX   = '#3E9B4F';         /* 传播方向（绿，+x） */
const S_HEX   = '#E97132';         /* 坡印廷矢量 S（橙） */
const PH_HEX  = '#9B59B6';         /* 相位点（紫） */
const AXI_HEX = '#8AA3AF';         /* 参考轴线（浅灰青） */
const ENV_HEX = '#B03A2E';         /* 振幅包络（深红虚线） */
const SK_HEX  = '#BA7517';         /* 穿透深度（琥珀） */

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

/* ══════════════════════════ 场景零件 ══════════════════════════ */
/* 方向三脚架（左下角）：+x 绿 = 传播方向、+y 红 = E、+z 蓝 = H —— 三者两两垂直 */
function drawTriad(){
  if(!state.show.triad) return;
  const o=pt(X0-0.02,-0.30,-0.26);
  arrow(o, vadd(o,pt(EXT_AX,0,0)), {color:P_HEX,w:2.2,headScale:1.1,z:ZL-2});
  arrow(o, vadd(o,pt(0,EXT_AX,0)), {color:E_HEX,w:2.2,headScale:1.1,z:ZL-2});
  arrow(o, vadd(o,pt(0,0,EXT_AX)), {color:H_HEX,w:2.2,headScale:1.1,z:ZL-2});
  text(vadd(o,pt(EXT_AX,0,0)), 'x 传播', {color:P_HEX,size:11,bold:true,dx:8,dy:2,z:ZL});
  text(vadd(o,pt(0,EXT_AX,0)), 'y @{E}', {color:E_HEX,size:11,bold:true,dx:8,dy:0,z:ZL});
  text(vadd(o,pt(0,0,EXT_AX)), 'z @{H}', {color:H_HEX,size:11,bold:true,dx:8,dy:-4,z:ZL});
}
/* 波源面（x = X0 的半透明薄片） */
function drawSourcePlane(){
  const g=0.21;
  poly([pt(X0,-g,-g),pt(X0,g,-g),pt(X0,g,g),pt(X0,-g,g)],
       {fill:'#BFD6DE',stroke:'#5B7C8A',w:1.0,fillAlpha:0.28,strokeAlpha:0.85,z:ZL-6});
  /* ⚠️ 标签放波源面**顶边上方**：放底部会撞三脚架的 y @{E} 标签（5.8 实测 80%） */
  text(pt(X0,0,g), '波源面', {color:'#40606E',size:11,bold:true,dx:-12,dy:-10,align:'right',z:ZL});
}
/* 参考轴线（波列所在的 x 轴，浅灰细线） */
function drawAxisLine(){
  const pts=[pt(X0,0,0),pt(X0+WAVE_L,0,0)];
  curve(pts,{color:AXI_HEX,w:1.0,alpha:0.8});
}
/* E 箭头列（红，±y；长度 ∝ 当地 E——沿 +x 明显变短：衰减的直观） */
const N_ST=36;
function drawEArrows(){
  if(!state.show.eArr) return;
  for(let i=0;i<=N_ST;i++){
    const x=X0+WAVE_L*i/N_ST, E=waveE(x,state.t), len=E*LE_K;
    if(Math.abs(len)<LE_MIN) continue;             /* 节点处不画（节点本身就可见） */
    arrow(pt(x,0,0), pt(x,clampLen(Math.abs(len),0,LE_MAX)*Math.sign(E),0),
          {color:E_HEX,w:1.8,headScale:0.9,alpha:0.92});
  }
  const xl=X0+WAVE_L*3/N_ST;
  /* ⚠️ 标签与 H 标签同站错向：E 向上偏左（align right）、H 向下偏右，
     否则默认相机下两者投影几乎重合（5.8 实测 46%） */
  text(pt(xl,LE_K*1.02,0), '@{E}（沿 y 振荡）', {color:E_HEX,size:11.5,bold:true,dx:-6,dy:-10,align:'right',z:ZL});
}
/* H 箭头列（蓝，±z；滞后 45° ⇒ 峰值与 E 错开；lhK() 随 η 自适应，防良导体 H 爆量程） */
function drawHArrows(){
  if(!state.show.hArr) return;
  const lk=lhK();
  for(let i=0;i<=N_ST;i++){
    const x=X0+WAVE_L*i/N_ST, H=waveH(x,state.t), len=H*lk;
    if(Math.abs(len)<LH_MIN) continue;
    arrow(pt(x,0,0), pt(x,0,clampLen(Math.abs(len),0,LH_MAX)*Math.sign(H)),
          {color:H_HEX,w:1.8,headScale:0.9,alpha:0.92});
  }
  /* ⚠️ H 标签要放到第一波程之外：相位点的波峰恒在 x∈[−0.55,−0.18] 内巡游
     （第一波长 λ_w≈0.37），第 6 站（x≈−0.36）必撞 ⇒ 放到第 14 站（x≈−0.12） */
  const xl=X0+WAVE_L*14/N_ST;
  text(pt(xl,0,0.14), '@{H}（沿 z 振荡）', {color:H_HEX,size:11.5,bold:true,dx:8,dy:14,z:ZL});
}
/* 波形曲线：E 在 xy 平面（红）、H 在 xz 平面（蓝）—— 衰减振荡 */
function drawWaves(){
  if(!state.show.wave) return;
  const N=200, pe=[], ph=[], lk=lhK();
  for(let i=0;i<=N;i++){
    const x=X0+WAVE_L*i/N;
    pe.push(pt(x, waveE(x,state.t)*LE_K, 0));
    ph.push(pt(x, 0, waveH(x,state.t)*lk));
  }
  curve(pe,{color:E_HEX,w:2.2,alpha:0.95,z:ZL-3});
  curve(ph,{color:H_HEX,w:2.2,alpha:0.95,z:ZL-3});
}
/* ★ 振幅包络 ±E₀·e^(−αx)（深红虚线，E 波形的外切线）—— 本页核心视觉 */
function drawEnvelope(){
  if(!state.show.env) return;
  const N=160, up=[], dn=[];
  for(let i=0;i<=N;i++){
    const x=X0+WAVE_L*i/N, e=envE(x)*LE_K;
    up.push(pt(x, e, 0));
    dn.push(pt(x,-e, 0));
  }
  curve(up,{color:ENV_HEX,w:1.6,dash:[7,5],alpha:0.85,z:ZL-2});
  curve(dn,{color:ENV_HEX,w:1.6,dash:[7,5],alpha:0.85,z:ZL-2});
  const p=waveParams();
  /* ⚠️ 包络标签四连撞定版：放波列中段/右端时，斜视下 u 方向的世界距离经 camU.x
     折成屏幕垂直差，标签与巡游的相位点在屏幕上上下叠住（az=−0.95 实测 98%）。
     ⇒ 钉到**源面正上方**（包络最高点）：与相位点标签拉开 0.13+ 世界 y 差，
       任何机位下都换算成 ≥50px 屏幕垂直距离（vis62 四机位验证）。 */
  if(p.alpha>1e-9){
    text(pt(X0, envE(X0)*LE_K, 0), '包络 e^(−αx)',
         {color:ENV_HEX,size:11,bold:true,dx:6,dy:-10,z:ZL});
  }
}
/* ★ 穿透深度 δ = 1/α：振幅降到 1/e ≈ 36.8% 的传播距离
   ⚠️ 这是"距离"概念 ⇒ 按教学规矩用 dimLine 沿 x 轴标出（源面 → δ 点）。
     曾两版竖虚线 + 标签（底端正中 / 顶端侧放）都连环撞：
     强衰减时 xd≈−0.35 正落在相位点巡游区 [−0.55,−0.18] 与三脚架、@{H} 标签之间，
     竖线无论怎么摆都撞 ⇒ 改 dimLine（y=−0.13，避开 y=0 的 @{S} 箭头与 y=−0.27 的传播箭头）。 */
function drawSkinDepth(){
  if(!state.show.skin) return;
  const p=waveParams();
  if(!(p.alpha>1e-9)) return;                        /* α=0 ⇒ δ=∞，不画 */
  const xd=X0 + p.delta/W2R;
  if(xd > X0+WAVE_L) return;                         /* 穿透深度超出视野，只在读数里给 */
  /* ⚠️ 画布上只放一个"δ"字短签（~10px 宽）：长签（δ = 1/α（剩 36.8%）~120px）在
     强衰减档（xd≈−0.35，落相位点巡游区 [−0.55,−0.18]）与 @{E}/@{H}/相位点/三脚架标签
     连环四撞（vis62 实测），任何方向都腾挪不开 ⇒ 长文收进信息卡与数据条，
     画布锚点只留单字母（项目惯例：密集区标签收最短形态）。 */
  /* ⚠️ 尺寸线画在 z=−0.18 平面（前景侧）：与 z=0 平面上的 @{E}/@{H} 标签带在投影中错开
     （az=0.6/el=0.5 视角下 z=0 平面与 δ 标签仍撞 62%——缩短标签不够，必须换维度）。 */
  dimLine(pt(X0,-0.02,-0.18), pt(xd,-0.02,-0.18),
          {color:SK_HEX,w:1.4,label:'δ',lsize:12,ldy:16,z:ZL-2});
}
/* 传播方向：绿色粗箭头（固定在波列下方） */
function drawProp(){
  if(!state.show.prop) return;
  const y=-0.27;
  arrow(pt(X0+0.06,y,0), pt(X0+WAVE_L-0.06,y,0), {color:P_HEX,w:3.0,headScale:1.3,z:ZL-4});
  text(pt(X0+WAVE_L/2,y,0), '传播方向 +x', {color:P_HEX,size:11.5,bold:true,dx:0,dy:16,align:'center',z:ZL});
}
/* 坡印廷矢量 S = E×H（橙，+x；长度沿程变短 ⇒ 能量被介质吃掉） */
function drawSVec(){
  if(!state.show.sVec) return;
  for(let i=2;i<=N_ST;i+=4){
    const x=X0+WAVE_L*i/N_ST, S=waveE(x,state.t)*waveH(x,state.t);
    const len=clampLen(Math.abs(S)*LS_K,0,0.14);
    if(len<0.01) continue;
    arrow(pt(x,0,0), pt(x+len*Math.sign(S),0,0), {color:S_HEX,w:2.6,headScale:1.05,alpha:0.95,z:ZL-1});
  }
  /* ⚠️ S 标签不能放波列中点上方（az=0.6 时三脚架旋进中区，连撞两处）⇒
     放传播箭头尾端右下（与"传播方向 +x"标签一左一右拉开） */
  text(pt(X0+WAVE_L,-0.27,0), '@{S}=@{E}×@{H}（能流，橙）',
       {color:'#B85A1E',size:11.5,bold:true,dx:-4,dy:32,align:'right',z:ZL});
}
/* 相位点（紫）：盯住一个波峰 —— "向前跑的是它，不是箭头" */
function drawPhaseMark(){
  if(!state.show.phase) return;
  const kw=kWorld();
  const m=Math.floor(OM_D*state.t/(2*Math.PI));
  const xRel=(OM_D*state.t-2*Math.PI*m)/kw;        /* 视野内第一个波峰 */
  const x=X0+xRel, E=waveE(x,state.t);
  line(pt(x,0,0), pt(x,E*LE_K,0), {color:PH_HEX,w:1.2,dash:[4,3],z:ZL-2});
  marker(pt(x,E*LE_K,0), {r:5.2,color:PH_HEX,ring:'#E4D5F0',z:ZL+2});
  /* ⚠️ 相位点标签放波峰**下方**：E 标签在波列上方，紫点在波峰上，
     再上移必撞（5.8 实测 88%） */
  text(pt(x,E*LE_K,0), '相位点', {color:PH_HEX,size:11,bold:true,dx:10,dy:14,z:ZL+2});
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
  drawEnvelope();
  drawSkinDepth();
  drawProp();
  drawSVec();
  drawPhaseMark();
}

/* ══════════ 信息卡内容 ══════════ */
function fmtV(){ return (waveParams().v/1e8).toFixed(2)+'×10⁸ m/s'; }
function fmtDelta(){
  const d=waveParams().delta;
  return isFinite(d) ? d.toFixed(2)+' m' : '∞（α=0）';
}
function fmtEta(){
  const e=waveParams().eta;
  return e<0.1 ? (e*1000).toFixed(1)+' mΩ' : e.toFixed(2)+' Ω';
}
function fmtTand(){
  const t=waveParams().tand;
  if(t>=1000) return t.toExponential(1)+'（≫1 良导体 ✓）';
  if(t>=10) return t.toFixed(0)+'（良导体 ✓）';
  return t.toFixed(2)+'（⚠️ 非良导体）';
}
function currentCard(){
  const p=waveParams();
  const rows=[
    ['频率 f', FREQ_LAB[state.freqIdx]],
    ['衰减常数 α = √(πfμσ)', p.alpha.toFixed(3)+' Np/m','#B03A2E'],
    ['趋肤深度 δ = 1/α', fmtDelta(),'#BA7517'],
    ['相位常数 β（良导体 β=α）', p.k.toFixed(3)+' rad/m'],
    ['波长 λ = 2π/β', isFinite(p.lam)?p.lam.toFixed(2)+' m':'∞'],
    ['|η| = √(ωμ/σ)', fmtEta()],
    ['@{H} 滞后 @{E}（良导体）', '45°','#B85A1E'],
    ['tanδ = σ/(ωε₀)', fmtTand(), p.tand>=10?'#2E7D32':'#B85A1E'],
    ['§ 良导体中的均匀平面波（ε_r=1）'],
    ['振幅按 e^(−αx) 沿程衰减','能量被导体吸收','#B03A2E'],
    ['f↑ / μ_r↑ / σ↑ ⇒ α↑、δ↓','拖 α 反解 σ（双向联动）','#B03A2E'],
  ];
  return ['良导体 · δ='+fmtDelta(), rows, 38+rows.length*19+8];
}
function drawOverlays(){ const c=currentCard(); infoCard(c[0],c[1],c[2]); }

/* ══════════════════════════ 面板底部的实时结论条 ══════════════════════════ */
function subNote(){
  return '<b>α 总滑块与三个物性控件双向联动</b>：拖 f / μ_r / σ ⇒ α=√(πfμσ) 跟着变；'+
    '拖 α ⇒ 反解 σ。向右拖，红蓝波形沿 +x <b>越传越弱</b>，包络 ±e^(−αx) 收拢、'+
    '趋肤深度 δ 变短（琥珀尺寸线）。蓝 @{H} 的波峰恒比红 @{E} 错后 <b>45°</b> —— 良导体的签名。';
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
  {k:'env',t:'振幅包络 e^(−αx)'},{k:'skin',t:'穿透深度 δ'},{k:'sVec',t:'坡印廷矢量 @{S}'},
  {k:'phase',t:'相位点'},{k:'prop',t:'传播方向'},{k:'triad',t:'方向三脚架'},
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
  alphaNp:v=>'α = '+v.toFixed(2)+' Np/m',
  mur:v=>'μ_r = '+fmtMur(Math.pow(10,v)),
  sigma:v=>'σ = '+fmtSig(Math.pow(10,v)),
  t:v=>'t = '+v.toFixed(2)+' s',
};
function fmtMur(v){ return v>=100?v.toFixed(0):v>=10?v.toFixed(1):v.toFixed(2).replace(/\.?0+$/,''); }
function fmtSig(v){ return v>=1?v.toFixed(v>=10?0:1):(v<0.01?v.toExponential(0):v.toFixed(3).replace(/0+$/,'')); }
function syncSliders(){
  const set=(k,v)=>{ const s=document.getElementById('s_'+k); if(s) s.value=v;
    const e=document.getElementById('v_'+k); if(e) e.textContent=SLIDER_FMT[k]?SLIDER_FMT[k](v):String(v); };
  set('alphaNp',state.alphaNp);
  set('mur',Math.log10(state.mur));
  set('sigma',Math.log10(state.sigma));
  set('t',state.t);
}
/* ★ 双向联动的两个方向（物性 → α、α → σ），统一走 clampState 钳制 */
function propsChanged(){
  state.alphaNp=alphaFromProps();          /* 物性变 ⇒ α 重算 */
  clampState(); renderPanel(); updateAll();
}
function renderSliders(sec){
  sec.innerHTML='';
  sec.appendChild(h('<div class="slider-group-label">损耗（总控）</div>'));
  mkRange(sec,{k:'alphaNp',label:'衰减常数 α（拖它 ⇒ 反解 σ）',wide:true,
    min:ALPHA_RANGE[0],max:ALPHA_RANGE[1],step:0.01,
    get:()=>state.alphaNp,
    set:v=>{
      state.alphaNp=v;
      state.sigma=sigmaFromAlpha(state.alphaNp);   /* α 拖 ⇒ σ 反解（可能出量程 ⇒ clamp 后回算） */
      clampState();
      state.alphaNp=alphaFromProps();
      return clampState().alphaNp;
    },
    fmt:v=>'α = '+v.toFixed(2)+' Np/m',
    after:()=>syncSliders()});   /* ⚠️ 拖 α 时 σ 滑块要跟着动（双向联动的视觉证据） */
  sec.appendChild(h('<div class="slider-group-label q" style="margin-top:10px">频率（变它 ⇒ α 跟着变）</div>'));
  chipRow(sec,[{k:'f0',t:'工频 · 50 Hz'},{k:'f1',t:'音频 · 1 kHz'},{k:'f2',t:'射频 · 1 MHz'}],
    k=>state.freqIdx===+k.slice(1),
    k=>{ state.freqIdx=+k.slice(1); propsChanged(); });
  mkRange(sec,{k:'mur',label:'相对磁导率 μ_r（对数刻度）',wide:true,
    min:0,max:3,step:0.01,
    get:()=>Math.log10(state.mur),
    set:v=>{ state.mur=Math.pow(10,v); state.alphaNp=alphaFromProps(); clampState();
             return Math.log10(state.mur); },
    fmt:v=>'μ_r = '+fmtMur(Math.pow(10,v)),
    after:()=>syncSliders()});   /* 拖 μ_r ⇒ α 滑块跟着动 */
  mkRange(sec,{k:'sigma',label:'电导率 σ（S/m，对数刻度）',wide:true,
    min:-3,max:2,step:0.01,
    get:()=>Math.log10(state.sigma),
    set:v=>{ state.sigma=Math.pow(10,v); state.alphaNp=alphaFromProps(); clampState();
             return Math.log10(state.sigma); },
    fmt:v=>'σ = '+fmtSig(Math.pow(10,v))+' S/m',
    after:()=>syncSliders()});   /* 拖 σ ⇒ α 滑块跟着动 */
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
