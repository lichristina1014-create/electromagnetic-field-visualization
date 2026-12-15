/* ============================================================================
   6.2 损耗媒质中的均匀平面波 —— 物理模型与几何（引擎段与 5.8 / 6.1 同源）
   ----------------------------------------------------------------------------
   ★★ 本页的教学主线（2026-12-14 改版，用户设计稿：**良导体 · 趋肤效应**）：
       良导体（σ ≫ ωε）里 α ≈ β ≈ √(πfμσ)，波一进导体就按 e^(−αz) 急剧衰减，
       振幅降到 1/e 的距离就是**趋肤深度** δ = 1/α。
       ★ **α 总滑块**直接控制衰减常数；**频率 / 相对磁导率 / 电导率**三个物性
       控件与 α **双向联动**：物性变化 ⇒ α 跟着变（α=√(πfμσ)）；
       拖 α ⇒ 反解 σ（保持 f、μ_r 不变）。
       ε_r = 1 固定。

   ★★ 物理（良导体近似，μ = μ₀·μ_r，ε_r=1）：
       α = β = √(πfμσ)          （衰减常数 = 相位常数）
       δ = 1/α = √(2/(ωμσ))      （趋肤深度）
       |η| = √(ωμ/σ)，φ_η = 45°  （@{H} 恒滞后 @{E} 45°——良导体标志）
       良导体判据：tanδ = σ/(ωε₀) ≫ 1（信息卡如实显示，不满足时给出提示）
       E_y = E₀·e^(−αx)·cos(ωt−βx)，H_z = (E₀/|η|)·e^(−αx)·cos(ωt−βx−45°)
       S_avg(x) = E₀²·e^(−2αx)/(2|η|)·cos45°   （能量沿程被导体吃掉）

   ★ 双向联动（本页的交互地基）：
       alphaFromProps() = √(πfμσ)  —— f / μ_r / σ 任一变化后重算 α
       sigmaFromAlpha(a) = a²/(πfμ) —— 拖 α 滑块时反解 σ（σ 滑块跟着动）
       两个方向都走 clampState() 钳制，set() 返回**生效值**回写滑块。

   ★ 显示映射与 5.8/6.1 一致：波列世界长度 1.1 ≡ 真实 9 m；
     动画用显示角速度 OM_D=1.2 rad/s，读数一律按真实 f 算。
     ⚠️ 良导体里 λ=2π/α：α 小时波长长（9 m 里看不出一个完整波）——如实呈现。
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
  freqIdx:1,                     /* 0/1/2 → 50 Hz / 1 kHz / 1 MHz */
  mur:10,                        /* 相对磁导率 1..1000（对数滑块） */
  sigma:2,                       /* 电导率 S/m（对数滑块 1e-3..100） */
  alphaNp:0.28,                  /* ★ 衰减常数 α（Np/m），总滑块（与物性双向联动） */
  playing:true,
  t:0,                           /* 显示时间 s（∈[0,T_D]） */
  /* ⚠️⚠️ 键必须与 SHOW_ITEMS（page1.js）逐字对齐 */
  show:{ eArr:true, hArr:true, wave:true, env:true, skin:true, sVec:true, phase:true, prop:true, triad:true },
};
const FREQS=[50,1e3,1e6];        /* Hz：工频 / 音频 / 射频 */
const FREQ_LAB=['50 Hz','1 kHz','1 MHz'];
const ALPHA_RANGE=[0,0.6];       /* α 滑块量程（Np/m）：0.6 ⇒ 9 m 处只剩 ~0.5% */
const MUR_RANGE=[1,1000];
const SIG_RANGE=[1e-3,100];

function clampState(){
  state.freqIdx=Math.max(0,Math.min(2,Math.round(state.freqIdx)));
  state.mur=Math.max(MUR_RANGE[0],Math.min(MUR_RANGE[1],state.mur));
  state.sigma=Math.max(SIG_RANGE[0],Math.min(SIG_RANGE[1],state.sigma));
  state.alphaNp=Math.max(ALPHA_RANGE[0],Math.min(ALPHA_RANGE[1],Math.round(state.alphaNp*100)/100));
  state.t=((state.t%T_D)+T_D)%T_D;
  return state;
}

/* ============================== 平面波物理量（良导体近似，ε_r=1） ============================== */
const C0=3e8, ETA0=376.73, E0=1.0, MU0=4*Math.PI*1e-7, EPS0=8.854187817e-12;
function freqHz(){ return FREQS[state.freqIdx]; }
/* ★ 物性 → α（f / μ_r / σ 变化后调用） */
function alphaFromProps(){
  return Math.sqrt(Math.PI*freqHz()*MU0*state.mur*state.sigma);
}
/* ★ α → σ（拖 α 滑块时反解，保持 f / μ_r 不变） */
function sigmaFromAlpha(a){
  return a*a/(Math.PI*freqHz()*MU0*state.mur);
}
function waveParams(){
  const f=freqHz(), om=2*Math.PI*f, mu=MU0*state.mur;
  const alpha=state.alphaNp;
  const beta=alpha;                                       /* 良导体近似 α≈β */
  return {om, f, mu, k:beta, alpha, sigma:state.sigma, mur:state.mur,
    v:    beta>1e-30 ? om/beta : Infinity,
    lam:  beta>1e-30 ? 2*Math.PI/beta : Infinity,
    eta:  Math.sqrt(om*mu/state.sigma),                   /* |η|=√(ωμ/σ) */
    phiEta: Math.PI/4,                                    /* H 恒滞后 45° */
    delta: alpha>1e-30 ? 1/alpha : Infinity,
    tand: state.sigma/(om*EPS0)};                         /* 良导体判据 σ/(ωε₀) */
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
   E₀=1 ⇒ E 箭头最长 0.16；
   ⚠️ 良导体 |η|~0.01~10 Ω ⇒ H=E/η 数值巨大 ⇒ H 显示比例必须随 η 自适应，
      让源面 H 峰值与 E 峰值同量级（视觉可比；η 的真实读数在信息卡/数据条） */
const LE_K=0.16, LE_MIN=0.012, LE_MAX=0.20;
const LH_MIN=0.012, LH_MAX=0.24;
function lhK(){ return 0.133*waveParams().eta; }   /* 使源面 H 峰值显示 ≈0.133 */
const LS_K=45;
function clampLen(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
