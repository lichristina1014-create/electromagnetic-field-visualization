/* 5.1 变化的磁场激发电场（电磁炉）—— 页面内自检
   跑法：bash tests/run_suite.sh 5.1-faraday-induction.htm \
         "typeof state!=='undefined' && typeof buildScene==='function'" \
         tests/5.1-faraday/chk51.js tests/5.1-faraday/vis51.js
   ★ v2（电磁炉版）改动：R_B/rLoop/ringI → R_COIL/rPot/材料；f 由 Hz 级改为 1~40 kHz；
     t 的定义域由 1/f 改为固定视觉周期 T_VIS=1 s。 */
(async()=>{
const R=[];
const ok=(n,c,extra)=>R.push((c?'PASS|':'FAIL|')+n+'|'+(extra==null?'':extra));
function group(name,n,fails){ R.push((fails.length?'FAIL|':'PASS|')+name+'|'+(n-fails.length)+'/'+n+(fails.length?('  ✗ '+fails.slice(0,3).join(' ; ')):'')); }
const near=(a,b,eps)=>{ eps=(eps==null?1e-9:eps); return Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b)); };
const NOM=()=>{ state.B0=B_NOM; state.fHz=F_NOM; state.rPot=R_POT; state.mat='steel'; state.heating=true; state.t=0; };

/* ============ ① 感应电场解析式：区内 ∝r / 区外 ∝1/r / 界面连续 ============ */
{
  const fails=[]; let n=0;
  NOM();
  for(const t of [periodT()*0.13, periodT()*0.40, periodT()*0.75]){
    n++; { const r=R_COIL*0.5, E=EiAt(r,t), w=-0.5*r*dBdt(t);
      if(!near(E,w,1e-12)) fails.push('区内 E_i 错 @t='+t); }
    n++; { const r=R_COIL*2.2, E=EiAt(r,t), w=-0.5*R_COIL*R_COIL/r*dBdt(t);
      if(!near(E,w,1e-12)) fails.push('区外 E_i 错 @t='+t); }
    n++; { const a=EiAt(R_COIL-1e-9,t), b=EiAt(R_COIL+1e-9,t);
      if(!near(a,b,1e-6)) fails.push('界面不连续 @t='+t); }
  }
  n++; if(!near(EiAt(0.04,0.13), 2*EiAt(0.02,0.13), 1e-12)) fails.push('区内 E_i 不 ∝ r');
  n++; if(!near(EiAt(0.30,0.13), EiAt(0.15,0.13)*0.5, 1e-3)) fails.push('区外 E_i 不 ∝ 1/r');
  state.t=0;
  group('① E_i 解析式（区内∝r / 区外∝1/r / 界面连续）', n, fails);
}

/* ============ ② 法拉第定律：ℰ = −dΦ/dt（数值微分对账） ============ */
{
  const fails=[]; let n=0;
  NOM();
  /* ⚠️ 本页时间被慢放：t 是**视觉时间**，真实时间 = t/slowX()
     ⇒ dΦ/dt(真实) = dΦ/dt(视觉) × slowX()。这条关系本身就是标定的自检。 */
  R.push('DATA|② 慢放倍数 slowX|'+slowX().toFixed(0)+'（f='+(state.fHz/1000).toFixed(1)+' kHz × 视觉周期 '+periodT()+' s）');
  for(const r of [0.03, 0.085, 0.11]){
    for(const t of [periodT()*0.10, periodT()*0.31, periodT()*0.60]){
      n++; const hh=1e-6;
      const dPhiVis=(fluxAt(r,t+hh)-fluxAt(r,t-hh))/(2*hh);
      if(!near(emfAt(r,t), -dPhiVis*slowX(), 1e-6)) fails.push('ℰ≠−dΦ/dt @r='+r+',t='+t);
    }
  }
  n++; if(!near(emfAt(0.04,0.13)/emfAt(0.02,0.13), 4, 1e-9)) fails.push('区内 ℰ 不 ∝ r²');
  n++; if(!near(emfAt(0.30,0.13), emfAt(0.10,0.13), 1e-12)) fails.push('r>R_COIL 后 ℰ 应饱和');
  group('② 法拉第定律（ℰ=−dΦ/dt / 区内∝r² / 超出线圈饱和）', n, fails);
}

/* ============ ③ 楞次定律方向：dB/dt>0 ⇒ E_φ<0（俯视顺时针） ============ */
{
  const fails=[]; let n=0;
  NOM();
  const P=periodT();
  n++; state.t=P*0.10; if(!(dBdt(state.t)>0 && EiAt(0.05,state.t)<0)) fails.push('dB/dt>0 时 E_φ 应<0');
  n++; state.t=P*0.62; if(!(dBdt(state.t)<0 && EiAt(0.05,state.t)>0)) fails.push('dB/dt<0 时 E_φ 应>0');
  n++; if(!(Math.sign(emfAt(0.10,P*0.10))===-Math.sign(dBdt(P*0.10)))) fails.push('ℰ 与 dB/dt 不反号');
  /* ★ 波形条能看懂的关键：B 峰值处 dB/dt=0，B 过零处 dB/dt 最大（错开 1/4 周期） */
  n++; if(!near(Bt(P/4), state.B0, 1e-9)) fails.push('B 峰值应出现在 t=T/4');
  n++; if(!near(dBdt(P/4), 0, 1e-9)) fails.push('B 峰值处 dB/dt 应为 0');
  n++; if(!near(Bt(0), 0, 1e-9)) fails.push('B 应在 t=0 过零');
  n++; if(!(Math.abs(dBdt(0))>0.99*state.B0*OM())) fails.push('B 过零处 dB/dt 应取最大值');
  n++; state.t=0;
  group('③ 楞次方向（E_φ 与 dB/dt 反号 · B 与 dB/dt 错开 1/4 周期）', n, fails);
}

/* ============ ④ 钳制 + f / B₀ 对 ℰ 的影响方向 ============ */
{
  const fails=[]; let n=0;
  state.B0=0; clampState();   n++; if(state.B0!==B0_RANGE[0]) fails.push('B0 下限没钳到 '+B0_RANGE[0]);
  state.B0=9; clampState();   n++; if(state.B0!==B0_RANGE[1]) fails.push('B0 上限没钳');
  state.fHz=10; clampState(); n++; if(state.fHz!==F_RANGE[0]) fails.push('f 下限没钳');
  state.fHz=9e9; clampState();n++; if(state.fHz!==F_RANGE[1]) fails.push('f 上限没钳');
  state.rPot=0; clampState(); n++; if(state.rPot!==R_POT_RANGE[0]) fails.push('rPot 下限没钳');
  state.t=-1; clampState();   n++; if(state.t<0||state.t>=periodT()) fails.push('t 没折回视觉周期');
  NOM();
  const e1=Math.abs(emfAt(0.07,0));
  state.fHz=F_NOM*2; const e2=Math.abs(emfAt(0.07,0));
  n++; if(!near(e2/e1,2,1e-9)) fails.push('f 加倍 ℰ 峰值应加倍');
  state.fHz=F_NOM; state.B0=B_NOM*2; const e3=Math.abs(emfAt(0.07,0));
  n++; if(!near(e3/e1,2,1e-9)) fails.push('B₀ 加倍 ℰ 峰值应加倍');
  NOM();
  n++; if(!near(Math.abs(emfAt(R_POT,periodT()/4)), Math.abs(emfAt(R_COIL,periodT()/4)), 1e-12)) fails.push('锅底大于线圈时 ℰ 应饱和');
  n++; if(!near(Math.abs(emfAt(R_COIL*0.5,periodT()/4)), Math.abs(emfAt(R_COIL,periodT()/4))/4, 1e-9)) fails.push('锅底小于线圈时 ℰ 应 ∝ r²');
  group('④ 钳制 + f/B₀ 对 ℰ 的影响 + 锅径与线圈的饱和关系', n, fails);
}

/* ============ ⑤ 功率：标称点 1800 W + f²/B₀²/R⁴/κ 标度律 ============ */
{
  const fails=[]; let n=0;
  NOM();
  n++; if(!near(potPower(), P_NOM, 1e-12)) fails.push('标称点功率应为 '+P_NOM+' W，实为 '+potPower());
  state.fHz=F_NOM*2; n++; if(!near(potPower()/P_NOM, 4, 1e-9)) fails.push('P 不 ∝ f²');
  NOM(); state.B0=B_NOM*2; n++; if(!near(potPower()/P_NOM, 4, 1e-9)) fails.push('P 不 ∝ B₀²');
  NOM(); state.rPot=R_COIL*0.5; n++; if(!near(potPower()/P_NOM, Math.pow(0.5,4), 1e-9)) fails.push('锅径小于线圈时 P 不 ∝ r⁴');
  NOM(); state.rPot=R_POT; n++; if(!near(potPower(), P_NOM, 1e-12)) fails.push('锅底大于线圈时 P 应饱和');
  NOM(); state.mat='alu';   n++; if(!near(potPower(), P_NOM*0.35, 1e-9)) fails.push('铝锅应为铁的 0.35');
  NOM(); state.mat='glass'; n++; if(potPower()!==0) fails.push('玻璃锅功率应为 0');
  NOM(); state.heating=false; n++; if(potPower()!==0) fails.push('关火后功率应为 0');
  NOM();
  group('⑤ 功率标定与标度律（f² / B₀² / R⁴ / 材料 κ / 关火）', n, fails);
}

/* ============ ⑥ 温度：升温 → 稳态 ≈ 250 °C → 关火降温 ============ */
{
  const fails=[]; let n=0;
  NOM(); state.temp=T_AMB;
  const t0=state.temp; stepTemp(0.05);
  n++; if(!(state.temp>t0)) fails.push('通电后温度不升');
  for(let i=0;i<8000;i++) stepTemp(0.02);
  const tss=state.temp, want=T_AMB+P_NOM/H_A;
  n++; if(!near(tss, want, 0.02)) fails.push('稳态温度应 ≈'+want.toFixed(0)+' °C，实为 '+tss.toFixed(1));
  const th=state.temp; state.heating=false;
  for(let i=0;i<400;i++) stepTemp(0.05);
  n++; if(!(state.temp<th-20)) fails.push('关火后温度不降（'+th.toFixed(0)+' → '+state.temp.toFixed(0)+'）');
  n++; if(state.temp<T_AMB-1e-9) fails.push('温度跌破环境温度');
  NOM(); state.temp=T_AMB;
  group('⑥ 温度积分（升温 / 稳态 / 关火降温）', n, fails);
}

/* ============ ⑦ buildScene 幂等 + prims 深度无 NaN ============ */
{
  const fails=[];
  NOM();
  for(const t of [0, 0.31, 0.62]){
    state.t=t;
    buildScene(); const n1=prims.length, z1=prims.map(p=>p.z);
    buildScene(); const n2=prims.length, z2=prims.map(p=>p.z);
    if(n1!==n2) fails.push('buildScene 不幂等：'+n1+' → '+n2);
    if(n1<8) fails.push('图元太少：'+n1);
    if(!z1.every(Number.isFinite)||!z2.every(Number.isFinite)) fails.push('prims 里有非有限深度');
    R.push('DATA|⑦ t='+t+' 图元数（两遍）|'+n1+' / '+n2);
  }
  state.t=0;
  group('⑦ buildScene 幂等 + prims 深度有限', 6, fails);
}

/* ============ ⑧ state.show ↔ SHOW_ITEMS 逐字对齐 ============ */
{
  const fails=[]; let n=0;
  SHOW_ITEMS.forEach(it=>{ n++;
    if(typeof state.show[it.k]!=='boolean') fails.push('显示项 '+it.k+' 是 '+typeof state.show[it.k]); });
  Object.keys(state.show).forEach(k=>{ n++;
    if(!SHOW_ITEMS.some(it=>it.k===k)) fails.push('state.show.'+k+' 是死键'); });
  group('⑧ state.show 键 ↔ SHOW_ITEMS 对齐', n, fails);
}

/* ============ ⑨ DOM 扫查 ============ */
const CONT=['.frm','.ex-body','.ex-note','.card-body','#legend','.coord-strip','.cv-mode-tag',
            '.module-title','.sec-title','.slider-row','.readout-toggle','.card-tab','.sub-chips'];
{
  const fails=[]; let cards=0, seen=0;
  const scan=(tag)=>{
    CONT.forEach(sel=>{ document.querySelectorAll(sel).forEach(el=>{ seen++;
      const s=el.innerText||'';
      if(s.indexOf('@{')>=0) fails.push(tag+' '+sel+' 泄漏 @{ → '+s.slice(0,60));
      if(/(^|[^A-Za-z])undefined([^A-Za-z]|$)/.test(s)) fails.push(tag+' '+sel+' undefined');
      if(s.indexOf('**')>=0) fails.push(tag+' '+sel+' 字面星号'); }); });
  };
  scan('init');
  const nC=document.querySelectorAll('#panel .card-tab').length;
  if(nC!==3) fails.push('讲解卡应有 3 张，实有 '+nC);
  for(let i=0;i<nC;i++){ try{ document.querySelectorAll('#panel .card-tab')[i].click(); }catch(e){ fails.push('card '+i+' 抛异常'); } cards++; scan('card'+i); }
  document.querySelectorAll('#panel .chip').forEach(el=>{ const t=(el.innerText||'').trim();
    if(t==='undefined'||t==='') fails.push('按钮文本异常「'+t+'」'); });
  R.push('DATA|⑨ 扫查规模|讲解卡 '+cards+' 张　容器 '+seen+' 个');
  group('⑨ DOM 无 @{ / undefined / 字面星号', cards, fails);
}

/* ============ ⑩ 画布文本插桩扫查 ============ */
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
    NOM();
    for(const t of [0, 0.31, 0.62]){
      state.t=t;
      Object.keys(state.show).forEach(k=>{ state.show[k]=true; });
      buildScene(); drawOverlays();
      Object.keys(state.show).forEach(k=>{ state.show[k]=false; });
      buildScene(); drawOverlays();
      Object.keys(state.show).forEach(k=>{ state.show[k]=true; });
    }
    state.t=0;
  } finally { text=O.text; textScreen=O.textScreen; txt=O.txt; }
  R.push('DATA|⑩ 画布文本坏串|'+bad.length+(bad.length?('　例：'+bad.slice(0,4).join(' ‖ ')):''));
  ok('⑩ 画布文本无 undefined/NaN/字面星号', bad.length===0, bad.length+' 处');
}

/* ============ ⑪ 全页 id 唯一 ============ */
{
  const ids=Array.from(document.querySelectorAll('[id]')).map(e=>e.id);
  const dup=ids.filter((v,i)=>ids.indexOf(v)!==i);
  group('⑪ 全页 id 唯一', 1, dup.length?['重复 id：'+Array.from(new Set(dup)).join(', ')]:[]);
}

/* ============ ⑫ 显示开关守卫 + 数据条一致 ============ */
{
  const fails=[]; let n=0;
  const ks=Array.from(document.querySelectorAll('#panel .chip[data-k]'))
    .map(c=>c.dataset.k).filter(k=>SHOW_ITEMS.some(it=>it.k===k));
  if(ks.length!==SHOW_ITEMS.length) fails.push('显示开关数量不符：'+ks.length);
  ks.forEach(k=>{
    n++;
    const sel='#panel .chip[data-k="'+k+'"]';
    try{ document.querySelector(sel).click(); }catch(e){ fails.push('chip '+k+' 抛异常'); return; }
    if(SHOW_ITEMS.filter(it=>state.show[it.k]).length<1) fails.push('关掉 '+k+' 后一层不剩');
    const c2=document.querySelector(sel);
    if(c2 && !c2.classList.contains('on')){ try{ c2.click(); }catch(e){} }
  });
  Object.keys(state.show).forEach(k=>{ if(typeof state.show[k]==='boolean') state.show[k]=true; });
  buildScene();
  if(prims.length<8) fails.push('全开时图元只有 '+prims.length);
  n++; state.showReadout=true; updateReadout();
  const tt=document.getElementById('coordStrip').innerText||'';
  if(tt.indexOf(fmtEmf())<0) fails.push('数据条缺 ℰ 读数');
  if(tt.indexOf('undefined')>=0||tt.indexOf('@{')>=0) fails.push('数据条有坏串');
  group('⑫ 显示开关守卫 + 数据条读数一致', n, fails);
}

/* ============ ⑬ 播放 / 暂停 / 单步 / 关火 ============ */
{
  const fails=[]; let n=0;
  n++; state.playing=true; playPause(); if(state.playing) fails.push('没暂停');
  n++; playPause(); if(!state.playing) fails.push('没恢复');
  n++; { state.playing=false; const t0=state.t;
    document.querySelectorAll('#panel .chip').forEach(el=>{ if(/单步/.test(el.innerText||'')) el.click(); });
    if(state.playing) fails.push('单步后应保持暂停');
    if(state.t===t0&&t0===0) fails.push('单步没推进 t'); }
  n++; { const h0=state.heating;
    document.querySelectorAll('#panel .chip').forEach(el=>{ if(/关火|点火/.test(el.innerText||'')) el.click(); });
    if(state.heating===h0) fails.push('关火按钮没切换 heating'); }
  state.heating=true; state.t=0; state.playing=true;
  group('⑬ 播放 / 单步 / 关火', n, fails);
}

/* ============ ⑭ 画布与数据条布局 ============ */
{
  const fails=[]; let n=0;
  const cv=document.getElementById('cv').getBoundingClientRect();
  const card=document.getElementById('cv').closest('.canvas-card').getBoundingClientRect();
  const strip=document.getElementById('coordStrip').getBoundingClientRect();
  n++; if(cv.width<200||cv.height<200) fails.push('画布太小');
  n++; if(Math.abs(cv.bottom+strip.height-card.bottom)>1.5) fails.push('数据条底边不齐');
  n++; if(strip.height<1) fails.push('数据条高 0');
  n++; if(cv.right>card.right+1) fails.push('画布越出卡片');
  n++; if(cv.height<WAVE_H+240) fails.push('画布太矮，波形条会压住场景');
  group('⑭ 画布未被裁、数据条在卡片内', n, fails);
}

/* ============ ⑯ 播放速度三档（初版固定 1 s 被投诉"晃瞎眼"） ============ */
{
  const fails=[]; let n=0;
  const near2=(a,b,eps)=>{eps=eps==null?1e-9:eps; return Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b));};
  state.playing=false; setSpeed(TV_SPEEDS.normal); state.t=0;
  n++; if(!near2(periodT(),3.0)) fails.push('默认视觉周期应为 3 s，实为 '+periodT());
  /* 三档都要：周期对、相位周期对、慢放倍数 = f·tv（读数不许是死值） */
  for(const k of Object.keys(TV_SPEEDS)){
    const tv=TV_SPEEDS[k];
    n++; setSpeed(tv);
    if(!near2(periodT(),tv)) fails.push(k+' 档周期 '+periodT()+' ≠ '+tv);
    n++; if(!near2(slowX(), state.fHz*tv, 1e-12)) fails.push(k+' 档 slowX='+slowX()+' ≠ f·tv');
    n++; { const TH0=Math.abs(TH(0)); const THp=Math.abs(TH(tv)%(2*Math.PI));
           if(TH0>1e-12||THp>1e-9) fails.push(k+' 档 TH 不是以 tv 为周期（TH(tv)='+THp+'）'); }
    n++; { const mid=TH(tv/2); if(Math.abs(Math.abs(mid)-Math.PI)>1e-9) fails.push(k+' 档 TH(tv/2) 应为 π'); }
  }
  /* 切档必须**保持相位**（画面不跳，只改跑多快） */
  n++; { setSpeed(TV_SPEEDS.normal); state.t=periodT()*0.25;
         const ph0=state.t/periodT(); setSpeed(TV_SPEEDS.slow);
         if(!near2(state.t/periodT(), ph0, 1e-9)) fails.push('切档没保住相位'); }
  /* tv 被塞成 0/负数 ⇒ clampState 必须兜回默认（否则 TH 除零 ⇒ 整页 NaN） */
  n++; { state.tv=0; clampState(); if(!near2(state.tv, T_VIS)) fails.push('tv=0 没兜回默认'); }
  n++; { state.tv=-5; clampState(); if(!(state.tv>0)) fails.push('tv 负数没兜回'); }
  /* UI：t 滑块的 max 必须跟着档位重建（否则慢档只能在 3 s 内拖） */
  n++; { setSpeed(TV_SPEEDS.slow); renderPanel(); updateAll();
         const el=document.getElementById('s_t');
         if(!el) fails.push('找不到 t 滑块');
         else if(!near2(parseFloat(el.max), TV_SPEEDS.slow)) fails.push('慢档 t 滑块 max='+el.max+' ≠ '+TV_SPEEDS.slow); }
  /* 单步 = 周期的 1/12 */
  n++; { setSpeed(TV_SPEEDS.slow); state.t=0; state.playing=false;
         document.querySelectorAll('#panel .chip').forEach(el2=>{ if(/单步/.test(el2.innerText||'')) el2.click(); });
         if(!near2(state.t, TV_SPEEDS.slow/12, 1e-6)) fails.push('单步应推进 tv/12，实为 '+state.t); }
  setSpeed(TV_SPEEDS.normal); state.t=0; renderPanel(); updateAll();
  group('⑯ 播放速度三档（周期 / 慢放倍数 / 相位保持 / 兜底 / 滑块 max / 单步）', n, fails);
  R.push('DATA|⑯ 速度档位|慢 '+TV_SPEEDS.slow+' s｜正常 '+TV_SPEEDS.normal+' s｜快 '+TV_SPEEDS.fast+' s'+
    '（默认 '+T_VIS+' s ⇒ 25 kHz 时慢放 ×'+Math.round(25000*T_VIS/1000)+'k）');
}

/* ============ ⑮ tick 主循环真的在跑（播放推进 t / 涡流 / 温度） ============ */
const tickCheck=()=>new Promise(res=>{
  state.playing=true; state.heating=true; state.temp=T_AMB;
  const t0=state.t, w0=Date.now();
  const poll=()=>{
    if(state.t!==t0){
      const moved=(state.temp>T_AMB+1e-6);
      state.playing=false;
      setTimeout(()=>{
        R.push((moved?'PASS|':'FAIL|')+'⑮ tick 主循环在跑（t '+t0.toFixed(2)+'→'+state.t.toFixed(2)+'，温度 '+
          state.temp.toFixed(1)+' °C）|');
        state.playing=true;
        res(R.join('\n')+'\nDONE');
      },200);
      return;
    }
    if(Date.now()-w0>6000){
      R.push('FAIL|⑮ tick 主循环在跑|6 s 内 t 没推进 ⇒ rAF 停摆');
      res(R.join('\n')+'\nDONE'); return;
    }
    setTimeout(poll,80);
  };
  poll();
});

return tickCheck();
})()
