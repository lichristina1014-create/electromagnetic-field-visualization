/* ============================================================================
   6.1 理想介质中的均匀平面波 —— 物理模型与几何（引擎段与 5.8 同源）
   ----------------------------------------------------------------------------
   ★★ 本页的教学主线（对应用户给的四步推导参考图）：
       从麦克斯韦方程组出发，四步推出均匀平面波：
       ① 理想介质的麦克斯韦方程组（无传导电流：∇×@{H}=jωε@{E}，∇×@{E}=−jωμ@{H}）
       ② 波动方程 ∇²@{E}+k²@{E}=0，k = ω√(με)（实数）
       ③ 解：@{E} = @{E}_0·e^(−jkz)，@{H} = (1/η)·@{e}_z×@{E}
       ④ 波阻抗 η = √(μ/ε) 是**实数** ⇒ @{E} 与 @{H} 同相，−E_y/H_x = E_x/H_y = η
       本页场景演示第 ③ 步的解：@{E} 沿 y（红）、@{H} 沿 z（蓝）、传播 +x（绿），
       同相振荡；紫色相位点盯住一个波峰 —— 前进的是相位与能量，不是箭头。

   ★★ 物理（理想介质，μ_r=1，无耗 ⇒ α=0）：
       k = ω√(με) = (ω/c)·√ε_r，v = 1/√(με) = c/√ε_r，λ = v/f
       η = √(μ/ε) = η₀/√ε_r（η₀=376.73 Ω，实数）
       E_y = E₀·cos(ωt−kz)，H_z = (E₀/η)·cos(ωt−kz)（严格同相）
       S_avg = E₀²/(2η)（处处相同，不衰减）

   ★ 显示映射与 5.8 一致：波列世界长度 1.1（x∈[−0.55,+0.55]）≡ 真实 9 m
     （= f=100 MHz、ε_r=1 时的 3 个波长）⇒ 改 f/ε_r 时画面波长真的变密变疏；
     动画用显示角速度 OM_D=1.2 rad/s，读数一律按真实 f 算。
   ============================================================================ */

/* ============================== 几何尺度 ============================== */
const WAVE_L  = 1.1;             /* 波列世界长度（x∈[−0.55,+0.55]） */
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
  epsr:1,                        /* 相对介电常数 1..9（μ_r=1） */
  playing:true,
  t:0,                           /* 显示时间 s（∈[0,T_D]） */
  /* ⚠️⚠️ 键必须与 SHOW_ITEMS（page1.js）逐字对齐 */
  show:{ eArr:true, hArr:true, wave:true, sVec:true, phase:true, prop:true, triad:true },
};
const EPSR_RANGE=[1,9];
const FREQS=[100,200,400];       /* MHz */

function clampState(){
  state.freqIdx=Math.max(0,Math.min(2,Math.round(state.freqIdx)));
  state.epsr=Math.max(EPSR_RANGE[0],Math.min(EPSR_RANGE[1],Math.round(state.epsr)));
  state.t=((state.t%T_D)+T_D)%T_D;
  return state;
}

/* ============================== 平面波物理量（理想介质，无耗） ============================== */
const C0=3e8, ETA0=376.73, E0=1.0;    /* E₀ = 1 V/m */
function freqHz(){ return FREQS[state.freqIdx]*1e6; }
/* k = ω√(με)（实数）；α≡0；η 实数；φ_η≡0（E、H 同相） */
function waveParams(){
  const om=2*Math.PI*freqHz(), er=state.epsr;
  const k=om/C0*Math.sqrt(er);
  return {om, k, alpha:0, v:om/k, lam:2*Math.PI/k, eta:ETA0/Math.sqrt(er), phiEta:0};
}
/* 世界坐标里的波数（相位 = OM_D·t − kWorld·xRel，xRel = x−X0） */
function kWorld(){ return waveParams().k*W2R; }

/* 场：x 为世界坐标，t 为显示时间。返回真实物理单位的值（无衰减） */
function waveE(x,t){
  const p=waveParams(), xr=(x-X0)*W2R;
  return E0*Math.cos(OM_D*t - p.k*xr);
}
function waveH(x,t){
  const p=waveParams(), xr=(x-X0)*W2R;
  return (E0/p.eta)*Math.cos(OM_D*t - p.k*xr);
}
/* 平均能流密度 W/m²（理想介质：处处相同） */
function sAvg(x){
  const p=waveParams();
  return E0*E0/(2*p.eta);
}
/* 显示比例（线性 + 上下限钳制，学 2.1 的 LE）：
   E₀=1 ⇒ E 箭头最长 0.16；H 基准（ε_r=1）≈0.13，ε_r 大 ⇒ H 箭头更长（η 小） */
const LE_K=0.16, LE_MIN=0.012, LE_MAX=0.20;
const LH_K=50,   LH_MIN=0.012, LH_MAX=0.24;
const LS_K=45;                   /* S = E·H（W/m² 量级 1e-3） ⇒ 最长 ~0.12 */
function clampLen(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
