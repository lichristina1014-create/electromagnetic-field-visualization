/* ============================================================================
   5.1 变化的磁场激发电场 —— 页面专属（一）：场景装配 / 信息卡 / 波形条 / 面板上半
   ★ 工程载体 = 电磁炉：线圈 → 交变磁通穿过锅底 → 涡流 → 焦耳热
   ⚠️ 所有进画布的串都必须走 parseRich()，所有进 DOM 的串都必须走 richHTML()。
   ============================================================================ */

/* ---------- 画布小卡助手 ---------- */
function txt(x,y,str,o={}){
  ctx.save();
  const lo=richLayout(ctx,parseRich(str),o.size||12,!!o.bold);
  richDraw(ctx,lo,x,y,o.align||'left',o.color||C.ink);
  ctx.restore();
}
function rrPath(x,y,w,h,r){
  ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x+r,y+h);
  ctx.lineTo(x,y+h-r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
}
function crd(x,y,w,h){
  ctx.save(); ctx.shadowColor='rgba(30,60,80,.10)'; ctx.shadowBlur=8; ctx.shadowOffsetY=2;
  rrPath(x,y,w,h,10); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.fill(); ctx.restore();
  ctx.save(); rrPath(x,y,w,h,10); ctx.strokeStyle='#DCE6EB'; ctx.lineWidth=1; ctx.stroke(); ctx.restore();
}
const ZL = 1e4+40;
const B_HEX   = '#0F9ED5';         /* 磁场 B（蓝） */
const EI_HEX  = '#D04A3A';         /* 感应电场场线（红） */
const EIAR_HEX= '#8E2418';         /* 涡流箭头（深绛红，压在发热色上仍清楚） */
const COIL_HEX= '#E97132';         /* 线圈（橙） */
const POT_HEX = '#7E8F9C';         /* 锅底金属（灰） */
const HOT_HEX = '#D9452A';         /* 发热色 */
/* 播放速度三档的显示名（值来自 phys.js 的 TV_SPEEDS，禁止在这里另写数值） */
const SPD_NAME = { slow:'慢 6 s', normal:'正常 3 s', fast:'快 1.5 s' };

/* 圆上的点（带 z，保证 .d 不是 NaN） */
function ringPts(r,z,n=N_RING_PTS){
  const a=[]; for(let i=0;i<=n;i++){ const t=2*Math.PI*i/n; a.push(pt(r*Math.cos(t),r*Math.sin(t),z)); }
  return a;
}

/* ══════════════════════════ 右上角信息卡 ══════════════════════════ */
function infoCard(title,rows,h){
  const x0=CARD_X(), y0=CARD_Y, w=CARD_W;
  crd(x0,y0,w,h);
  txt(x0+12,y0+15,title,{size:11.5,bold:true,color:'#1F3D4C'});
  rows.forEach((r,i)=>{
    const y=y0+38+i*19;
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
/* 线圈：锅底下方的三圈螺旋（世界 z<0） */
function drawCoil(){
  if(!state.show.coil) return;
  const rings=[[0.55,0.58],[0.78,0.74],[1.00,0.95]];
  for(const [f,a] of rings)
    curve(ringPts(R_COIL*f,-0.050,64), {color:COIL_HEX,w:2.6,alpha:a,z:-0.052});
}
/* 锅底：半径 rPot 的金属圆盘（z=0） */
function drawPot(){
  poly(ringPts(state.rPot,0,84), {fill:'#DDE7EC',stroke:POT_HEX,w:1.4,fillAlpha:0.62,strokeAlpha:0.95,z:0});
  /* 锅底边缘一圈厚边，强调"这是块金属板" */
  curve(ringPts(state.rPot,0,84), {color:'#FFFFFF',w:1.0,alpha:0.55,z:0.0004});
}
/* 发热着色：温度越高越红（叠在盘面上） */
function drawHeat(){
  if(!state.show.heat) return;
  const f=(state.temp-T_AMB)/(T_MAX-T_AMB);
  if(f<=0.02) return;
  poly(ringPts(state.rPot*0.99,0.0008,84),
       {fill:HOT_HEX,fillAlpha:0.02+0.30*f,stroke:false,z:0.0008});
}
/* 涡流：盘面内的同心环 + 切向箭头（方向随 dB/dt 掉头） */
const EDDY_F=[0.26,0.48,0.70,0.92];
function drawEddy(){
  if(!state.show.eddy) return;
  const t=state.t;
  for(const f of EDDY_F){
    const r=state.rPot*f;
    const E=EiAt(r,t);
    curve(ringPts(r,0.0022,72), {color:'#B03A2C',w:1.6,alpha:0.52,z:0.0020});
    const len=clampLen(Math.abs(E)*LE,0,LE_MAX);
    if(len<LE_MIN) continue;
    const sgn=Math.sign(E);
    const nA=Math.max(4,Math.round(4+r/0.08));
    for(let k=0;k<nA;k++){
      const a0=2*Math.PI*k/nA;
      /* ★ 用 5 段折线逼近圆弧：直弦在 30° 跨度上会明显偏离切线，
         投影到斜视椭圆里就成了"斜穿"的乱箭头（上一版实测） */
      const da=sgn*Math.min(0.62,Math.max(0.24,len/r));
      const pts=[];
      for(let i=0;i<=5;i++){ const a=a0+da*i/5; pts.push(pt(r*Math.cos(a),r*Math.sin(a),0.0022)); }
      curve(pts,{color:EIAR_HEX,w:2.2,alpha:0.95,z:0.0022,arrowEnd:true});
    }
  }
}
/* 磁场：5 根垂直盘面的箭头，B>0 在上、B<0 在下（长度 ∝ |B|） */
function drawBField(){
  if(!state.show.bfield) return;
  const B=Bt(state.t);
  const a=Math.abs(B)/B0_RANGE[1];
  if(a<0.004) return;
  const h=0.018+0.085*a;
  const R=state.rPot*0.55;
  const P=[[0,0],[R,0],[-R,0],[0,R],[0,-R]];
  for(const [x,y] of P){
    if(B>=0) arrow(pt(x,y,0.006), pt(x,y,0.006+h), {color:B_HEX,w:2.0,alpha:0.42+0.5*Math.min(1,a*2.0),headScale:0.9,z:0.006+h});
    else     arrow(pt(x,y,-0.006), pt(x,y,-0.006-h), {color:B_HEX,w:2.0,alpha:0.42+0.5*Math.min(1,a*2.0),headScale:0.9,z:-0.006-h});
  }
  text(pt(0,state.rPot*0.02,0.105), '@{B}(t)', {color:B_HEX,size:12.5,bold:true,align:'center',dy:-4,z:ZL});
}
/* 场景短标签（长说明一律交给屏幕固定位置，避免随相机乱跑） */
function drawLabels(){
  text(pt(state.rPot,0,0), '锅底', {color:'#5F7482',size:11,dx:12,dy:2,z:ZL});
  /* 线圈藏在锅底下方，屏幕上只有下缘露出来 ⇒ 标签锚到"屏幕最下方那一点"附近 */
  text(pt(R_COIL*0.52,-R_COIL*0.85,-0.050), '线圈', {color:COIL_HEX,size:11,bold:true,dx:6,dy:14,z:ZL});
}

/* ══════════════════════════ 场景装配 ══════════════════════════ */
function buildScene(){
  prims=[];                     /* ★ 第一句必须是 prims=[] */
  drawCoil();
  drawPot();
  drawHeat();
  drawEddy();
  drawBField();
  drawLabels();
}

/* ══════════ 信息卡内容 ══════════ */
function fmtEmf(){ const e=emfAt(rEff(),state.t); return (Math.abs(e)<10?e.toFixed(2):e.toFixed(1))+' V'; }
function currentCard(){
  const B=Bt(state.t), dB=dBdt(state.t), up=dB>=0;
  return ['电磁炉：变化的磁场加热锅底',[
    ['@{B}(t)', (B*1000).toFixed(1)+' mT', B_HEX],
    ['dB/dt', (dB>=0?'+':'')+dB.toFixed(0)+' T/s'],
    ['ℰ = −dΦ/dt', fmtEmf(), '#B85A1E'],
    ['加热功率 P', potPower().toFixed(0)+' W', '#B85A1E'],
    ['锅底温度', state.temp.toFixed(0)+' °C', state.temp>150?'#C0392B':'#2E7D32'],
    ['§ 此刻'],
    ['§', up?'Φ 在增大 → 涡流顺时针阻碍':'Φ 在减小 → 涡流逆时针维持', up?'#C0392B':'#156082'],
    ['慢放倍数', '×'+Math.round(slowX()).toLocaleString()],
  ], 38+8*19+8];
}

/* ══════════ 左上角"增减徽标"：把 dΦ/dt 的符号变成一眼可见的结论 ══════════ */
function drawBadge(){
  const dB=dBdt(state.t);
  const up=dB>=0;
  const hex=up?'#C0392B':'#156082';
  const bg =up?'rgba(252,235,235,.96)':'rgba(230,241,251,.96)';
  const x=14,y=52,w=248,h=76;
  ctx.save(); ctx.shadowColor='rgba(30,60,80,.10)'; ctx.shadowBlur=8; ctx.shadowOffsetY=2;
  rrPath(x,y,w,h,10); ctx.fillStyle=bg; ctx.fill(); ctx.restore();
  ctx.save(); rrPath(x,y,w,h,10); ctx.strokeStyle=hexA(hex,.35); ctx.lineWidth=1; ctx.stroke(); ctx.restore();
  txt(x+12,y+24, up?'Φ ↑ 磁通在增大':'Φ ↓ 磁通在减小', {size:16,bold:true,color:hex});
  txt(x+12,y+45, 'dB/dt = '+(dB>=0?'+':'')+dB.toFixed(0)+' T/s', {size:11.5,color:'#5F7482'});
  txt(x+12,y+63, up?'涡流顺时针（俯视）阻碍它':'涡流逆时针（俯视）维持它', {size:11.5,color:hex});
}

/* ══════════ 底部波形条：把"来回"摊平成看得见的曲线 ══════════ */
const WAVE_H=104;
function waveRect(){ return {x:14, y:H-WAVE_H-12, w:W-28, h:WAVE_H}; }
function drawWave(){
  if(!state.show.wave) return;
  const {x,y,w,h}=waveRect();
  crd(x,y,w,h);
  const P=periodT();              /* 视觉周期（可切档）⇒ 波形条永远正好画 1 个周期 */
  const x0=x+12, x1=x+w-12;
  const yt=y+28, yb=y+h-20, zero=(yt+yb)/2, amp=(yb-yt)/2*0.98;

  /* P(t) ∝ (dB/dt)² 的填充带（永远 ≥0、频率是 B 的两倍） */
  const NP=90;
  ctx.save(); ctx.beginPath(); ctx.moveTo(x0,zero);
  for(let i=0;i<=NP;i++){
    const tt=i/NP*P, px=x0+(x1-x0)*i/NP;
    const c=Math.cos(TH(tt));
    ctx.lineTo(px, zero-amp*0.62*Math.tanh(1.6*c*c));
  }
  ctx.lineTo(x1,zero); ctx.closePath();
  ctx.globalAlpha=0.22; ctx.fillStyle=HOT_HEX; ctx.fill(); ctx.restore();

  /* B(t) / ℰ(t)：各自按参考幅值归一化（tanh 软压缩，避免削顶） */
  const drawCurve=(fn,color,wid)=>{
    ctx.save(); ctx.beginPath();
    for(let i=0;i<=NP;i++){
      const tt=i/NP*P, px=x0+(x1-x0)*i/NP;
      ctx.lineTo(px, zero-amp*fn(tt));
    }
    ctx.strokeStyle=color; ctx.lineWidth=wid; ctx.lineJoin='round'; ctx.stroke(); ctx.restore();
  };
  drawCurve(tt=>Math.tanh(Bt(tt)/(B0_RANGE[1]*0.42)), B_HEX, 1.9);
  drawCurve(tt=>Math.tanh(emfAt(rEff(),tt)/55), EI_HEX, 1.9);

  /* 零线 + 游标 */
  ctx.save();
  ctx.strokeStyle='#C9D6DD'; ctx.lineWidth=0.8;
  ctx.beginPath(); ctx.moveTo(x0,zero); ctx.lineTo(x1,zero); ctx.stroke();
  const cx=x0+(x1-x0)*(state.t/P);
  ctx.strokeStyle='#7A8F9B'; ctx.setLineDash([3,3]);
  ctx.beginPath(); ctx.moveTo(cx,yt-4); ctx.lineTo(cx,yb+2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(cx, zero-amp*Math.tanh(Bt(state.t)/(B0_RANGE[1]*0.42)),2.8,0,7);
  ctx.fillStyle=B_HEX; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, zero-amp*Math.tanh(emfAt(rEff(),state.t)/55),2.8,0,7);
  ctx.fillStyle=EI_RED_DOT; ctx.fill();
  ctx.restore();

  /* 文字 */
  txt(x0, y+15, '@{B}(t)', {size:11,bold:true,color:B_HEX});
  txt(x0+52, y+15, 'ℰ = −dΦ/dt', {size:11,bold:true,color:EI_HEX});
  txt(x0+150, y+15, 'P ∝ (dB/dt)²', {size:11,color:'#B85A1E'});
  txt(x1, y+15, '一个视觉周期 = 真实 1/'+(state.fHz/1000).toFixed(0)+' ms', {size:10.5,color:'#7A8F9B',align:'right'});
  txt(x1, y+h-6, 't →', {size:10.5,color:'#A6B6C0',align:'right'});
}
const EI_RED_DOT='#D04A3A';

function drawOverlays(){
  drawWave();
  const c=currentCard(); infoCard(c[0],c[1],c[2]);
  drawBadge();
}

/* ══════════════════════════ 面板底部结论条 ══════════════════════════ */
function subNote(){
  return '线圈通高频交流 ⇒ 锅底处 @{B}(t) 正弦变化 ⇒ 金属里被激发出<b>涡旋感应电场 @{E}_i</b>'+
    '（红环，切向）。<b>它不需要导线</b>：锅底没有回路，电子照样被推着绕圈 —— 这就是涡流。<br>'+
    '🔑 方向看楞次：涡流的效果总是<b>阻碍磁通的变化</b>（dB/dt 变号时红环整体掉头）。';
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
  {k:'bfield',t:'磁场 @{B}'},{k:'eddy',t:'涡流环'},{k:'coil',t:'线圈'},
  {k:'heat',t:'发热着色'},{k:'wave',t:'波形条'},
];
function mkRange(sec,d){
  const r=h('<div class="slider-row'+(d.wide?' w':'')+'"><label style="width:'+(d.lw||62)+'px;white-space:nowrap">'+richHTML(d.label)+'</label>'+
    '<input type="range" id="s_'+d.k+'" min="'+d.min+'" max="'+d.max+'" step="'+d.step+'" value="'+d.get()+'">'+
    '<span class="val" id="v_'+d.k+'" style="width:74px;white-space:nowrap">'+d.fmt(d.get())+'</span></div>');
  const inp=r.querySelector('input');
  inp.oninput=()=>{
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
    const othersOn=SHOW_ITEMS.some(it=>it.k!==k && state.show[it.k]);
    if(!next && !othersOn){ toastMsg('至少保留一层显示'); return; }
    state.show[k]=next; needsRender=true; renderPanel();
  });
  sec.appendChild(h('<div class="ex-note" style="margin-top:7px">'+richHTML(subNote())+'</div>'));
}
const SLIDER_FMT={
  B0:v=>v.toFixed(1)+' mT', fHz:v=>fLabel(v), rPot:v=>(v*2).toFixed(0)+' mm',
  t:v=>v.toFixed(2)+' s',
};
function fLabel(v){ const f=1000*Math.pow(40,Math.max(0,Math.min(100,v))/100);
  return f>=1000?(f/1000).toFixed(1)+' kHz':f.toFixed(0)+' Hz'; }
function syncSliders(){
  const set=(k,v)=>{ const s=document.getElementById('s_'+k); if(s) s.value=v;
    const e=document.getElementById('v_'+k); if(e) e.textContent=SLIDER_FMT[k]?SLIDER_FMT[k](v):String(v); };
  set('B0',state.B0*1000);
  set('fHz',100*Math.log(state.fHz/1000)/Math.log(40));
  set('rPot',state.rPot*1000);
  set('t',state.t);
}
function renderSliders(sec){
  sec.innerHTML='';
  sec.appendChild(h('<div class="slider-group-label">磁场与锅具</div>'));
  mkRange(sec,{k:'B0',label:'磁场幅值 B₀',lw:96,wide:true,min:5,max:30,step:0.5,
    get:()=>state.B0*1000,set:v=>{state.B0=v/1000; return clampState().B0*1000;},fmt:v=>v.toFixed(1)+' mT'});
  mkRange(sec,{k:'fHz',label:'频率 f',lw:96,wide:true,min:0,max:100,step:0.5,
    get:()=>100*Math.log(state.fHz/1000)/Math.log(40),
    set:v=>{ state.fHz=1000*Math.pow(40,Math.max(0,Math.min(100,v))/100); clampState();
             return 100*Math.log(state.fHz/1000)/Math.log(40); },
    fmt:v=>fLabel(v)});
  mkRange(sec,{k:'rPot',label:'锅底直径',lw:96,wide:true,min:55,max:118,step:1,
    get:()=>state.rPot*1000,set:v=>{state.rPot=v/1000; return clampState().rPot*1000;},fmt:v=>(v*2).toFixed(0)+' mm'});

  sec.appendChild(h('<div class="slider-group-label g" style="margin-top:10px">锅具材料（等效耦合系数 κ）</div>'));
  const box=h('<div class="sub-chips"></div>').firstChild;
  Object.keys(MATS).forEach(k=>{
    const b=h('<button class="chip'+(state.mat===k?' on':'')+'" data-mat="'+k+'">'+richHTML(MATS[k].name)+'</button>').firstChild;
    b.onclick=()=>{ state.mat=k; state.temp=T_AMB; renderPanel(); needsRender=true; };
    box.appendChild(b);
  });
  sec.appendChild(box);
  sec.appendChild(h('<div class="ex-note" style="margin-top:6px">'+richHTML(MATS[state.mat].note)+'</div>'));

  sec.appendChild(h('<div class="slider-group-label" style="margin-top:10px">时间进程</div>'));
  /* ★ 播放速度三档：初版固定 1 s（涡流每秒掉头两次）被投诉"晃瞎眼" ⇒ 默认 3 s，且可切 */
  sec.appendChild(h('<div class="slider-group-label g" style="margin-top:6px">播放速度（一个视觉周期多长）</div>'));
  const spd=h('<div class="sub-chips"></div>').firstChild;
  Object.keys(TV_SPEEDS).forEach(k=>{
    const b=h('<button class="chip'+(state.tv===TV_SPEEDS[k]?' on':'')+'" data-spd="'+k+'">'+richHTML(SPD_NAME[k])+'</button>').firstChild;
    b.onclick=()=>{ setSpeed(TV_SPEEDS[k]); renderPanel(); updateAll(); };
    spd.appendChild(b);
  });
  sec.appendChild(spd);
  mkRange(sec,{k:'t',label:'时间 t',lw:96,wide:true,min:0,max:periodT(),step:0.01,
    get:()=>state.t,set:v=>{state.playing=false; state.t=v;},fmt:v=>v.toFixed(2)+' s'});
  btnRow(sec,[
    {t:state.playing?'⏸ 暂停':'▶ 播放', on:!!state.playing, col:'acc',
      act:()=>{ playPause(); renderPanel(); }},
    {t:'⏭ 单步 1/12', on:false,
      act:()=>{ state.playing=false; const P=periodT(); state.t=(state.t+P/12)%P; renderPanel(); updateAll(); }},
    {t:state.heating?'关火':'点火', on:state.heating, col:state.heating?'acc':'',
      act:()=>{ state.heating=!state.heating; renderPanel(); updateAll(); }},
    {t:'↺ t = 0', on:false,
      act:()=>{ state.playing=false; state.t=0; renderPanel(); updateAll(); }},
  ]);
}
