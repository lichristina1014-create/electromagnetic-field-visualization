/* ============================================================================
   6.2 损耗媒质中的均匀平面波 —— 物理模型与几何（引擎段与 5.8 / 6.1 同源）
   ----------------------------------------------------------------------------
   ★★ 本页的教学主线（对应用户给的"导电媒质中的场"参考图）：
       损耗媒质里等效介电常数变复数 ε̃ = ε − jσ/ω，波数跟着变复数
       k̃ = β − jα，解变成
           E_x = E_xm·e^(−αz)·cos(ωt − βz + φ_x)
       ★ 振幅项 E_xm·e^(−αz)：沿传播方向按**指数规律衰减**（α：衰减常数）
       ★ 相位项 ωt − βz + φ_x：β 是相位常数，决定波长与相速度
       本页的核心交互：**α 滑块直接控制衰减常数** —— α 越大，红蓝波形沿 +x
       衰减得越快（虚线包络 ±e^(−αx) 实时收拢）；α = 0 时退化为 6.1 的理想介质。

   ★★ 物理（μ_r=1，以无耗波数 β₀ = (ω/c)·√ε_r 为基准）：
       给定 α（滑块直接控制），由 k̃² = ω²με̃ 的实部约束 β² − α² = β₀²：
         β   = √(β₀² + α²)              （相位常数，略大于 β₀）
         tanδ = 2αβ/(β²−α²) = 2αβ/β₀²   （等效损耗角正切）
         |η| = η₀/√ε_r · (1+tanδ²)^(−1/4)   （波阻抗的模，Ω）
         φ_η = ½·atan(tanδ)              （@{H} 滞后 @{E} 的相位）
         δ   = 1/α                        （穿透深度：振幅降到 1/e ≈ 36.8% 的距离）
       E_y = E₀·e^(−αx)·cos(ωt−βx)，H_z = (E₀/|η|)·e^(−αx)·cos(ωt−βx−φ_η)
       S_avg(x) = E₀²·e^(−2αx)/(2|η|)·cos(φ_η)   （能量沿程被介质吸收）
       α = 0 ⇒ β=β₀、tanδ=0、φ_η=0、η=η₀/√ε_r —— 全部退化为理想介质（6.1）。

   ★ 显示映射与 5.8/6.1 一致：波列世界长度 1.1 ≡ 真实 9 m；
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
  alphaNp:0.12,                  /* ★ 衰减常数 α（Np/m），本页主控件 */
  playing:true,
  t:0,                           /* 显示时间 s（∈[0,T_D]） */
  /* ⚠️⚠️ 键必须与 SHOW_ITEMS（page1.js）逐字对齐 */
  show:{ eArr:true, hArr:true, wave:true, env:true, skin:true, sVec:true, phase:true, prop:true, triad:true },
};
const EPSR_RANGE=[1,9];
const FREQS=[100,200,400];       /* MHz */
const ALPHA_RANGE=[0,0.6];       /* α 滑块量程（Np/m）：0.6 ⇒ 9 m 处只剩 ~0.5% */

function clampState(){
  state.freqIdx=Math.max(0,Math.min(2,Math.round(state.freqIdx)));
  state.epsr=Math.max(EPSR_RANGE[0],Math.min(EPSR_RANGE[1],Math.round(state.epsr)));
  state.alphaNp=Math.max(ALPHA_RANGE[0],Math.min(ALPHA_RANGE[1],Math.round(state.alphaNp*100)/100));
  state.t=((state.t%T_D)+T_D)%T_D;
  return state;
}

/* ============================== 平面波物理量（损耗媒质） ============================== */
const C0=3e8, ETA0=376.73, E0=1.0;    /* E₀ = 1 V/m */
function freqHz(){ return FREQS[state.freqIdx]*1e6; }
/* ★ α 由滑块直接给定；β、tanδ、|η|、φ_η、δ 全部由 α 与 β₀ 严格推出 */
function waveParams(){
  const om=2*Math.PI*freqHz(), er=state.epsr;
  const b0=om/C0*Math.sqrt(er);                       /* 无耗波数（基准） */
  const alpha=state.alphaNp;
  const beta=Math.sqrt(b0*b0+alpha*alpha);            /* β²−α² = β₀² */
  const tand=(b0>1e-30) ? 2*alpha*beta/(b0*b0) : 0;   /* 等效损耗角正切 */
  const A=Math.sqrt(1+tand*tand);
  const eta=ETA0/Math.sqrt(er)*Math.pow(A,-0.25);     /* 波阻抗的模 */
  const phiEta=0.5*Math.atan(tand);                   /* H 滞后 E 的相位 */
  return {om, k:beta, alpha, b0, tand, v:om/beta, lam:2*Math.PI/beta, eta, phiEta,
          delta: alpha>1e-30 ? 1/alpha : Infinity};
}
/* 世界坐标里的波数与衰减常数（相位 = OM_D·t − kWorld·xRel，xRel = x−X0） */
function kWorld(){ return waveParams().k*W2R; }
function alphaWorld(){ return waveParams().alpha*W2R; }

/* 场：x 为世界坐标，t 为显示时间。返回真实物理单位的值 */
function waveE(x,t){
  const p=waveParams(), xr=(x-X0)*W2R;
  return E0*Math.exp(-p.alpha*xr)*Math.cos(OM_D*t - p.k*xr);
}
function waveH(x,t){
  const p=waveParams(), xr=(x-X0)*W2R;
  return (E0/p.eta)*Math.exp(-p.alpha*xr)*Math.cos(OM_D*t - p.k*xr - p.phiEta);
}
/* E 的包络（±E₀·e^(−αx)，画虚线用） */
function envE(x){
  const p=waveParams(), xr=(x-X0)*W2R;
  return E0*Math.exp(-p.alpha*xr);
}
/* 平均能流密度 W/m²（沿 x 按 e^(−2αx) 衰减） */
function sAvg(x){
  const p=waveParams(), xr=(x-X0)*W2R;
  return E0*E0*Math.exp(-2*p.alpha*xr)/(2*p.eta)*Math.cos(p.phiEta);
}
/* 显示比例（线性 + 上下限钳制，学 2.1 的 LE）：
   E₀=1 ⇒ E 箭头最长 0.16；H 基准（ε_r=1 无耗）≈0.13 */
const LE_K=0.16, LE_MIN=0.012, LE_MAX=0.20;
const LH_K=50,   LH_MIN=0.012, LH_MAX=0.24;
const LS_K=45;                   /* S = E·H（W/m² 量级 1e-3） ⇒ 最长 ~0.12 */
function clampLen(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
