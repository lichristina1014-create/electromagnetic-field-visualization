/* 5.1 视觉判据（屏幕空间）—— 跑法见 chk51.js 头注。
   ⚠️ grab 必须先 setupCamera() 再 buildScene()。
   ★ v2：标签只剩 3 个世界锚点（B(t) / 锅底 / 线圈），主要风险是压到
     左上徽标、右上信息卡、底部波形条这三块 HUD。 */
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
const CAMS=[[-1.02,0.86],[-0.30,0.62],[0.90,1.05],[2.45,0.72]];
const BADGE={x0:14,y0:52,x1:262,y1:128};
const WAVER=()=>waveRect();
let scenes=0, labels=0, worst=0, worstTag='';
function grab(extra){
  boxes.length=0;
  if(extra) Object.assign(state,extra);
  setupCamera(); buildScene();
  scenes++; labels+=boxes.length;
  return boxes.slice();
}
const hitRect=(b,r)=>b.x1>r.x&&b.x0<r.x+r.w&&b.y1>r.y&&b.y0<r.y+r.h;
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
  const out=bs.filter(b=>b.x0<2||b.x1>W-2||b.y0<2||b.y1>H-2).map(b=>'「'+b.s.slice(0,12)+'」越界');
  const c0=CARD_X();
  const card={x:c0,y:CARD_Y,w:CARD_W,h:200};
  const hitCard=bs.filter(b=>hitRect(b,card)).map(b=>'「'+b.s.slice(0,12)+'」被信息卡压');
  const hitBadge=bs.filter(b=>hitRect(b,BADGE)).map(b=>'「'+b.s.slice(0,12)+'」被徽标压');
  const hitWave=bs.filter(b=>hitRect(b,WAVER())).map(b=>'「'+b.s.slice(0,12)+'」被波形条压');
  return bad.concat(out,hitCard,hitBadge,hitWave);
}
const fails=[];
for(const [az,el] of CAMS){
  cam.az=az; cam.el=el; cam.zoom=1.1; cam.px=0; cam.py=0;
  for(const t of [0.12, 0.62]){
    for(const cfg of [{rPot:R_POT,mat:'steel'},{rPot:0.070,mat:'alu'}]){
      const bs=grab({t, rPot:cfg.rPot, mat:cfg.mat});
      const bad=check('az='+az+'/'+el+' t='+t+' r='+cfg.rPot, bs);
      if(bad.length) fails.push('az='+az+' el='+el+' t='+t+' r='+cfg.rPot+' → '+bad.slice(0,2).join(' ; '));
    }
  }
}
text=Otext;
ok('视觉：标签不重叠 / 不越界 / 不压 HUD（'+scenes+' 个画面 × '+labels+' 个标签）', fails.length===0, fails.slice(0,3).join(' ; '));
R.push('DATA|视觉扫查|画面 '+scenes+' 个　标签 '+labels+' 个　最大重叠 '+(worst*100).toFixed(0)+'%（'+worstTag+'）');
cam.az=-1.02; cam.el=0.86; cam.zoom=1.1; cam.px=0; cam.py=0;
state.t=0; state.rPot=R_POT; state.mat='steel'; needsRender=true;
return R.join('\n')+'\nDONE';
})()
