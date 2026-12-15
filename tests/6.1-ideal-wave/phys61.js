/* ============================================================================
   6.1 理想介质中的均匀平面波 —— 物理模型与几何（引擎段与 5.8 / 6.2 同源）
   ----------------------------------------------------------------------------
   ★★ 本页的教学主线（2026-12-14 改版，用户设计稿）：
       **@{E} 方向与传播方向由学生自选**，观察 @{H} 如何被右手定则唯一锁定，
       理解 @{E}、@{H}、传播方向**两两相互垂直**且 @{E}×@{H} 必指向传播方向。
       μ_r = ε_r = 1 固定（η=η₀、v=c），把注意力全部留给"方向关系"。

   ★★ 方向系统（本页的地基）：
       场景在"物理三轴" (u, v, w) 里写：u = 传播方向、v = @{E} 方向、w = @{H} 方向；
       经 mapP 置换到世界坐标。propAxis ∈ {0,1,2}（+x/+y/+z），
       eAxis ∈ 与 propAxis 垂直的两轴，eSign = ±1（@{E} 极性）。
       w 轴 = 第三轴，其符号由右手定则自动给出：
           要求 (eSign·ê) × (hSign·ĥ) = +p̂ ⇒ hSign = eSign · cyc
           cyc = +1 当 (prop,e,h) 为循环序 (x,y,z)/(y,z,x)/(z,x,y)，否则 −1。
       校验：prop=+x、@{E}=+y ⇒ cyc=+1 ⇒ @{H}=+z（y×z=x ✓）；
             prop=+x、@{E}=+z ⇒ cyc=−1 ⇒ @{H}=−y（z×(−y)=x ✓）。

   ★★ 物理（理想介质，μ_r=ε_r=1，无耗 ⇒ α=0）：
       k = ω/c，v = c，λ = c/f，η = η₀ = 376.73 Ω（实数），E/H 同相，
       S_avg = E₀²/(2η₀)（处处相同，不衰减）

   ★ 显示映射与 5.8/6.2 一致：波列世界长度 1.1（u∈[−0.55,+0.55]）≡ 真实 9 m；
     动画用显示角速度 OM_D=1.2 rad/s，读数一律按真实 f 算。
   ============================================================================ */

/* ============================== 几何尺度 ============================== */
const WAVE_L  = 1.1;             /* 波列世界长度（u∈[−0.55,+0.55]） */
const X0      = -0.55;           /* 源面位置 */
const L_REAL  = 9.0;             /* 波列对应的真实长度 m */
const W2R     = L_REAL/WAVE_L;   /* 世界 → 真实 的比例（8.18 m/世界单位） */
const OM_D    = 1.2;             /* 显示角速度 rad/s（动画示意速率） */
const T_D     = 2*Math.PI/OM_D;  /* 显示周期 s（t 滑块量程） */
const EXT_AX  = 0.17;            /* 方向三脚架臂长（左下角） */

/* ============================== 状态 ============================== */
const state = {
  showReadout:true,
  autoRotate:false,
  cardTab:'1',
  freqIdx:1,                     /* 0/1/2 → 100/200/400 MHz */
  propAxis:0,                    /* 传播方向轴：0/1/2 → +x/+y/+z */
  eAxis:1,                       /* @{E} 的轴（必须 ≠ propAxis，clamp 强制） */
  eSign:1,                       /* @{E} 极性 ±1 */
  playing:true,
  t:0,                           /* 显示时间 s（∈[0,T_D]） */
  /* ⚠️⚠️ 键必须与 SHOW_ITEMS（page1.js）逐字对齐 */
  show:{ eArr:true, hArr:true, wave:true, sVec:true, phase:true, prop:true, triad:true },
};
const FREQS=[100,200,400];       /* MHz */

function clampState(){
  state.freqIdx=Math.max(0,Math.min(2,Math.round(state.freqIdx)));
  state.propAxis=Math.max(0,Math.min(2,Math.round(state.propAxis)));
  state.eAxis=Math.max(0,Math.min(2,Math.round(state.eAxis)));
  if(state.eAxis===state.propAxis) state.eAxis=(state.propAxis+1)%3;   /* E 必须 ⊥ 传播 */
  state.eSign=state.eSign<0?-1:1;
  state.t=((state.t%T_D)+T_D)%T_D;
  return state;
}

/* ============================== 方向系统（物理三轴 → 世界） ============================== */
const AXN=['x','y','z'];
/* 方向情报：传播轴 p、E 轴 e、H 轴 h 及其符号（右手定则锁定） */
function dirInfo(){
  const p=state.propAxis, e=state.eAxis, h=3-p-e;
  const cyc=((p===0&&e===1)||(p===1&&e===2)||(p===2&&e===0))?1:-1;  /* 循环序 ⇒ + */
  const es=state.eSign, hs=cyc*es;
  return {p,e,h,es,hs,
    pName:'+'+AXN[p],
    eName:(es>0?'+':'−')+AXN[e],
    hName:(hs>0?'+':'−')+AXN[h]};
}
/* (u=传播向坐标, v=E向坐标, w=H向坐标) → 世界 pt（线性置换+符号，可当点也可当向量差） */
function mapP(u,v,w){
  const d=dirInfo(), a=[0,0,0];
  a[d.p]=u; a[d.e]=v*d.es; a[d.h]=w*d.hs;
  return pt(a[0],a[1],a[2]);
}

/* ============================== 平面波物理量（理想介质，μ_r=ε_r=1） ============================== */
const C0=3e8, ETA0=376.73, E0=1.0;    /* E₀ = 1 V/m */
function freqHz(){ return FREQS[state.freqIdx]*1e6; }
function waveParams(){
  const om=2*Math.PI*freqHz();
  return {om, k:om/C0, alpha:0, v:C0, lam:2*Math.PI*C0/om, eta:ETA0, phiEta:0};
}
/* 世界坐标里的波数（相位 = OM_D·t − kWorld·uRel，uRel = u−X0） */
function kWorld(){ return waveParams().k*W2R; }

/* 场：u 为传播向坐标，t 为显示时间。返回真实物理单位的值（无衰减、同相） */
function waveE(u,t){
  const p=waveParams(), xr=(u-X0)*W2R;
  return E0*Math.cos(OM_D*t - p.k*xr);
}
function waveH(u,t){
  const p=waveParams(), xr=(u-X0)*W2R;
  return (E0/p.eta)*Math.cos(OM_D*t - p.k*xr);
}
/* 平均能流密度 W/m²（理想介质：处处相同） */
function sAvg(u){
  return E0*E0/(2*ETA0);
}
/* 显示比例（线性 + 上下限钳制，学 2.1 的 LE）：
   E₀=1 ⇒ E 箭头最长 0.16；H 基准（η=η₀）≈0.13 */
const LE_K=0.16, LE_MIN=0.012, LE_MAX=0.20;
const LH_K=50,   LH_MIN=0.012, LH_MAX=0.24;
const LS_K=45;                   /* S = E·H（W/m² 量级 1e-3） ⇒ 最长 ~0.12 */
function clampLen(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
