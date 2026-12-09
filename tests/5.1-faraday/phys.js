/* ============================================================================
   5.1 变化的磁场激发电场 —— 物理模型与几何（引擎段与 2.1~2.5、3.x、4.2、5.8 同源）
   ----------------------------------------------------------------------------
   ★★ 教学主线（LCL 第5章 5.1 法拉第电磁感应定律）——工程载体 = **电磁炉**：
       线圈通高频交流 ⇒ 锅底处 B(t) 垂直盘面、正弦变化
       ⇒ 金属里激发**涡旋感应电场** E_i（同心圆、切向）
       ⇒ 涡流（★ 不需要导线：电场自己在金属里推着电子绕圈）
       ⇒ 焦耳热，锅底升温。
       ★ 非保守场：∮E_i·dl = −dΦ/dt ≠ 0（对照 3.2 库仑场 ∮E·dl = 0）
       ★ 楞次定律：涡流的效果总是**阻碍磁通的变化** ⇒ dΦ/dt 变号时涡流整体掉头

   ★★ 时间标定（★★ 本页最容易被投诉的一点）：
       真实 f = 1~40 kHz，肉眼完全跟不上（周期 25 µs ~ 1 ms）。
       画面固定 1 个**视觉周期** tv ⇒ 慢放倍数 = f·tv（读数如实显示）。
       相位 θ = 2π·t/tv，但 dB/dt 用**真实**角频率 ω = 2πf 计算
       ⇒ 读数（T/s / V / W）全是真实量级，只有"时间进度条"被拉长。
       ⚠️⚠️ tv 从 1 s 起（第一版）：涡流箭头**每秒掉头两次**（2 Hz 频闪）× 近 30 个箭头
       ⇒ 用户原话"转的也太快了，把我的眼都晃瞎了"。现改为**可切三档**、默认 3 s：
            慢 6 s / 正常 3 s / 快 1.5 s（快 档也低于初版的 2 Hz 频闪）。
       注意：tv 只影响"看得多慢"，不影响任何读数 —— slowX 由 f·tv 现算，绝不留死值。

   ★★ 物理（匀强 B 限在 r<R_COIL 的圆柱内，方向 ẑ）：
       E_φ(r) = −(r/2)·dB/dt          （r <  R_COIL）
       E_φ(r) = −(R_COIL²/2r)·dB/dt   （r ≥ R_COIL）
       ℰ(绕一圈) = −dΦ/dt = −dB/dt·π·min(r,R_COIL)²
       ★ r 超过 R_COIL 后 ℰ 饱和（磁通被线圈区截断）。

   ★★ 功率用**等效标定**，不是第一性原理：
       严格算 P = ∫σE²dV 会因忽略"涡流自身的反磁场"与趋肤效应**高估两个量级**
       （实测按匀强 B 直算得 6×10⁵ W，比真实 1.8 kW 大 350 倍）。
       ⇒ 以 25 kHz、B₀=18 mT、铁锅满径 = 1800 W 为标称工况反向标定：
            P = P_nom · κ · (f/f_nom)² · (B₀/B_nom)² · (r_eff/R_COIL)⁴
       κ = 材料等效耦合系数（铁 1.00 / 铝 0.35 / 玻璃 0）。面板明确标注"等效标定"。
   ============================================================================ */

/* ============================== 几何尺度（世界 = m） ============================== */
const R_COIL  = 0.085;         /* 线圈半径 m（17 cm 直径） */
const R_POT   = 0.118;         /* 锅底最大半径 m（23.6 cm 直径） */
const SCENE_R = 0.175;         /* 场景半径（含留白） */
const N_RING_PTS = 96;         /* 圆的离散段数 */
const EDDY_R  = [0.030, 0.055, 0.080, 0.106];   /* 涡流环采样半径 m */

/* ============================== 时间标定 ============================== */
/* 视觉周期（s）：三档。慢放倍数 = f·tv 现算 ⇒ 改档不会让读数说谎。 */
const TV_SPEEDS = { slow:6.0, normal:3.0, fast:1.5 };
const T_VIS = TV_SPEEDS.normal;   /* 默认视觉周期 s */
const F_NOM = 25000, B_NOM = 0.018, P_NOM = 1800;

/* ============================== 热模型 ============================== */
const C_TH = 120;              /* 锅底热容 J/K（0.8 mm 钢板 × 390 cm²） */
const H_A  = 8.0;              /* 等效散热 W/K（自然对流 + 辐射的集总） */
const T_AMB = 25, T_MAX = 320; /* 环境 / 显示上限 °C */

/* ============================== 材料 ============================== */
const MATS = {
  steel:{ name:'铁锅 304', kc:1.00, hex:'#8C99A6', note:'铁磁：磁通被"吸"到锅底，涡流强' },
  alu:  { name:'铝锅',     kc:0.35, hex:'#C9D6DD', note:'μ_r=1：磁通绕开锅底，涡流反而弱' },
  glass:{ name:'玻璃锅',   kc:0.00, hex:'#E7EEF2', note:'不导电：没有涡流，一点都不热' },
};

/* ============================== 状态 ============================== */
const state = {
  playing:true,
  t:0,                         /* 视觉时间 [0, tv) */
  tv:T_VIS,                    /* 视觉周期 s（慢 6 / 正常 3 / 快 1.5，见 TV_SPEEDS） */
  B0:0.018,                    /* 磁感应强度幅值 T */
  fHz:25000,                   /* 真实频率 Hz */
  rPot:R_POT,                  /* 锅底半径 m */
  mat:'steel',                 /* 锅具材料键 */
  heating:true,                /* 线圈通电 / 关火 */
  temp:T_AMB,                  /* 锅底温度 °C */
  flow:0,                      /* 涡流跑动累计角位移 rad */
  showReadout:true,
  autoRotate:false,
  cardTab:'1',
  /* ⚠️⚠️ 键必须与 SHOW_ITEMS（page1.js）逐字对齐 */
  show:{ bfield:true, eddy:true, coil:true, heat:true, wave:true },
};
const B0_RANGE=[0.005,0.030];      /* T（5~30 mT） */
const F_RANGE =[1000,40000];       /* Hz */
const R_POT_RANGE=[0.055,0.118];   /* m（11~23.6 cm 直径） */

function clampState(){
  const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  state.B0=cl(state.B0,B0_RANGE[0],B0_RANGE[1]);
  state.fHz=cl(state.fHz,F_RANGE[0],F_RANGE[1]);
  state.rPot=cl(state.rPot,R_POT_RANGE[0],R_POT_RANGE[1]);
  state.temp=cl(state.temp,T_AMB,T_MAX);
  /* tv 只允许取三档之一（防 localStorage / 外部脚本塞进 0 或负数 ⇒ TH 除零） */
  if(!(state.tv>0) || !isFinite(state.tv)) state.tv=T_VIS;
  const P=periodT();
  state.t=((state.t%P)+P)%P;
  if(!MATS[state.mat]) state.mat='steel';
  return state;
}
function periodT(){ return state.tv; }
/* 切档时**保持相位**（t/tv 不变）⇒ 画面不跳，只改"跑多快" */
function setSpeed(tv){
  const P=periodT(), ph=P>0?state.t/P:0;
  state.tv=tv>0?tv:T_VIS;
  state.t=ph*periodT();
  return state.tv;
}

/* ============================== 物理量 ============================== */
function TH(t){ const P=periodT(); return 2*Math.PI*(((t%P)+P)%P)/P; }   /* 视觉相位 */
function OM(){ return 2*Math.PI*state.fHz; }                          /* 真实角频率 */
function Bt(t){ return state.B0*Math.sin(TH(t)); }                    /* T */
function dBdt(t){ return state.B0*OM()*Math.cos(TH(t)); }             /* T/s（真实） */
/* 感应电场 E_φ（V/m）：以 +φ（从 +z 俯视逆时针）为正 */
function EiAt(r,t){
  const d=dBdt(t);
  return r<R_COIL ? -0.5*r*d : -0.5*R_COIL*R_COIL/r*d;
}
/* 穿过半径 r 的圆的磁通（Wb）与感应电动势（V） */
function fluxAt(r,t){ return Bt(t)*Math.PI*Math.pow(Math.min(r,R_COIL),2); }
function emfAt(r,t){ return -dBdt(t)*Math.PI*Math.pow(Math.min(r,R_COIL),2); }

/* 材料 / 有效半径 / 功率 */
function matK(){ return MATS[state.mat].kc; }
function rEff(){ return Math.min(state.rPot,R_COIL); }
function potPower(){
  if(!state.heating) return 0;
  const a=state.fHz/F_NOM, b=state.B0/B_NOM, c=rEff()/R_COIL;
  return P_NOM*matK()*a*a*b*b*c*c*c*c;
}
function slowX(){ return state.fHz*periodT(); }      /* 慢放倍数（随档位现算，不留死值） */

/* 温度积分（显式欧拉，dt ≤ 0.05 ⇒ τ=15 s 时步长安全） */
function stepTemp(dt){
  const P=potPower();
  const dT=(P - H_A*(state.temp-T_AMB))/C_TH*dt;
  state.temp=Math.max(T_AMB,Math.min(T_MAX,state.temp+dT));
}

/* ============================== 显示比例 ============================== */
/* E_i 箭头：线性 + 钳制（学 2.1 的 LE）。标称 |dB/dt|≈2827 T/s ⇒
   E(0.03)=42 V/m、E(R_COIL)=120 V/m ⇒ LE=4e-4 时弧长 0.017 / 0.048 */
const LE=4.0e-4, LE_MIN=0.0008, LE_MAX=0.050;
/* 涡流跑动角速度显示比例：ℰ≈64 V ⇒ ω_disp = ℰ·K_FLOW，K_FLOW=0.03 ⇒ ~1.9 rad/s */
const K_FLOW=0.03;
function clampLen(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
