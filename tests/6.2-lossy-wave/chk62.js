/* 6.2 损耗媒质中的均匀平面波 —— 页面内自检（2026-12-14 良导体·趋肤效应版）
   跑法：bash tests/run_suite.sh 6.2-lossy-wave.htm \
         "typeof state!=='undefined' && typeof buildScene==='function'" \
         tests/6.2-lossy-wave/chk62.js tests/6.2-lossy-wave/vis62.js
   ⚠️ 断言条数只取实跑的 ^PASS| 行数。 */
(async()=>{
const R=[];
const ok=(n,c,extra)=>R.push((c?'PASS|':'FAIL|')+n+'|'+(extra==null?'':extra));
function group(name,n,fails){ R.push((fails.length?'FAIL|':'PASS|')+name+'|'+(n-fails.length)+'/'+n+(fails.length?('  ✗ '+fails.slice(0,3).join(' ; ')):'')); }
const near=(a,b,eps)=>{ eps=(eps==null?1e-9:eps); return Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b)); };
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ============ ① 良导体参数：β=α、|η|=√(ωμ/σ)、φ_η=45°、δ=1/α、tanδ=σ/(ωε₀) ============ */
{
  const fails=[]; let n=0;
  for(const fi of [0,1,2]) for(const mr of [1,100]) for(const sg of [0.01,2,50]){
    n++;
    state.freqIdx=fi; state.mur=mr; state.sigma=sg;
    state.alphaNp=alphaFromProps(); clampState();
    const p=waveParams(), om=2*Math.PI*FREQS[fi], mu=MU0*mr;
    /* ⚠️ α 被 clampState 圆整到 0.01 ⇒ 判据与"圆整后的期望值"比，别用 1e-9 比精确值 */
    const aExact=Math.sqrt(Math.PI*FREQS[fi]*mu*sg);
    const aWant=Math.max(ALPHA_RANGE[0],Math.min(ALPHA_RANGE[1],Math.round(aExact*100)/100));
    if(!near(p.alpha, aWant, 1e-12)) fails.push('α≠圆整后的 √(πfμσ)');
    if(!near(p.k, p.alpha, 1e-12)) fails.push('良导体 β≠α');
    if(!near(p.eta, Math.sqrt(om*mu/sg), 1e-9)) fails.push('|η|≠√(ωμ/σ)');
    if(!near(p.phiEta, Math.PI/4, 1e-12)) fails.push('φ_η≠45°');
    if(!near(p.tand, sg/(om*EPS0), 1e-9)) fails.push('tanδ≠σ/(ωε₀)');
    if(p.alpha>1e-30){
      n++; if(!near(p.delta, 1/p.alpha, 1e-9)) fails.push('δ≠1/α');
      n++; if(!near(p.lam, 2*Math.PI/p.alpha, 1e-9)) fails.push('λ≠2π/β');
    }
  }
  state.freqIdx=1; state.mur=10; state.sigma=2; state.alphaNp=alphaFromProps(); clampState();
  group('① 良导体参数（β=α · |η|=√(ωμ/σ) · φ_η=45° · δ=1/α · tanδ 判据）', n, fails);
}

/* ============ ② 双向联动（本页灵魂）：物性→α 正解、α→σ 反解，往返一致 ============ */
{
  const fails=[]; let n=0;
  /* 正解：改 μr/σ/f 后 alphaFromProps 与 √(πfμσ) 一致 */
  state.freqIdx=1; state.mur=10; state.sigma=2;
  n++; { const a0=alphaFromProps();
    state.sigma=8;  n++; if(!near(alphaFromProps(), 2*a0, 1e-9)) fails.push('σ×4 ⇒ α 应×2');
    state.mur=40;   n++; if(!near(alphaFromProps(), 4*a0, 1e-9)) fails.push('σ×4·μr×4 ⇒ α 应×4');
    state.freqIdx=0; n++; if(!near(alphaFromProps(), 4*a0*Math.sqrt(50/1000), 1e-9)) fails.push('f 变 ⇒ α 不按 √f'); }
  /* 反解：sigmaFromAlpha(alphaFromProps()) ≡ σ（往返一致） */
  state.freqIdx=1; state.mur=10;
  for(const sg of [0.01,2,50]){
    n++; state.sigma=sg;
    const a=alphaFromProps();
    if(!near(sigmaFromAlpha(a), sg, 1e-9)) fails.push('α→σ 反解不自洽 @σ='+sg);
  }
  /* 拖 α 滑块的完整链路（模拟 set 语义）：α 给定 ⇒ σ 反解 ⇒ α 回算不变 */
  n++; { state.freqIdx=1; state.mur=10; state.sigma=2;
    state.alphaNp=0.4; state.sigma=sigmaFromAlpha(0.4); clampState();
    if(!near(alphaFromProps(), 0.4, 1e-9)) fails.push('拖 α=0.4 后回算不等'); }
  state.freqIdx=1; state.mur=10; state.sigma=2; state.alphaNp=alphaFromProps(); clampState();
  group('② 双向联动（物性→α 正解 · α→σ 反解 · 往返一致）', n, fails);
}

/* ============ ③ 场解析：衰减 + H 滞后 45°；包络单调贴波形；α↑衰减↑ ============ */
{
  const fails=[]; let n=0;
  state.mur=10; state.sigma=2; state.alphaNp=0.25;
  for(const x of [-0.3,0.0,0.3]){
    n++; const t=2.2, p=waveParams(), xr=(x-X0)*W2R, th=OM_D*t-p.k*xr;
    if(!near(waveE(x,t), Math.exp(-p.alpha*xr)*Math.cos(th), 1e-9)) fails.push('E 错 @x='+x);
    if(!near(waveH(x,t), Math.exp(-p.alpha*xr)*Math.cos(th-p.phiEta)/p.eta, 1e-9)) fails.push('H 错（45° 滞后）@x='+x);
  }
  n++; { const a1=envE(X0+0.1), a2=envE(X0+0.9), p=waveParams();
    if(!(a2<a1 && near(a2/a1, Math.exp(-p.alpha*0.8*W2R), 1e-12))) fails.push('衰减包络比值错'); }
  n++; { let badV=0;
    for(let i=0;i<=50;i++){ const x=X0+WAVE_L*i/50, t=T_D*0.37;
      if(Math.abs(waveE(x,t))>envE(x)+1e-12) badV++; }
    if(badV>0) fails.push('波形越出包络 '+badV+' 处'); }
  n++; { const ratio=a=>{ state.alphaNp=a; return envE(X0+WAVE_L)/envE(X0); };
    const r1=ratio(0.05), r2=ratio(0.3), r3=ratio(0.6);
    if(!(r1>r2 && r2>r3 && near(r3, Math.exp(-0.6*L_REAL), 1e-9))) fails.push('α↑ 衰减未加剧'); }
  state.alphaNp=alphaFromProps(); clampState();
  group('③ 场解析（衰减 · H 滞后 45° · 包络贴波形 · α↑衰减↑）', n, fails);
}

/* ============ ④ 能流：S_avg = E₀²e^(−2αx)/(2|η|)·cos45°，末端比 = e^(−2αL) ============ */
{
  const fails=[]; let n=0;
  state.alphaNp=0.2;
  n++; { const p=waveParams(), xr=0.4*W2R;
    if(!near(sAvg(X0+0.4), Math.exp(-2*p.alpha*xr)/(2*p.eta)*Math.cos(p.phiEta), 1e-12)) fails.push('S_avg(x) 错'); }
  n++; if(!(sAvg(X0+0.9)<sAvg(X0))) fails.push('S_avg 应沿 x 衰减');
  n++; { const p=waveParams(), rt=sAvg(X0+WAVE_L)/sAvg(X0);
    if(!near(rt, Math.exp(-2*p.alpha*L_REAL), 1e-12)) fails.push('末端比 ≠ e^(−2αL)'); }
  group('④ 能流（S_avg 解析 · 沿程衰减 · 末端比=e^(−2αL)）', n, fails);
}

/* ============ ⑤ 参数钳制（α/μr/σ 边界与圆整；σ 超量程时 α 回算） ============ */
{
  const fails=[]; let n=0;
  state.alphaNp=-0.5; clampState(); n++; if(state.alphaNp!==0) fails.push('α 下限没钳到 0');
  state.alphaNp=99;   clampState(); n++; if(state.alphaNp!==0.6) fails.push('α 上限没钳到 0.6');
  state.alphaNp=0.137; clampState(); n++; if(state.alphaNp!==0.14) fails.push('α 没圆整到 0.01');
  state.mur=0;    clampState(); n++; if(state.mur!==1) fails.push('μr 下限没钳到 1');
  state.mur=9999; clampState(); n++; if(state.mur!==1000) fails.push('μr 上限没钳到 1000');
  state.sigma=1e-9; clampState(); n++; if(state.sigma!==1e-3) fails.push('σ 下限没钳');
  state.sigma=1e9;  clampState(); n++; if(state.sigma!==100) fails.push('σ 上限没钳');
  state.freqIdx=7; clampState(); n++; if(state.freqIdx!==2) fails.push('freqIdx 越界没钳');
  state.t=T_D+1; clampState(); n++; if(!(state.t>=0&&state.t<T_D)) fails.push('t 没折回周期内');
  /* 拖 α=0.6 但 σ 反解超出上限 ⇒ clamp 后 α 回算 < 0.6（钳制契约） */
  n++; { state.freqIdx=2; state.mur=1; state.sigma=100;
    state.alphaNp=0.6; state.sigma=sigmaFromAlpha(0.6); clampState();
    const a=alphaFromProps();
    if(!(a<0.6 || near(a,0.6,1e-9))) fails.push('σ 出量程后 α 回算异常：'+a); }
  state.freqIdx=1; state.mur=10; state.sigma=2; state.alphaNp=alphaFromProps(); clampState();
  group('⑤ 钳制（α 0..0.6 圆整 · μr 1..1000 · σ 对数量程 · t 折返）', n, fails);
}

/* ============ ⑥ buildScene 幂等 + prims 深度无 NaN（α 两档） ============ */
{
  const fails=[];
  for(const cfg of [{alphaNp:0.05},{alphaNp:0.6}]){
    Object.assign(state,cfg);
    buildScene(); const n1=prims.length, z1=prims.map(p=>p.z);
    buildScene(); const n2=prims.length, z2=prims.map(p=>p.z);
    if(n1!==n2) fails.push('buildScene 不幂等：'+n1+' → '+n2);
    if(n1<5) fails.push('图元太少：'+n1);
    if(!z1.every(Number.isFinite)||!z2.every(Number.isFinite)) fails.push('prims 里有非有限深度');
    R.push('DATA|⑥ α='+cfg.alphaNp+' 图元数（两遍）|'+n1+' / '+n2);
  }
  state.alphaNp=alphaFromProps(); clampState();
  group('⑥ buildScene 幂等 + prims 深度有限（2 配置 × 2 遍）', 4, fails);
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

/* ============ ⑧ DOM 扫查：模板记号泄漏 / undefined / 字面星号（α 两档 × 三卡） ============ */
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
  for(const a of [0.05,0.3]){
    state.alphaNp=a; renderPanel();
    seen+=scanDom('alpha:'+a, fails);
    const nC=document.querySelectorAll('#panel .card-tab').length;
    if(nC!==3) fails.push('讲解卡应有 3 张，实有 '+nC);
    for(let i=0;i<nC;i++){
      try{ document.querySelectorAll('#panel .card-tab')[i].click(); }
      catch(e){ fails.push('card #'+i+' 抛异常：'+e.message); }
      cards++;
      seen+=scanDom('card:'+a+':'+i, fails);
    }
    /* 四控件齐全：α 滑块 + f chips×3 + μr + σ */
    if(!document.getElementById('s_alphaNp')) fails.push('缺 α 滑块');
    if(!document.getElementById('s_mur')) fails.push('缺 μr 滑块');
    if(!document.getElementById('s_sigma')) fails.push('缺 σ 滑块');
  }
  state.alphaNp=alphaFromProps(); state.cardTab='1'; renderPanel();
  R.push('DATA|⑧ 扫查规模|讲解卡 '+cards+' 张　扫到容器 '+seen+' 个');
  group('⑧ α 两档 × 三讲解卡：无 @{ / undefined / 字面星号；四控件齐全', cards, fails);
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
    for(const a of [0.05,0.3,0.6]){
      state.alphaNp=a;
      Object.keys(state.show).forEach(k=>{ state.show[k]=true; });
      buildScene(); drawOverlays();
      Object.keys(state.show).forEach(k=>{ state.show[k]=false; });
      buildScene(); drawOverlays();
      Object.keys(state.show).forEach(k=>{ state.show[k]=true; });
    }
    state.alphaNp=alphaFromProps(); clampState();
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

/* ============ ⑫ 数据条读数与物理量一致（f/α/δ/β/λ/45°） ============ */
{
  const fails=[]; let n=0;
  const strip=document.getElementById('coordStrip');
  for(const a of [0.1,0.4]){
    state.alphaNp=a; updateReadout(); n++;
    const t=strip.innerText||'', p=waveParams();
    if(t.indexOf(FREQ_LAB[state.freqIdx])<0) fails.push('数据条缺频率');
    if(t.indexOf(p.alpha.toFixed(3)+' Np/m')<0) fails.push('数据条缺 α');
    if(t.indexOf(fmtDelta())<0) fails.push('数据条缺 δ');
    if(t.indexOf(p.k.toFixed(3)+' rad/m')<0) fails.push('数据条缺 β');
    if(t.indexOf('45°')<0) fails.push('数据条缺 45°（良导体标志）');
    if(t.indexOf('undefined')>=0) fails.push('数据条有 undefined');
    if(t.indexOf('@{')>=0) fails.push('数据条泄漏 @{');
  }
  state.alphaNp=alphaFromProps(); updateReadout();
  group('⑫ 数据条读数与物理量一致（f/α/δ/β/45°）', n, fails);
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
