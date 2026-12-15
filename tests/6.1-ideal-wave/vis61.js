/* 6.1 视觉判据（屏幕空间）—— 单独一个脚本，供 run_suite 一并跑。
   ⚠️ 项目铁律："断言通过 ≠ 用户满意"，视觉判据必须落在**屏幕空间**。
   覆盖：4 组相机角 × 3 种传播轴（x/y/z——方向自选的全换轴路径）× 两个时刻，
   逐画面查三件事：
       ① 标签两两不重叠（>25% 较小者面积才算）
       ② 标签不越出画布
       ③ 信息卡（右上）不压场景标签
   ⚠️ grab 必须先 setupCamera() 再 buildScene()（3.1 踩过：漏调 ⇒ 错位旧相机）。 */
(()=>{
const R=[];
const ok=(n,c,e)=>R.push((c?'PASS|':'FAIL|')+n+'|'+(e==null?'':e));
const boxes=[];
const Otext=text;
text=function(p,s,o){ o=o||{};
  const S=pr(p), size=o.size||12.5;
  const lo=richLayout(ctx,parseRich(s),size,!!o.bold);
  const ax=S.x+(o.dx||0), ay=S.y+(o.dy||0);
  const x0=(o.align==='center')?ax-lo.w/2:(o.align==='right')?ax-lo.w:ax;
  boxes.push({s:String(s),x0:x0,x1:x0+lo.w,y0:ay-size*0.72,y1:ay+size*0.72});
  return Otext(p,s,o);
};
/* ⚠️ 机位按传播轴分档：换轴时页面会 resetView 到 CAM0S[prop] 预设机位，
   判据应覆盖"预设机位 + 用户可能转到的邻域"，而不是拿 x 轴的四组机位硬套
   纵深/竖立场景（prop=z 用 x 轴机位集是从未优化的观看角，撞标签不代表现实体验）。 */
const CAMS_BY_PROP=[
  [[-0.95,0.42],[-0.4,0.7],[0.6,0.5],[2.2,0.3]],     /* prop=x：横躺（5.8 传承四组） */
  [[-0.95,0.26],[-0.4,0.5],[0.6,0.35],[2.2,0.2]],     /* prop=y：竖立（预设+扰动） */
  [[-0.28,0.52],[0.3,0.6],[-0.9,0.4],[1.2,0.35]],     /* prop=z：纵深（预设+扰动） */
];
let scenes=0, labels=0, worst=0, worstTag='';
function grab(extra){
  boxes.length=0;
  if(extra){ Object.assign(state,extra); clampState(); }
  setupCamera(); buildScene();
  scenes++; labels+=boxes.length;
  return boxes.slice();
}
function check(tag,bs){
  const bad=[];
  for(let i=0;i<bs.length;i++) for(let j=i+1;j<bs.length;j++){
    const a=bs[i],b=bs[j];
    const ox=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0), oy=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);
    if(ox>0&&oy>0){
      const ar=(a.x1-a.x0)*(a.y1-a.y0), br=(b.x1-b.x0)*(b.y1-b.y0);
      const f=ox*oy/Math.max(1e-6,Math.min(ar,br));
      if(f>worst){ worst=f; worstTag=tag+' 「'+a.s.slice(0,12)+'」×「'+b.s.slice(0,12)+'」'; }
      if(f>0.25) bad.push('「'+a.s.slice(0,12)+'」×「'+b.s.slice(0,12)+'」'+(f*100).toFixed(0)+'%');
    }
  }
  const out=bs.filter(b=>b.x0<2||b.x1>W-2||b.y0<2||b.y1>H-2)
              .map(b=>'「'+b.s.slice(0,12)+'」越界');
  const c0=CARD_X(), c1=c0+CARD_W;
  const hit=bs.filter(b=>b.x1>c0&&b.x0<c1&&b.y1>CARD_Y&&b.y0<CARD_Y+320)
              .map(b=>'「'+b.s.slice(0,12)+'」被信息卡压');
  return bad.concat(out,hit);
}
const fails=[];
for(const propAxis of [0,1,2]){
  for(const [az,el] of CAMS_BY_PROP[propAxis]){
    cam.az=az; cam.el=el; cam.zoom=1.05; cam.px=0; cam.py=0;
    for(const t of [0.6, 3.2]){
      const bs=grab({propAxis, t});
      const bad=check('az='+az+'/'+el+' prop='+AXN[propAxis]+' t='+t, bs);
      if(bad.length) fails.push('az='+az+' el='+el+' prop='+AXN[propAxis]+' t='+t+' → '+bad.slice(0,2).join(' ; '));
    }
  }
}
text=Otext;
ok('视觉：标签不重叠 / 不越界 / 不被信息卡压（'+scenes+' 个画面 × '+labels+' 个标签）', fails.length===0, fails.slice(0,3).join(' ; '));
R.push('DATA|视觉扫查|画面 '+scenes+' 个　标签 '+labels+' 个　最大重叠 '+(worst*100).toFixed(0)+'%（'+worstTag+'）');
/* 复位 */
cam.az=-0.95; cam.el=0.42; cam.zoom=1.05; cam.px=0; cam.py=0;
state.propAxis=0; state.eAxis=1; state.eSign=1; state.t=0; needsRender=true;
return R.join('\n')+'\nDONE';
})()
