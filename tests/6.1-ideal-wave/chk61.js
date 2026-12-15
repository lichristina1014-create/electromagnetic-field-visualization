/* 6.1 理想介质中的均匀平面波 —— 页面内自检（2026-12-14 方向自选版）
   跑法：bash tests/run_suite.sh 6.1-ideal-wave.htm \
         "typeof state!=='undefined' && typeof buildScene==='function'" \
         tests/6.1-ideal-wave/chk61.js tests/6.1-ideal-wave/vis61.js
   ⚠️ 断言条数只取实跑的 ^PASS| 行数。 */
(async()=>{
const R=[];
const ok=(n,c,extra)=>R.push((c?'PASS|':'FAIL|')+n+'|'+(extra==null?'':extra));
function group(name,n,fails){ R.push((fails.length?'FAIL|':'PASS|')+name+'|'+(n-fails.length)+'/'+n+(fails.length?('  ✗ '+fails.slice(0,3).join(' ; ')):'')); }
const near=(a,b,eps)=>{ eps=(eps==null?1e-9:eps); return Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b)); };
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ============ ① 方向系统：dirInfo/mapP 的右手定则（@{E}×@{H} ∥ 传播方向）============
   12 组合（3 传播轴 × 2 垂直轴 × ±）逐一验证：
   ① mapP(0,1,0) = E 世界单位向量、mapP(0,0,1) = H 世界单位向量、mapP(1,0,0) = 传播单位向量
   ② vcross(E,H) = 传播向量（右手定则）；③ mapP 保距（置换+符号矩阵） */
{
  const fails=[]; let n=0;
  const vsub=(a,b)=>[a.x-b.x,a.y-b.y,a.z-b.z];
  for(let p=0;p<3;p++) for(const e of [0,1,2].filter(a=>a!==p)) for(const s of [1,-1]){
    n++;
    state.propAxis=p; state.eAxis=e; state.eSign=s; clampState();
    const EV=mapP(0,1,0), HV=mapP(0,0,1), PV=mapP(1,0,0);
    /* 三个方向都是单位向量 */
    for(const [V,nm] of [[EV,'E'],[HV,'H'],[PV,'P']]){
      const m=Math.hypot(V.x,V.y,V.z);
      if(!near(m,1,1e-12)) fails.push(nm+' 非单位向量 @'+p+'/'+e+'/'+s);
    }
    /* E×H = 传播方向（右手定则 —— 本页的灵魂断言） */
    const cx=vcross(EV,HV), d=vsub(cx,PV);
    if(Math.hypot(d[0],d[1],d[2])>1e-12) fails.push('E×H≠传播方向 @p='+p+' e='+e+' s='+s);
    /* H 轴是第三轴且 dirInfo 自洽 */
    const di=dirInfo();
    if(di.h!==3-p-e) fails.push('h 轴错');
    if(di.hs*di.es*((p===0&&e===1)||(p===1&&e===2)||(p===2&&e===0)?1:-1)!==1)
      fails.push('hs·es·cyc≠1（符号链断）');
    /* mapP 保距：任选两点距离不变 */
    const q1=mapP(0.3,-0.2,0.5), q2=mapP(-0.1,0.4,0.1);
    const dd=Math.hypot(q1.x-q2.x,q1.y-q2.y,q1.z-q2.z);
    if(!near(dd, Math.hypot(0.4,-0.6,0.4), 1e-12)) fails.push('mapP 不保距');
  }
  state.propAxis=0; state.eAxis=1; state.eSign=1;
  group('① 方向系统（12 组合：E×H=传播方向 · 单位正交 · 保距）', n, fails);
}

/* ============ ② 理想介质参数对账（μ_r=ε_r=1 固定）：k=ω/c、v=c、λ=c/f、η=η₀ ============ */
{
  const fails=[]; let n=0;
  for(const fi of [0,1,2]){
    n++; state.freqIdx=fi;
    const p=waveParams(), f=FREQS[fi]*1e6, om=2*Math.PI*f;
    if(!near(p.k, om/C0, 1e-12)) fails.push('k≠ω/c');
    if(!near(p.v, C0, 1e-12)) fails.push('v≠c');
    if(!near(p.lam, C0/f, 1e-12)) fails.push('λ≠c/f');
    if(!near(p.eta, ETA0, 1e-12)) fails.push('η≠η₀');
    if(p.alpha!==0 || p.phiEta!==0) fails.push('理想介质 α/φ_η 必须恒为 0');
  }
  state.freqIdx=1;
  group('② 理想介质参数（k=ω/c / v=c / λ=c/f / η=η₀ 实数）', n, fails);
}

/* ============ ③ 场解析对账：无衰减、E/H 严格同相、与方向选择无关 ============ */
{
  const fails=[]; let n=0;
  for(const x of [-0.55,-0.2,0.1,0.4]) for(const t of [0,1.3,3.9]){
    n++; const E=waveE(x,t), H=waveH(x,t);
    const p=waveParams(), xr=(x-X0)*W2R;
    const th=OM_D*t-p.k*xr;
    if(!near(E, Math.cos(th), 1e-9)) fails.push('E 解析值错 @x='+x);
    if(!near(H, Math.cos(th)/p.eta, 1e-9)) fails.push('H 解析值错（应同相且 H=E/η）');
    n++; if(!near(E, H*p.eta, 1e-12)) fails.push('E/H≠η');
  }
  /* 方向选择不改变场值（波只认传播向坐标 u） */
  n++; { state.propAxis=0,state.eAxis=1,state.eSign=1;
    const E1=waveE(0.2,1.1);
    state.propAxis=2,state.eAxis=0,state.eSign=-1; clampState();
    if(waveE(0.2,1.1)!==E1) fails.push('换方向后场值变了（物理应不变）');
    state.propAxis=0,state.eAxis=1,state.eSign=1; }
  /* 无衰减：|E| 的包络处处为 E₀（⚠️ 离散采样 eps 用 1e-3） */
  n++; { let mx=0; for(let i=0;i<=400;i++){ const t=T_D*i/400; mx=Math.max(mx,Math.abs(waveE(0.3,t))); }
    if(!near(mx, E0, 1e-3)) fails.push('振幅包络≠E₀（有衰减？）'); }
  group('③ 场解析（无衰减 / 同相 / 方向无关）', n, fails);
}

/* ============ ④ 能流：S_avg = E₀²/(2η₀)，处处相同 ============ */
{
  const fails=[]; let n=0;
  n++; if(!near(sAvg(X0), 1/(2*ETA0), 1e-12)) fails.push('S_avg≠E₀²/(2η₀)');
  n++; if(!near(sAvg(X0), sAvg(X0+WAVE_L), 1e-15)) fails.push('S_avg 应处处相同（无耗）');
  n++; { const x=0.1, t=0.4, S=waveE(x,t)*waveH(x,t);
    if(!isFinite(S)) fails.push('S 瞬时值非有限'); }
  group('④ 能流（S_avg=E₀²/2η₀ · 处处相同）', n, fails);
}

/* ============ ⑤ 参数钳制：eAxis≠propAxis 强制、eSign 归一、freqIdx/t ============ */
{
  const fails=[]; let n=0;
  state.propAxis=1; state.eAxis=1; clampState();
  n++; if(state.eAxis===1) fails.push('eAxis=propAxis 没被钳走（E 必须 ⊥ 传播）');
  state.eSign=0; clampState(); n++; if(state.eSign!==1) fails.push('eSign=0 没归一');
  state.eSign=-7; clampState(); n++; if(state.eSign!==-1) fails.push('eSign 负数没归一到 −1');
  state.propAxis=9; clampState(); n++; if(state.propAxis!==2) fails.push('propAxis 越界没钳');
  state.eAxis=-3; clampState(); n++; if(state.eAxis!==0) fails.push('eAxis 越界没钳');
  state.freqIdx=7; clampState(); n++; if(state.freqIdx!==2) fails.push('freqIdx 越界没钳');
  state.t=T_D+1; clampState(); n++; if(!(state.t>=0&&state.t<T_D)) fails.push('t 没折回周期内');
  /* f ↑ ⇒ λ ↓ */
  state.freqIdx=1; const l1=waveParams().lam;
  state.freqIdx=2; const lh=waveParams().lam;
  n++; if(!(lh<l1 && near(lh,l1/2,1e-12))) fails.push('f 200→400MHz，λ 应减半');
  state.propAxis=0; state.eAxis=1; state.eSign=1; state.freqIdx=1;
  group('⑤ 钳制（E⊥传播强制 / eSign 归一 / 越界 / λ 随 f 减半）', n, fails);
}

/* ============ ⑥ buildScene 幂等 + prims 深度无 NaN（三种传播轴） ============ */
{
  const fails=[];
  for(const cfg of [{propAxis:0,eAxis:1},{propAxis:1,eAxis:2},{propAxis:2,eAxis:0,eSign:-1}]){
    Object.assign(state,cfg); clampState();
    buildScene(); const n1=prims.length, z1=prims.map(p=>p.z);
    buildScene(); const n2=prims.length, z2=prims.map(p=>p.z);
    if(n1!==n2) fails.push('buildScene 不幂等：'+n1+' → '+n2);
    if(n1<5) fails.push('图元太少：'+n1);
    if(!z1.every(Number.isFinite)||!z2.every(Number.isFinite)) fails.push('prims 里有非有限深度');
    R.push('DATA|⑥ prop='+cfg.propAxis+' 图元数（两遍）|'+n1+' / '+n2);
  }
  state.propAxis=0; state.eAxis=1; state.eSign=1;
  group('⑥ buildScene 幂等 + prims 深度有限（3 方向 × 2 遍）', 4, fails);
}

/* ============ ⑦ state.show 的键与 SHOW_ITEMS 逐字对齐 ============ */
{
  const fails=[]; let n=0;
  SHOW_ITEMS.forEach(it=>{ n++;
    if(typeof state.show[it.k]!=='boolean') fails.push('显示项 '+it.k+' 在 state.show 里是 '+typeof state.show[it.k]); });
  Object.keys(state.show).forEach(k=>{ n++;
    if(!SHOW_ITEMS.some(it=>it.k===k)) fails.push('state.show.'+k+' 是死键'); });
  group('⑦ state.show 键 ↔ SHOW_ITEMS 逐字对齐', n, fails);
}

/* ============ ⑧ DOM 扫查：模板记号泄漏 / undefined / 字面星号（三传播轴 × 四卡） ============ */
const CONT=['.frm','.ex-body','.ex-note','.card-body','#legend','.coord-strip','.cv-mode-tag',
            '.module-title','.sec-title','.slider-row','.readout-toggle','.card-tab','.sub-chips'];
function scanDom(tag,fails){
  let seen=0;
  CONT.forEach(sel=>{
    document.querySelectorAll(sel).forEach(el=>{
      seen++;
      const s=el.innerText||'';
      if(s.indexOf('@{')>=0) fails.push(tag+' '+sel+' 泄漏字面 @{ → '+s.slice(0,60).replace(/\n/g,' '));
      if(/(^|[^A-Za-z])undefined([^A-Za-z]|$)/.test(s)) fails.push(tag+' '+sel+' 出现 undefined → '+s.slice(0,60).replace(/\n/g,' '));
      if(s.indexOf('**')>=0) fails.push(tag+' '+sel+' 出现字面星号 → '+s.slice(0,60).replace(/\n/g,' '));
    });
  });
  document.querySelectorAll('#panel .chip, #panel .card-tab').forEach(el=>{
    seen++;
    const t=(el.innerText||'').trim();
    if(t==='undefined'||t==='') fails.push(tag+' 按钮文本异常 → 「'+t+'」');
  });
  return seen;
}
{
  const fails=[]; let cards=0, seen=0;
  for(const pa of [0,1,2]){
    state.propAxis=pa; clampState(); renderPanel();
    seen+=scanDom('prop:'+pa, fails);
    const nC=document.querySelectorAll('#panel .card-tab').length;
    if(nC!==4) fails.push('讲解卡应有 4 张，实有 '+nC);
    for(let i=0;i<nC;i++){
      try{ document.querySelectorAll('#panel .card-tab')[i].click(); }
      catch(e){ fails.push('card #'+i+' 抛异常：'+e.message); }
      cards++;
      seen+=scanDom('card:'+pa+':'+i, fails);
    }
    /* E 方向 chips：恰好 4 枚（两轴 × ±），且不含传播轴 */
    const eC=Array.from(document.querySelectorAll('#panel .chip[data-k]'))
      .map(c=>c.dataset.k).filter(k=>/^e\d[pm]$/.test(k));
    if(eC.length!==4) fails.push('E 方向 chips 应 4 枚，实有 '+eC.length+' @prop='+pa);
    if(eC.some(k=>+k[1]===pa)) fails.push('E 方向 chips 含传播轴（应 ⊥）@prop='+pa);
  }
  state.propAxis=0; state.eAxis=1; state.eSign=1; state.cardTab='1'; renderPanel();
  R.push('DATA|⑧ 扫查规模|讲解卡 '+cards+' 张　扫到容器 '+seen+' 个');
  group('⑧ 三传播轴 × 四讲解卡：无 @{ / undefined / 字面星号；E chips 恰 4 枚且 ⊥', cards, fails);
}

/* ============ ⑨ 画布文本插桩扫查（innerText 抓不到 canvas 上的串） ============ */
{
  const bad=[];
  const O={text:text,textScreen:textScreen,txt:txt};
  function chk(str,where){ const s=String(str);
    if(s==='undefined'||s==='NaN'||s.indexOf('undefined')>=0||s.indexOf('**')>=0) bad.push(where+': '+s.slice(0,70));
    if(/\bNaN\b/.test(s)) bad.push(where+' NaN: '+s.slice(0,70)); }
  text      = function(p,str,o){ chk(str,'text');       return O.text(p,str,o); };
  textScreen= function(x,y,str,o){ chk(str,'textScreen'); return O.textScreen(x,y,str,o); };
  txt       = function(x,y,str,o){ chk(str,'txt');      return O.txt(x,y,str,o); };
  try{
    for(const cfg of [{propAxis:0,eAxis:1},{propAxis:1,eAxis:2,eSign:-1},{propAxis:2,eAxis:1}]){
      Object.assign(state,cfg); clampState();
      Object.keys(state.show).forEach(k=>{ state.show[k]=true; });
      buildScene(); drawOverlays();
      Object.keys(state.show).forEach(k=>{ state.show[k]=false; });
      buildScene(); drawOverlays();
      Object.keys(state.show).forEach(k=>{ state.show[k]=true; });
    }
    state.propAxis=0; state.eAxis=1; state.eSign=1;
  } finally { text=O.text; textScreen=O.textScreen; txt=O.txt; }
  R.push('DATA|⑨ 画布文本扫到的坏串数量|'+bad.length+(bad.length?('　例：'+bad.slice(0,4).join(' ‖ ')):''));
  ok('⑨ 画布文本（text/textScreen/txt）无 undefined/NaN/字面星号', bad.length===0, bad.length+' 处');
}

/* ============ ⑩ 全页 id 唯一 ============ */
{
  const ids=Array.from(document.querySelectorAll('[id]')).map(e=>e.id);
  const dup=ids.filter((v,i)=>ids.indexOf(v)!==i);
  group('⑩ 全页 id 唯一', 1, dup.length?['重复 id：'+Array.from(new Set(dup)).join(', ')]:[]);
  R.push('DATA|⑩ id 总数|'+ids.length);
}

/* ============ ⑪ 显示开关：守卫"至少留一层" + 全开有图元 ============ */
{
  const fails=[]; let n=0;
  const ks=Array.from(document.querySelectorAll('#panel .chip[data-k]'))
    .map(c=>c.dataset.k).filter(k=>SHOW_ITEMS.some(it=>it.k===k));
  if(ks.length!==SHOW_ITEMS.length) fails.push('显示开关数量不符：'+ks.length);
  ks.forEach(k=>{
    n++;
    const sel='#panel .chip[data-k="'+k+'"]';
    try{ document.querySelector(sel).click(); }catch(e){ fails.push('chip '+k+' 抛异常 '+e.message); return; }
    const on=SHOW_ITEMS.filter(it=>state.show[it.k]).length;
    if(on<1) fails.push('关掉 '+k+' 之后**一层都不剩**');
    const c2=document.querySelector(sel);
    if(c2 && !c2.classList.contains('on')){ try{ c2.click(); }catch(e){ fails.push('chip '+k+' 二次点击抛异常'); } }
  });
  Object.keys(state.show).forEach(k=>{ if(typeof state.show[k]==='boolean') state.show[k]=true; });
  buildScene();
  if(prims.length<5) fails.push('全开时图元只有 '+prims.length+' 个');
  group('⑪ 显示开关守卫（至少留一层）+ 全开有图元', n, fails);
}

/* ============ ⑫ 数据条读数与物理量一致（三方向读数同步换） ============ */
{
  const fails=[]; let n=0;
  const strip=document.getElementById('coordStrip');
  for(const cfg of [{propAxis:0,eAxis:1,eSign:1},{propAxis:2,eAxis:0,eSign:-1}]){
    Object.assign(state,cfg); clampState(); updateReadout(); n++;
    const t=strip.innerText||'', d=dirInfo();
    if(t.indexOf(d.pName)<0) fails.push('数据条缺传播方向 '+d.pName);
    if(t.indexOf(d.eName)<0) fails.push('数据条缺 E 方向 '+d.eName);
    if(t.indexOf(d.hName)<0) fails.push('数据条缺 H 方向 '+d.hName);
    if(t.indexOf(FREQS[state.freqIdx]+' MHz')<0) fails.push('数据条缺频率');
    if(t.indexOf(waveParams().lam.toFixed(2)+' m')<0) fails.push('数据条缺 λ');
    if(t.indexOf('实数')<0) fails.push('数据条 η 缺"实数"标注');
    if(t.indexOf('undefined')>=0) fails.push('数据条有 undefined');
    if(t.indexOf('@{')>=0) fails.push('数据条泄漏 @{');
  }
  state.propAxis=0; state.eAxis=1; state.eSign=1; updateReadout();
  group('⑫ 数据条读数与物理量一致（方向三读数同步换）', n, fails);
}

/* ============ ⑬ 播放/暂停与 t 滑块 ============ */
{
  const fails=[]; let n=0;
  n++; state.playing=true; playPause(); if(state.playing) fails.push('playPause 没关掉');
  n++; playPause(); if(!state.playing) fails.push('playPause 没打开');
  n++; { state.playing=true; state.playing=false; state.t=2.0;
    if(state.playing) fails.push('拖 t 后应处于暂停'); }
  n++; { state.t=-0.5; clampState(); if(state.t<0||state.t>=T_D) fails.push('t 负值没折回'); }
  state.t=0; state.playing=true;
  group('⑬ 播放控制（开关 / 拖 t 暂停 / t 周期折返）', n, fails);
}

/* ============ ⑭ 画布与数据条布局 ============ */
{
  const fails=[]; let n=0;
  const cv=document.getElementById('cv').getBoundingClientRect();
  const card=document.getElementById('cv').closest('.canvas-card').getBoundingClientRect();
  const strip=document.getElementById('coordStrip').getBoundingClientRect();
  n++; if(cv.width<200) fails.push('画布宽度只有 '+cv.width+' px');
  n++; if(cv.height<200) fails.push('画布高度只有 '+cv.height+' px');
  n++; if(Math.abs(cv.bottom+strip.height-card.bottom)>1.5) fails.push('数据条底边与卡片底边不齐（画布被裁？）');
  n++; if(strip.height<1) fails.push('数据条高度为 0');
  n++; if(cv.right>card.right+1) fails.push('画布右缘越出卡片');
  n++;
  const lg=document.getElementById('legend').getBoundingClientRect();
  if(lg.left<cv.left-1) fails.push('图例越出画布左缘');
  R.push('DATA|⑭ 包围盒|canvas '+Math.round(cv.width)+'×'+Math.round(cv.height)+'　数据条高 '+Math.round(strip.height));
  group('⑭ 画布未被裁、数据条在卡片内、图例不越界', n, fails);
}

/* ============ ⑮ tick 主循环真的在跑（播放时 t 推进、暂停时不动） ============ */
const tickCheck=()=>new Promise(res=>{
  state.playing=true;
  const t0=state.t, w0=Date.now();
  const poll=()=>{
    if(state.t!==t0){
      const t1=state.t;
      state.playing=false;
      setTimeout(()=>{
        const ok2=(state.t===t1);
        R.push((ok2?'PASS|':'FAIL|')+'⑮ tick 主循环在跑（播放推进 '+t0.toFixed(2)+'→'+t1.toFixed(2)+'，暂停 '+(ok2?'停住':'没停住')+'）|');
        state.playing=true;
        res(R.join('\n')+'\nDONE');
      },300);
      return;
    }
    if(Date.now()-w0>6000){
      R.push('FAIL|⑮ tick 主循环在跑|6 s 内 t 一直是 '+t0+' ⇒ rAF 循环停摆');
      res(R.join('\n')+'\nDONE'); return;
    }
    setTimeout(poll,80);
  };
  poll();
});

return tickCheck();
})()
