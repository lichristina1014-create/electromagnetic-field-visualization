'use strict';

/* ============================== 向量工具（与 2.1 / 2.2 同源） ============================== */
const pt=(x,y,z)=>({x,y,z});
const vadd=(a,b)=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z});
const vsub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const vmul=(a,s)=>({x:a.x*s,y:a.y*s,z:a.z*s});
const vdot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const vlen=a=>Math.hypot(a.x,a.y,a.z);
const vnorm=a=>{const l=vlen(a)||1;return vmul(a,1/l);};
const vcross=(a,b)=>({x:a.y*b.z-a.z*b.y, y:a.z*b.x-a.x*b.z, z:a.x*b.y-a.y*b.x});
const D2R=Math.PI/180, R2D=180/Math.PI;
const clamp1=v=>Math.max(-1,Math.min(1,v));
const sstep=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};

/* ============================== 富文本引擎（同源，勿改语义） ============================== */
function parseRich(s){
  const items=[], groups=[]; const st={g:-1};
  (function walk(str){
    let buf='';
    const flush=()=>{ if(buf){ items.push({t:'n',s:buf,g:st.g}); buf=''; } };
    for(let i=0;i<str.length;){
      const c=str[i];
      if(c==='@' && str[i+1]==='{'){
        const j=str.indexOf('}', i+2);
        if(j<0){ buf+=c; i++; continue; }
        flush();
        const save=st.g; st.g=groups.length; groups.push(1);
        walk(str.slice(i+2,j)); st.g=save; i=j+1; continue;
      }
      if(c==='_'){
        flush();
        if(str[i+1]==='{'){ const j=str.indexOf('}',i+2);
          if(j>=0){ items.push({t:'s',s:str.slice(i+2,j),g:st.g}); i=j+1; continue; } }
        items.push({t:'s',s:str[i+1]||'',g:st.g}); i+=2; continue;
      }
      if(c==='<'){ const j=str.indexOf('>',i);
        if(j>=0){ buf+=str.slice(i,j+1); i=j+1; continue; } }
      buf+=c; i++;
    }
    flush();
  })(String(s));
  return {items, groups};
}
const RICHFONT='"PingFang SC","Microsoft YaHei",sans-serif';
const RICHFONT_M='Georgia,"Times New Roman",serif';
function richLayout(ctx,rich,size,bold){const subSize=size*0.74;const wM=bold?'700 ':'';const fN=wM+size+'px '+RICHFONT;const fNs=wM+subSize+'px '+RICHFONT;const fV='italic '+wM+size+'px '+RICHFONT_M;const fVs=wM+subSize+'px '+RICHFONT_M;const groups=rich.groups.map(()=>({x0:1e9,x1:-1e9,locked:false,top:1e9}));const out=[];let x=0;const oldBL=ctx.textBaseline;ctx.textBaseline='middle';rich.items.forEach(it=>{const sub=it.t==='s',vec=it.g>=0;const font=sub?(vec?fVs:fNs):(vec?fV:fN);ctx.font=font;const m=ctx.measureText(it.s),w=m.width;const dy=sub?size*0.20:0;const asc=(m.actualBoundingBoxAscent!=null)?m.actualBoundingBoxAscent:size*0.38;if(vec){const g=groups[it.g];if(!g.locked){if(sub)g.locked=true;else{if(x<g.x0)g.x0=x;g.x1=x+w;}}const top=dy-asc;if(top<g.top)g.top=top;}out.push({s:it.s,sub,x,w,font,dy});x+=w;});ctx.textBaseline=oldBL;return{items:out,groups,w:x,size,subSize};}
function richDraw(ctx,lo,cx,cy,align,color,fat){let ox=align==='center'?cx-lo.w/2:align==='right'?cx-lo.w:cx;const dy=it=>cy+it.dy;const ay=g=>cy+g.top-Math.max(2.2,lo.size*0.13);const span=g=>[ox+g.x0-0.6,ox+g.x1+0.6];ctx.save();ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineCap='butt';ctx.lineWidth=3.4;ctx.strokeStyle='rgba(255,255,255,.92)';lo.items.forEach(it=>{ctx.font=it.font;ctx.strokeText(it.s,ox+it.x,dy(it));});lo.groups.forEach(g=>{if(g.x1<=g.x0)return;const y=ay(g),s=span(g);ctx.beginPath();ctx.moveTo(s[0],y);ctx.lineTo(s[1],y);ctx.stroke();});lo.groups.forEach(g=>{if(g.x1<=g.x0)return;const y=ay(g),s=span(g),ax=s[0],bx=s[1];ctx.strokeStyle=color;ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(ax,y);ctx.lineTo(bx-1.2,y);ctx.stroke();const h=Math.min(3.6,Math.max(2.6,(bx-ax)*0.40));ctx.beginPath();ctx.moveTo(bx,y);ctx.lineTo(bx-h,y-h*0.52);ctx.lineTo(bx-h,y+h*0.52);ctx.closePath();ctx.fillStyle=color;ctx.fill();});lo.items.forEach(it=>{ctx.font=it.font;if(fat>0){ctx.strokeStyle=color;ctx.lineWidth=fat;ctx.strokeText(it.s,ox+it.x,dy(it));}ctx.fillStyle=color;ctx.fillText(it.s,ox+it.x,dy(it));});ctx.restore();}
function richHTML(s){const r=parseRich(s);let h='',gi=-1;r.items.forEach(it=>{const body=it.t==='s'?'<sub>'+it.s+'</sub>':it.s;if(it.g!==gi){if(gi>=0)h+='</span>';if(it.g>=0)h+='<span class="vec">';gi=it.g;}h+=body;});if(gi>=0)h+='</span>';return wrapSqrt(h);}
function wrapSqrt(html){const out=[];let i=0;while(i<html.length){const k=html.indexOf('√(',i);if(k<0){out.push(html.slice(i));break;}out.push(html.slice(i,k));out.push('<span class="sqrt"><span class="in">');let j=k+2,depth=1;while(j<html.length&&depth>0){const c=html[j];if(c==='(')depth++;else if(c===')'){depth--;if(depth===0)break;}j++;}if(depth!==0){out.push(html.slice(k));return out.join('');}out.push(html.slice(k+2,j));out.push('</span></span>');i=j+1;}return out.join('');}

/* ============================== 颜色 / 相机 / 图元 ============================== */
const C = {teal:'#156082',orange:'#E97132',green:'#3E9B4F',purple:'#9B59B6',crimson:'#D04A3A',blue:'#0F9ED5',gray:'#8CA0AC',light:'#C9D6DD',ink:'#22414F',grid:'#EAF0F4',muted:'#7A8F9B'};

let canvas,ctx,W=800,H=600,DPR=1;
const cam={az:0.62,el:0.40,zoom:1,px:0,py:0};
let camU,camV,camD,camScale,CX2,CY;
/* ══════════ 右上角信息卡的几何 + "HUD 安全区" ══════════
   ⚠️ 根因：信息卡（叠加在画布上）固定贴右上，而场景原来是**按整个画布**居中的
      ⇒ 画布越窄，两边的"中心"越靠拢，卡片左缘就会压到介质盒上。
      实测（camScale=202.5、②③ 场景屏幕半宽 ≈164px、卡片宽 252 + 边距）：
         场景右缘 = W/2 + 164，卡片左缘 = W − 268 ⇒ **W < 864 就开始重叠**。
      用户反馈的正是这个（窄窗口下卡片盖住了右边的介质盒）。
   ⇒ 两条规则（都不改 camScale，只在必要时才缩，避免"为了不遮挡把图缩小"）：
      ① 只要够宽就把场景居中不动（W ≥ 864 时行为与旧版**完全一致**）；
      ② 不够宽就把场景整体左移到卡片左边；实在放不下（cx 被压到可用区的 30% 以左）
         才整体缩小，保证既不遮挡、也不裁切。 */
const CARD_W=252, CARD_X=()=>W-CARD_W-16, CARD_Y=62;
const CARD_RESERVE=CARD_W+26;      /* 右侧留给"卡片 + 工具条 + 图例"的整条带 */
const HALF_SCENE=0.62;             /* 6.1：波列半宽 0.55 + 标注留白 ⇒ 0.62 */
function setupCamera(){
  const ca=Math.cos(cam.az),sa=Math.sin(cam.az),ce=Math.cos(cam.el),se=Math.sin(cam.el);
  camD={x:ce*ca,y:ce*sa,z:se};camU={x:-sa,y:ca,z:0};camV={x:-ca*se,y:-sa*se,z:ce};
  let cs=Math.min(W,H)/2.4*cam.zoom;
  const usable=Math.max(240,W-CARD_RESERVE);
  let half=HALF_SCENE*cs;
  /* ① 可用区里根本摆不下整幅场景 ⇒ 先整体缩小（宁可小一点，也不要既被裁又被盖）。 */
  if(2*half > usable-16){ cs=Math.min(cs,(usable-16)/(2*HALF_SCENE)); half=HALF_SCENE*cs; }
  /* ② 尽量居中；会压到卡片时左移。 */
  let cx=Math.min(W/2, W-CARD_RESERVE-10-half);
  /* ③ 左移过头撞到左边界 ⇒ 再移回来（这一步只会在"卡片+场景真放不下"的极端宽度下触发，
       此时宁可让卡片压到一点，也不要裁掉场景左半边）。 */
  if(cx-half<6) cx=6+half;
  camScale=cs; CX2=Math.max(8,cx); CY=H*0.55;
}
function pr(p){return{x:CX2+cam.px+camScale*vdot(p,camU),y:CY+cam.py-camScale*vdot(p,camV),d:vdot(p,camD)};}

let prims=[];
function P_(z,fn){prims.push({z,draw:fn});}
/* ⚠️ 各图元的 o.z：可选覆盖画家算法的深度。半透明的介质盒 / 球壳会横跨一大段深度，
   凡是"必须始终看得清"的标注都要显式抬到它们之上，否则会被洗掉。
   ⚠️ 凡是 pr() 返回的点都带真实 .d；裸 pt(x,y,z) 的 .d 是 undefined ⇒ 会让排序静默失效。 */
function line(a,b,o={}){const A=pr(a),B=pr(b);P_(o.z!=null?o.z:(A.d+B.d)/2,()=>{ctx.save();ctx.globalAlpha=o.alpha!=null?o.alpha:1;ctx.strokeStyle=o.color||C.gray;ctx.lineWidth=o.w||1.4;if(o.dash)ctx.setLineDash(o.dash);ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke();ctx.restore();});}
function arrowSeg(A,B,color,w,headScale){const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);if(L<0.5)return;const ux=dx/L,uy=dy/L,hs=(headScale||1)*9;ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x-ux*hs*.55,B.y-uy*hs*.55);ctx.stroke();const ang=Math.atan2(dy,dx);ctx.beginPath();ctx.moveTo(B.x,B.y);ctx.lineTo(B.x-hs*Math.cos(ang-.42),B.y-hs*Math.sin(ang-.42));ctx.lineTo(B.x-hs*Math.cos(ang+.42),B.y-hs*Math.sin(ang+.42));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
function arrow(a,b,o={}){const A=pr(a),B=pr(b);P_(o.z!=null?o.z:(A.d+B.d)/2,()=>{ctx.save();ctx.globalAlpha=o.alpha!=null?o.alpha:1;if(o.dash)ctx.setLineDash(o.dash);arrowSeg(A,B,o.color||C.teal,o.w||2,o.headScale);ctx.restore();});if(o.label)text(vmul(vadd(a,b),.5),o.label,{color:o.color||C.teal,dx:o.ldx||0,dy:o.ldy!==undefined?o.ldy:-10,size:o.lsize||12.5,bold:true,align:o.lalign,alpha:o.alpha});}
function curve(ptsArr,o={}){if(ptsArr.length<2)return;const S=ptsArr.map(pr);P_(o.z!=null?o.z:S.reduce((s,p)=>s+p.d,0)/S.length,()=>{ctx.save();ctx.globalAlpha=o.alpha!=null?o.alpha:1;ctx.strokeStyle=o.color||C.gray;ctx.lineWidth=o.w||1.8;ctx.lineCap='round';ctx.lineJoin='round';if(o.dash)ctx.setLineDash(o.dash);ctx.beginPath();ctx.moveTo(S[0].x,S[0].y);for(let i=1;i<S.length;i++)ctx.lineTo(S[i].x,S[i].y);ctx.stroke();if(o.arrowEnd){const a=S[S.length-2],b=S[S.length-1];ctx.setLineDash([]);arrowSeg(a,b,o.color||C.gray,o.w||1.8,.75);}ctx.restore();});}
function poly(ptsArr,o={}){if(ptsArr.length<3)return;const S=ptsArr.map(pr);P_(o.z!=null?o.z:S.reduce((s,p)=>s+p.d,0)/S.length,()=>{ctx.save();ctx.beginPath();ctx.moveTo(S[0].x,S[0].y);for(let i=1;i<S.length;i++)ctx.lineTo(S[i].x,S[i].y);ctx.closePath();if(o.fill){ctx.globalAlpha=o.fillAlpha!=null?o.fillAlpha:.15;ctx.fillStyle=o.fill;ctx.fill();}if(o.stroke!==false){ctx.globalAlpha=o.strokeAlpha!=null?o.strokeAlpha:(o.fillAlpha!=null?o.fillAlpha:1);ctx.strokeStyle=o.stroke||o.fill||C.gray;ctx.lineWidth=o.w||1;if(o.dash)ctx.setLineDash(o.dash);ctx.stroke();}ctx.restore();});}
function marker(p,o={}){
  const S=pr(p);
  P_(o.z!=null?o.z:S.d+0.02, ()=>{ ctx.save();
    ctx.globalAlpha=o.alpha!=null?o.alpha:1;
    ctx.beginPath(); ctx.arc(S.x,S.y,o.r||5,0,7);
    ctx.fillStyle=o.color||C.orange; ctx.fill();
    ctx.lineWidth=2; ctx.strokeStyle='#fff'; ctx.stroke();
    if(o.ring){ ctx.beginPath(); ctx.arc(S.x,S.y,(o.r||5)+4,0,7);
      ctx.strokeStyle=o.ring; ctx.lineWidth=2.2; ctx.stroke(); }
    ctx.restore(); });
  if(o.label) text(p, o.label, {color:o.color||C.orange,
    dx:o.ldx!=null?o.ldx:10, dy:o.ldy!=null?o.ldy:-10, size:o.lsize||13, bold:true, align:o.lalign, alpha:o.alpha});
}
function text(p,str,o={}){const S=pr(p);P_(1e6,()=>{ctx.save();if(o.alpha!=null)ctx.globalAlpha*=o.alpha;const size=o.size||12.5,bold=!!o.bold;const lo=richLayout(ctx,parseRich(str),size,bold);richDraw(ctx,lo,S.x+(o.dx||0),S.y+(o.dy||0),o.align||'left',o.color||C.ink,o.fat||0);ctx.restore();});}
function textScreen(x,y,str,o={}){P_(1e6+1,()=>{ctx.save();if(o.alpha!=null)ctx.globalAlpha*=o.alpha;const lo=richLayout(ctx,parseRich(str),o.size||12,!!o.bold);richDraw(ctx,lo,x,y,o.align||'left',o.color||C.ink);ctx.restore();});}
function dimLine(a,b,o={}){
  line(a,b,o);
  const A=pr(a),B=pr(b);
  const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);
  if(L<1)return;
  const px=-dy/L,py=dx/L,t=o.tick||6;
  const tk=P=>{P_(o.z!=null?o.z:(A.d+B.d)/2,()=>{ctx.save();if(o.alpha!=null)ctx.globalAlpha*=o.alpha;ctx.strokeStyle=o.color||C.gray;ctx.lineWidth=o.w||1.4;ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(P.x+px*t,P.y+py*t);ctx.lineTo(P.x-px*t,P.y-py*t);ctx.stroke();ctx.restore();});};
  tk(A);tk(B);
  if(o.label)text(vmul(vadd(a,b),.5),o.label,{color:o.color||C.gray,dx:o.ldx||0,dy:o.ldy!==undefined?o.ldy:-10,size:o.lsize||12.5,bold:true,align:o.lalign,alpha:o.alpha});
}
function screenDot(p,rad,fill,alpha,z){const S=pr(p);P_(z!=null?z:S.d+0.02,()=>{ctx.save();ctx.globalAlpha=alpha!=null?alpha:1;ctx.beginPath();ctx.arc(S.x,S.y,rad,0,7);ctx.fillStyle=fill;ctx.fill();ctx.restore();});}
function hexA(hex,a){const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return 'rgba('+r+','+g+','+b+','+a+')';}

/* ══════════════════════════ 坐标轴（同源） ══════════════════════════ */
function drawAxes(ext){
  if(!state.show.box) return;
  const g=ext*0.86;
  for(let v=-g;v<=g+1e-9;v+=ext*0.30){line(pt(v,-g,-ext*0.86),pt(v,g,-ext*0.86),{color:C.grid,w:1});line(pt(-g,v,-ext*0.86),pt(g,v,-ext*0.86),{color:C.grid,w:1});}
  line(pt(0,0,0),pt(-ext,0,0),{color:'#B9C9D2',dash:[5,4],w:1.2});
  line(pt(0,0,0),pt(0,-ext,0),{color:'#B9C9D2',dash:[5,4],w:1.2});
  line(pt(0,0,0),pt(0,0,-ext),{color:'#B9C9D2',dash:[5,4],w:1.2});
  arrow(pt(0,0,0),pt(ext,0,0),{color:C.teal,w:2});
  arrow(pt(0,0,0),pt(0,ext,0),{color:C.orange,w:2});
  arrow(pt(0,0,0),pt(0,0,ext),{color:C.green,w:2.2});
  text(pt(ext*1.05,0,0),'x',{color:C.teal,bold:true,size:13,dy:-4});
  text(pt(0,ext*1.05,0),'y',{color:C.orange,bold:true,size:13,dy:-4});
  text(pt(0,0,ext*1.05),'z',{color:C.green,bold:true,size:13,dx:-4});
}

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


/* ============================== 目录（6.1 本页 active；版本戳 20261214r1） ============================== */
const NAV = [
  { ch:'第 1 章 · 矢量分析', items:[
    { id:'coord', t:'1.1 三种常见坐标系', ready:true, href:'index.html?v=20261214r1' },
    { id:'ch1-2', t:'1.2 矢量的代数运算', ready:true, href:'1.2-vector-algebra.htm?v=20261214r1' },
    { id:'ch1-3', t:'1.3 方向导数与梯度', ready:true, href:'1.3-directional-derivative.htm?v=20261214r1' },
    { id:'ch1-4', t:'1.4 通量与散度', ready:true, href:'1.4-divergence-flux.htm?v=20261214r1' },
    { id:'ch1-5', t:'1.5 环量与旋度', ready:true, href:'1.5-curl-circulation.htm?v=20261214r1' },
  ]},
  { ch:'第 2 章 · 静电场', items:[
    { id:'ch2-1', t:'2.1 电场强度与电荷密度', ready:true, href:'2.1-field-charge-density.htm?v=20261214r1' },
    { id:'ch2-2', t:'2.2 静电场中的导体', ready:true, href:'2.2-conductor-electrostatic.htm?v=20261214r1' },
    { id:'ch2-3', t:'2.3 静电场中的电介质', ready:true, href:'2.3-dielectric-polarization.htm?v=20261214r1' },
    { id:'ch2-4', t:'2.4 高斯定理及其应用', ready:true, href:'2.4-gauss-law.htm?v=20261214r1' },
    { id:'ch2-5', t:'2.5 多导体系统的电容与串扰', ready:true, href:'2.5-multi-conductor-crosstalk.htm?v=20261214r1' },
  ]},
  { ch:'第 3 章 · 恒定电场', items:[
    { id:'ch3-1', t:'3.1 电流的分类', ready:true, href:'3.1-current-density.htm?v=20261214r1' },
    { id:'ch3-2', t:'3.2 恒定电场的特点', ready:true, href:'3.2-constant-field.htm?v=20261214r1' },
  ]},
  { ch:'第 4 章 · 恒定磁场', items:[
    { id:'ch4-1', t:'4.1 磁感应强度与磁通量', ready:true, href:'4.1-magnetic-flux.htm?v=20261214r1' },
    { id:'ch4-2', t:'4.2 磁介质的磁化', ready:true, href:'4.2-magnetization.htm?v=20261214r1' },
  ]},
  { ch:'第 5 章 · 时变电磁场', items:[
    { id:'ch5-1', t:'5.1 变化的磁场激发电场', ready:true, href:'5.1-faraday-induction.htm?v=20261214r1' },
    { id:'ch5-2', t:'5.2 变化的电场激发磁场', ready:true, href:'5.2-displacement-current.htm?v=20261214r1' },
    { id:'ch5-4', t:'5.4 介质边界与反射透射', ready:true, href:'5.4-media-boundary.htm?v=20261214r1' },
    { id:'ch5-6', t:'5.6 坡印廷矢量与能量流', ready:true, href:'5.6-poynting-vector.htm?v=20261214r1' },
    { id:'ch5-8', t:'5.8 电磁波传播实验室 ★', ready:true, href:'5.8-wave-lab.htm?v=20261214r1' },
  ]},
  { ch:'第 6 章 · 平面电磁波', items:[
    { id:'ch6-1', t:'6.1 理想介质中的均匀平面波', ready:true, active:true },
    { id:'ch6-2', t:'6.2 损耗媒质中的均匀平面波', ready:true, href:'6.2-lossy-wave.htm?v=20261214r1' },
  ]},
];


/* ============================================================================
   6.1 理想介质中的均匀平面波 —— 页面专属（一）：图元助手 / 场景装配 / 信息卡 / 面板上半
   ⚠️ 所有进画布的串都必须走 parseRich()（@{...} 矢量 / _x 下标），
      所有进 DOM 的串都必须走 richHTML()；本引擎**不认 Markdown 星号**，加粗只能用 <b>。
   ============================================================================ */

/* ---------- 画布小卡助手（与 2.1~2.5 / 3.x / 4.x / 5.8 同源） ---------- */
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
/* E 箭头列（红，±y；长度 ∝ 当地 E，下限以下不画 —— 学 2.1 的 LE 口径） */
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
/* H 箭头列（蓝，±z） */
function drawHArrows(){
  if(!state.show.hArr) return;
  for(let i=0;i<=N_ST;i++){
    const x=X0+WAVE_L*i/N_ST, H=waveH(x,state.t), len=H*LH_K;
    if(Math.abs(len)<LH_MIN) continue;
    arrow(pt(x,0,0), pt(x,0,clampLen(Math.abs(len),0,LH_MAX)*Math.sign(H)),
          {color:H_HEX,w:1.8,headScale:0.9,alpha:0.92});
  }
  /* ⚠️ H 标签要放到第一波程之外：相位点的波峰恒在 x∈[−0.55,−0.18] 内巡游
     （第一波长 λ_w≈0.37），第 6 站（x≈−0.36）必撞 ⇒ 放到第 14 站（x≈−0.12） */
  const xl=X0+WAVE_L*14/N_ST;
  text(pt(xl,0,LH_K/ETA0*1.05), '@{H}（沿 z 振荡）', {color:H_HEX,size:11.5,bold:true,dx:8,dy:14,z:ZL});
}
/* 波形曲线：E 在 xy 平面（红）、H 在 xz 平面（蓝） —— 与箭头尖端重合；理想介质无衰减 */
function drawWaves(){
  if(!state.show.wave) return;
  const N=200, pe=[], ph=[];
  for(let i=0;i<=N;i++){
    const x=X0+WAVE_L*i/N;
    pe.push(pt(x, waveE(x,state.t)*LE_K, 0));
    ph.push(pt(x, 0, waveH(x,state.t)*LH_K));
  }
  curve(pe,{color:E_HEX,w:2.2,alpha:0.95,z:ZL-3});
  curve(ph,{color:H_HEX,w:2.2,alpha:0.95,z:ZL-3});
}
/* 传播方向：绿色粗箭头（固定在波列下方） */
function drawProp(){
  if(!state.show.prop) return;
  const y=-0.27;
  arrow(pt(X0+0.06,y,0), pt(X0+WAVE_L-0.06,y,0), {color:P_HEX,w:3.0,headScale:1.3,z:ZL-4});
  text(pt(X0+WAVE_L/2,y,0), '传播方向 +x', {color:P_HEX,size:11.5,bold:true,dx:0,dy:16,align:'center',z:ZL});
}
/* 坡印廷矢量 S = E×H（橙，+x；长度 ∝ 瞬时能流，隔站画；理想介质处处等幅） */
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
  drawProp();
  drawSVec();
  drawPhaseMark();
}

/* ══════════ 信息卡内容 ══════════ */
function fmtV(){ return (waveParams().v/1e8).toFixed(2)+'×10⁸ m/s'; }
function currentCard(){
  const p=waveParams();
  const rows=[
    ['频率 f', FREQS[state.freqIdx]+' MHz'],
    ['波数 k = ω√(με)', p.k.toFixed(3)+' rad/m'],
    ['波速 v = 1/√(με)', fmtV()],
    ['波长 λ = v/f', p.lam.toFixed(2)+' m'],
    ['波阻抗 η = √(μ/ε)（实数）', p.eta.toFixed(1)+' Ω'],
    ['S_avg（处处相同）', (sAvg(X0)*1000).toFixed(3)+' mW/m²'],
    ['§ 理想介质中的均匀平面波'],
    ['@{E} ⊥ @{H} ⊥ 传播方向','三者两两垂直','#2E7D32'],
    ['η 是实数 ⇒ @{E} 与 @{H} 同相','−E_y/H_x = E_x/H_y = η','#2E7D32'],
    ['振幅不衰减','α = 0（无耗）','#2E7D32'],
  ];
  return ['理想介质 · 无耗（α=0）', rows, 38+rows.length*19+8];
}
function drawOverlays(){ const c=currentCard(); infoCard(c[0],c[1],c[2]); }

/* ══════════════════════════ 面板底部的实时结论条 ══════════════════════════ */
function subNote(){
  return '红箭头 <b>@{E}</b> 沿 y、蓝箭头 <b>@{H}</b> 沿 z、绿箭头 <b>+x</b> 是传播方向：'+
    '<b>三者两两垂直</b>。理想介质里波阻抗 η 是<b>实数</b>，所以 <b>@{E} 与 @{H} 严格同相</b>、'+
    '振幅不衰减；向前推进的只有紫色<b>相位点</b>和橙色能流 —— 传播的是相位与能量。';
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
  {k:'sVec',t:'坡印廷矢量 @{S}'},{k:'phase',t:'相位点'},{k:'prop',t:'传播方向'},{k:'triad',t:'方向三脚架'},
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
  epsr:v=>'ε_r = '+v.toFixed(0),
  t:v=>'t = '+v.toFixed(2)+' s',
};
function syncSliders(){
  const set=(k,v)=>{ const s=document.getElementById('s_'+k); if(s) s.value=v;
    const e=document.getElementById('v_'+k); if(e) e.textContent=SLIDER_FMT[k]?SLIDER_FMT[k](v):String(v); };
  set('epsr',state.epsr); set('t',state.t);
}
function renderSliders(sec){
  sec.innerHTML='';
  sec.appendChild(h('<div class="slider-group-label">波与介质（理想介质，无耗）</div>'));
  mkRange(sec,{k:'epsr',label:'相对介电常数 ε_r（μ_r=1）',wide:true,min:EPSR_RANGE[0],max:EPSR_RANGE[1],step:1,
    get:()=>state.epsr,set:v=>{state.epsr=v; return clampState().epsr;},fmt:v=>'ε_r = '+v.toFixed(0)});
  sec.appendChild(h('<div class="slider-group-label q" style="margin-top:10px">频率</div>'));
  chipRow(sec,[{k:'f0',t:'低 · 100 MHz'},{k:'f1',t:'中 · 200 MHz'},{k:'f2',t:'高 · 400 MHz'}],
    k=>state.freqIdx===+k.slice(1),
    k=>{ state.freqIdx=+k.slice(1); renderPanel(); updateAll(); });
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


/* ============================================================================
   6.1 理想介质中的均匀平面波 —— 页面专属（二）：四步推导讲解卡 / 面板装配 / 数据条 / 主循环 / 交互
   ⚠️ 所有进 DOM 的串都必须过 richHTML()（只认 @{...} 与 _x，**不认 Markdown 星号**）。
   ★ 四张讲解卡对应参考图的四步推导链：麦克斯韦方程组 → 波动方程 → 平面波解 → 波阻抗。
   ============================================================================ */
const CARDS=[
  {k:'1',tab:'① 麦克斯韦方程组',cls:'c1',body:
    '理想介质：电导率 σ = 0，<b>没有传导电流</b>，只有位移电流。时谐场（e^(jωt) 约定）下：'+
    '<div class="frm">∇×@{H} = jωε@{E}　　∇×@{E} = −jωμ@{H}<br>∇·@{H} = 0　　　　∇·@{E} = 0</div>'+
    '<ul><li>两个旋度方程互相"咬合"：@{E} 变出 @{H}、@{H} 变出 @{E}，波动由此产生</li>'+
    '<li>两个散度方程排除"源头"：波一旦离开波源，空间里既没有电荷也没有磁荷托着它</li></ul>'+
    '<div class="ex-note">⟶ 与导电媒质对比：导电媒质里 ∇×@{H} = σ@{E}+jωε@{E} = jωε̃@{E}，'+
    '等效介电常数 ε̃ 变成<b>复数</b>（见 6.2）—— 后面每一步都跟着变。</div>'},
  {k:'2',tab:'② 波动方程',cls:'c2',body:
    '对 ∇×@{E} = −jωμ@{H} 两边再取旋度，代入另一个旋度方程和 ∇·@{E}=0，就得到<b>齐次亥姆霍兹方程</b>：'+
    '<div class="frm">∇²@{E} + k²@{E} = 0，　k = ω√(με)（<b>实数</b>）</div>'+
    '<ul><li>k 是<b>相位常数</b>（波数）：单位长度上相位落后多少弧度</li>'+
    '<li>k 是实数 ⇒ 解出来的波<b>只移相、不衰减</b>（这是理想介质的标志）</li>'+
    '<li>同样的方程对 @{H} 也成立：∇²@{H} + k²@{H} = 0</li></ul>'+
    '<div class="ex-note">数据条上的 k 读数 = ω√(με) = (2πf/c)·√ε_r —— 拖 ε_r 或换频率看它变。</div>'},
  {k:'3',tab:'③ 平面波的解',cls:'c3',body:
    '设波沿 +z 传播、@{E} 只有 E_x 分量，方程退化为 d²E_x/dz² + k²E_x = 0，通解 e^(±jkz)。取 +z 方向行波：'+
    '<div class="frm">@{E} = @{E}_0·e^(−jkz)　　@{H} = (1/η)·@{e}_z×@{E}</div>'+
    '<ul><li>写成时域：E_x(z,t) = E_xm·cos(ωt − kz + φ_x) —— 画布上红蓝两条就是它</li>'+
    '<li>等相位面（波阵面）是 z = 常数的<b>平面</b>，且场在平面上处处相同 ⇒ "均匀平面波"</li>'+
    '<li>@{E}、@{H}、传播方向三者<b>两两垂直</b>（横波，TEM 波）</li></ul>'+
    '<div class="ex-note">🔑 本页画的是 E 沿 y、H 沿 z、传播沿 x —— 只是换了一组轴，关系完全一样。'+
    '盯住紫色相位点：cos(ωt−kz) 的波峰以相速度 v = ω/k 向 +x 匀速前进。</div>'},
  {k:'4',tab:'④ 波阻抗 η（实数）',cls:'c4',body:
    '把解代回 ∇×@{E} = −jωμ@{H}，得到 @{E} 与 @{H} 的量值关系：'+
    '<div class="frm">η = √(μ/ε)（<b>实数</b>）　⇒　−E_y/H_x = E_x/H_y = η</div>'+
    '<ul><li>η 的量纲是欧姆：自由空间 η₀ ≈ 376.73 Ω（≈ 377 Ω），介质里 η = η₀/√ε_r</li>'+
    '<li><b>η 是实数 ⇒ @{E} 与 @{H} 同相</b>：同时到峰、同时过零（画布上红蓝波形峰峰对齐）</li>'+
    '<li>ε_r 越大 ⇒ η 越小 ⇒ 同样的 E，H 越强（蓝箭头更长）</li></ul>'+
    '<div class="ex-note">⟶ 6.2 里 ε̃ 变复数，η̃ 跟着变复数，@{H} 开始滞后 @{E} —— 同相关系被打破。</div>'},
];
function renderExplain(sec){
  sec.innerHTML='';
  sec.appendChild(h('<div class="sec-title">讲解 · 四步推导链</div>'));
  const tabs=h('<div class="card-tabs"></div>').firstChild;
  CARDS.forEach(c=>{
    const b=h('<button class="card-tab '+c.cls+(c.k===state.cardTab?' on':'')+'">'+c.tab+'</button>').firstChild;
    b.onclick=()=>{ state.cardTab=c.k; renderPanel(); };
    tabs.appendChild(b);
  });
  sec.appendChild(tabs);
  const cur=CARDS.find(c=>c.k===state.cardTab)||CARDS[0];
  const body=h('<div class="card-body '+cur.cls+'"><div class="ex-title">'+richHTML(cur.tab)+'</div></div>').firstChild;
  body.appendChild(h('<div class="ex-body">'+richHTML(cur.body)+'</div>').firstChild);
  sec.appendChild(body);
}
function renderPanel(){
  ['subSec','sliderSec','explainSec'].forEach(id=>{const el=document.getElementById(id);if(el)el.remove();});
  const mk=id=>{const d=document.createElement('div');d.className='panel-sec';d.id=id;return d;};
  let tog=document.getElementById('toggleSec');
  if(!tog){
    tog=mk('toggleSec');
    tog.appendChild(h('<label class="readout-toggle"><input type="checkbox" id="showReadoutCb"'+(state.showReadout?' checked':'')+'><span>在<b>画布下方</b>显示<b>实时数据</b>条</span></label>'));
    tog.querySelector('#showReadoutCb').onchange=e=>{state.showReadout=e.target.checked;updateReadout();};
    panel.appendChild(tog);
  }else tog.querySelector('#showReadoutCb').checked=state.showReadout;
  const s=mk('subSec'), sl=mk('sliderSec'), ex=mk('explainSec');
  panel.appendChild(s); panel.appendChild(sl); panel.appendChild(ex);
  renderSubSec(s); renderSliders(sl); renderExplain(ex);
  updateReadout(); updateModeTag();
}
/* ⚠️ 图例（.cv-legend）absolute + bottom:14，而 .canvas-card 里还有一条数据条（.coord-strip）
   也贴在底部 ⇒ 图例默认会压在数据条上。修法：bottom = 数据条高度 + 14。 */
function placeLegend(){
  const st=document.getElementById('coordStrip'), lg=document.getElementById('legend');
  if(!st||!lg) return;
  lg.style.bottom=(st.offsetHeight+14)+'px';
}

/* ══════════════════════════ 画布下方实时数据条 ══════════════════════════ */
function updateReadout(){
  const strip=document.getElementById('coordStrip'); if(!strip) return;
  if(!state.showReadout){ strip.innerHTML=''; placeLegend(); return; }
  const lgT=document.getElementById('lgTitle'), lgN=document.getElementById('lgNote');
  const p=waveParams();
  let html='';
  html += kchip('f =', FREQS[state.freqIdx]+' MHz','warn');
  html += kchip('k =', p.k.toFixed(3)+' rad/m');
  html += kchip('v =', fmtV());
  html += kchip('λ =', p.lam.toFixed(2)+' m','acc');
  html += kchip('η =', p.eta.toFixed(1)+' Ω（实数）');
  html += kchip('S_avg =', (sAvg(X0)*1000).toFixed(3)+' mW/m²');
  lgT.textContent='理想介质：η 是实数，E 与 H 同相';
  lgN.innerHTML=richHTML('@{E}（红·y）⊥ @{H}（蓝·z）⊥ 传播（绿·x）· 同相 · 不衰减 · @{S}=@{E}×@{H}');
  strip.innerHTML=html;
  placeLegend();
}
function updateModeTag(){
  const t=document.getElementById('modeTag'); if(!t) return;
  const sb=document.getElementById('moduleSub');
  t.innerHTML=richHTML('均匀平面波 · f = <b>'+FREQS[state.freqIdx]+' MHz</b> · ε_r = '+state.epsr+
    ' · 理想介质 · λ = <b>'+waveParams().lam.toFixed(2)+' m</b>');
  if(sb) sb.innerHTML=richHTML('四步推导 · 均匀平面波');
}

/* ══════════════════════════════ 主循环 ══════════════════════════════ */
let needsRender=true;
function draw(){
  setupCamera(); ctx.clearRect(0,0,W,H);
  buildScene();
  prims.sort((a,b)=>a.z-b.z);
  for(const p of prims) p.draw(ctx);
  drawOverlays();
  const tg=document.getElementById('panTag');
  if(tg) tg.classList.toggle('show',Math.abs(cam.px)>2||Math.abs(cam.py)>2);
  needsRender=false;
}
/* ⚠️ tick 里的 draw 必须包 try/catch：任何一帧抛异常 ⇒ 渲染循环永久停摆。 */
let _lastT=0;
function tick(ts){
  try{
    const dt=_lastT?Math.min(0.05,(ts-_lastT)/1000):0.016; _lastT=ts||0;
    if(state.playing){
      state.t+=dt;
      if(state.t>=T_D) state.t-=T_D;
      needsRender=true;                       /* 波在动 ⇒ 每帧都要重画 */
    }
    if(state.autoRotate){ cam.az+=0.0045; needsRender=true; }
    if(needsRender) draw();
  }catch(err){ needsRender=false; console.error('draw/tick error:',err); }
  requestAnimationFrame(tick);
}
function updateAll(){ needsRender=true; syncSliders(); updateReadout(); updateModeTag(); }
function playPause(){ state.playing=!state.playing; }

/* ══════════════════════════════ 交互 ══════════════════════════════ */
let drag=null;
function localPos(ev){const r=canvas.getBoundingClientRect();return{x:ev.clientX-r.left,y:ev.clientY-r.top};}
canvas=document.getElementById('cv');
ctx=canvas.getContext('2d');
canvas.addEventListener('pointerdown',ev=>{
  try{ canvas.setPointerCapture(ev.pointerId); }catch(e){}
  const m=localPos(ev);
  drag={x:m.x,y:m.y,btn:ev.button,mode:(ev.button===2||ev.ctrlKey)?'pan':'rot'};
  ev.preventDefault();
});
canvas.addEventListener('pointermove',ev=>{
  const m=localPos(ev);
  if(!drag) return;
  const dx=m.x-drag.x, dy=m.y-drag.y; drag.x=m.x; drag.y=m.y;
  if(drag.mode==='pan'){ cam.px+=dx; cam.py+=dy; needsRender=true; }
  else { cam.az-=dx*0.0075; cam.el=Math.max(-1.45,Math.min(1.45,cam.el+dy*0.0062)); needsRender=true; }
});
canvas.addEventListener('pointerup',()=>{ drag=null; });
canvas.addEventListener('pointercancel',()=>{ drag=null; });
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=Math.max(.45,Math.min(3.2,cam.zoom*(e.deltaY<0?1.09:1/1.09)));needsRender=true;},{passive:false});
function resetView(){ cam.az=CAM0.az; cam.el=CAM0.el; cam.zoom=1.05; cam.px=0; cam.py=0; needsRender=true; }
document.getElementById('btnViewReset').onclick=resetView;
document.getElementById('btnRotate').onclick=e=>{state.autoRotate=!state.autoRotate;e.target.classList.toggle('on',state.autoRotate);};
document.getElementById('btnPanReset').onclick=()=>{cam.px=0;cam.py=0;needsRender=true;};
function bindFold(bid,cls){document.getElementById(bid).onclick=()=>{document.body.classList.toggle(cls);setTimeout(resize,60);setTimeout(resize,260);};}
bindFold('foldNav','nav-off'); bindFold('foldPanel','panel-off');
document.getElementById('tglNav').onclick=()=>{document.body.classList.toggle('nav-off');setTimeout(resize,260);};
document.getElementById('tglPanel').onclick=()=>{document.body.classList.toggle('panel-off');setTimeout(resize,260);};
window.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
  if(e.key==='['){document.body.classList.toggle('nav-off');setTimeout(resize,260);}
  if(e.key===']'){document.body.classList.toggle('panel-off');setTimeout(resize,260);}});

/* ══════════ 右侧面板：拖动抓取条自由调整宽度 ══════════ */
const PANEL_W0=398, PANEL_WMIN=260;
const panelEl=document.getElementById('panel'), panelRz=document.getElementById('panelResizer');
function panelMaxW(){
  const navW=document.body.classList.contains('nav-off')?0:236;
  return Math.max(PANEL_WMIN+60, Math.min(760, window.innerWidth-navW-330));
}
function setPanelW(px,save){
  const w=Math.max(PANEL_WMIN, Math.min(panelMaxW(), Math.round(px)));
  document.documentElement.style.setProperty('--panel-w', w+'px');
  if(save){ try{ localStorage.setItem('em61-panel-w', String(w)); }catch(e){} }
  return w;
}
(()=>{ let v=0; try{ v=parseInt(localStorage.getItem('em61-panel-w')||'0',10)||0; }catch(e){}
      if(v>=PANEL_WMIN) setPanelW(v,false); })();
let _rz=null;
function rzEnd(){
  if(_rz) setPanelW(panelEl.getBoundingClientRect().width,true);
  _rz=null; document.body.classList.remove('resizing'); panelRz.classList.remove('dragging');
}
panelRz.addEventListener('pointerdown',ev=>{
  if(document.body.classList.contains('panel-off')) return;
  try{ panelRz.setPointerCapture(ev.pointerId); }catch(e){}
  _rz={x:ev.clientX, w:panelEl.getBoundingClientRect().width};
  document.body.classList.add('resizing'); panelRz.classList.add('dragging');
  ev.preventDefault();
});
panelRz.addEventListener('pointermove',ev=>{ if(!_rz) return; setPanelW(_rz.w-(ev.clientX-_rz.x), false); });
panelRz.addEventListener('pointerup',rzEnd);
panelRz.addEventListener('pointercancel',rzEnd);
panelRz.addEventListener('dblclick',()=>setPanelW(PANEL_W0,true));
window.addEventListener('resize',()=>{ const cur=panelEl.getBoundingClientRect().width;
  if(cur>panelMaxW()) setPanelW(cur,true); });

/* ══════════════════════════════ 相机与启动 ══════════════════════════════ */
const CAM0={az:-0.95, el:0.42};

function resize(){
  const r=canvas.getBoundingClientRect();
  const nw=Math.max(60,Math.round(r.width)),nh=Math.max(60,Math.round(r.height));
  DPR=Math.min(2,window.devicePixelRatio||1);
  if(nw===W&&nh===H&&canvas.width===Math.round(nw*DPR))return;
  W=nw;H=nh;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);
  ctx.setTransform(DPR,0,0,DPR,0,0); needsRender=true;
  placeLegend();
}
new ResizeObserver(()=>resize()).observe(canvas);

const nav=document.getElementById('nav');
NAV.forEach(g=>{nav.appendChild(h('<div class="nav-ch">'+g.ch+'</div>'));
  g.items.forEach(it=>{const cls='nav-item'+(it.active?' active':'')+(it.ready?'':' soon');
    nav.appendChild(h('<a class="'+cls+'" '+(it.href?'href="'+it.href+'"':'')+'><span class="dot"></span>'+it.t+'</a>'));});});

cam.az=CAM0.az; cam.el=CAM0.el; cam.zoom=1.05;
resize();
renderPanel();
updateAll();
tick(0);
