/* 全站 nav 移除 5.8（电磁波传播实验室，与 6.1/6.2 重复下线）+ bump ?v=20261214r1 → r2
   处理对象：
   - 11 个生成物的 nav 源（不含 5.8 自己的 navWL——它整页下线）
   - 6.1/6.2 的 nav 源（含 5.8 href 行）
   - 7 个直接编辑页（index.html / 1.2 / 1.3 / 1.4 / 1.5 / 2.1 / 2.3）
   断言：5.8 行恰好 1 处、移除后 ch5-8 归零；版本戳逐文件计数。 */
const fs=require('fs');
const ROOT='/Users/lichenlu/Documents/教学/电磁场与电磁波可视化探索/知识点ppt/电磁场可视化平台';
const TARGETS=[
  'tests/2.2-anim/new_a.js','tests/2.4-gauss/nav24.js','tests/2.5-pcb/app1.js',
  'tests/3.1-current-density/nav31.js','tests/3.2-static-field/nav32.js',
  'tests/4.1-magnetic-flux/nav41.js','tests/4.2-magnetization/nav42.js',
  'tests/5.1-faraday/nav51.js','tests/5.2-displacement/nav52.js',
  'tests/5.4-boundary/nav54.js','tests/5.6-poynting/nav56.js',
  'tests/6.1-ideal-wave/nav61.js','tests/6.2-lossy-wave/nav62.js',
  'index.html','1.2-vector-algebra.htm','1.3-directional-derivative.htm',
  '1.4-divergence-flux.htm','1.5-curl-circulation.htm',
  '2.1-field-charge-density.htm','2.3-dielectric-polarization.htm',
];
const V_OLD='20261214r1', V_NEW='20261214r2';
const ROW='    { id:\'ch5-8\', t:\'5.8 电磁波传播实验室 ★\', ready:true, href:\'5.8-wave-lab.htm?v='+V_OLD+'\' },\n';

for(const rel of TARGETS){
  const p=ROOT+'/'+rel;
  let s=fs.readFileSync(p,'utf8');
  /* 1) 移除 5.8 行（唯一断言） */
  const nR=s.split(ROW).length-1;
  if(nR!==1) throw new Error('❌ '+rel+' 5.8 行命中 '+nR+' 次（应唯一）');
  s=s.replace(ROW,'');
  if(s.includes('ch5-8')) throw new Error('❌ '+rel+' 移除后仍有 ch5-8 残留');
  /* 2) bump 版本戳 */
  const nV=s.split('?v='+V_OLD).length-1;
  if(nV<1) throw new Error('❌ '+rel+' 没有 ?v='+V_OLD+' 可 bump');
  s=s.split('?v='+V_OLD).join('?v='+V_NEW);
  fs.writeFileSync(p,s);
  console.log('✅',rel,'｜已去 5.8｜bump',nV,'处');
}
console.log('全部完成');
