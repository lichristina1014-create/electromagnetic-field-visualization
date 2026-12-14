/* 全站 nav 升级：加"第 6 章 · 平面电磁波"组（6.1/6.2）+ bump ?v=20261209r1 → 20261214r1
   处理对象：
   - 12 个生成物的 nav 源（tests 下各目录，改完必须重跑各自 build）
   - 7 个直接编辑页（index.html / 1.2 / 1.3 / 1.4 / 1.5 / 2.1 / 2.3）
   不打补丁：6.1/6.2 自己的 nav（已手写新版）。
   ⚠️ 注释里别写"星号+斜杠"组合（tests 下…），会提前终止块注释 —— 本脚本首版就踩了。 */
const fs=require('fs');
const ROOT='/Users/lichenlu/Documents/教学/电磁场与电磁波可视化探索/知识点ppt/电磁场可视化平台';
const NAV_SOURCES=[
  'tests/2.2-anim/new_a.js','tests/2.4-gauss/nav24.js','tests/2.5-pcb/app1.js',
  'tests/3.1-current-density/nav31.js','tests/3.2-static-field/nav32.js',
  'tests/4.1-magnetic-flux/nav41.js','tests/4.2-magnetization/nav42.js',
  'tests/5.1-faraday/nav51.js','tests/5.2-displacement/nav52.js',
  'tests/5.4-boundary/nav54.js','tests/5.6-poynting/nav56.js','tests/5.8-wave-lab/navWL.js',
];
const DIRECT_PAGES=[
  'index.html','1.2-vector-algebra.htm','1.3-directional-derivative.htm',
  '1.4-divergence-flux.htm','1.5-curl-circulation.htm',
  '2.1-field-charge-density.htm','2.3-dielectric-polarization.htm',
];
const V_OLD='20261209r1', V_NEW='20261214r1';
const GROUP6=`  { ch:'第 6 章 · 平面电磁波', items:[
    { id:'ch6-1', t:'6.1 理想介质中的均匀平面波', ready:true, href:'6.1-ideal-wave.htm?v=${V_NEW}' },
    { id:'ch6-2', t:'6.2 损耗媒质中的均匀平面波', ready:true, href:'6.2-lossy-wave.htm?v=${V_NEW}' },
  ]},
`;
const ANCHOR='  ]},\n];';

for(const rel of NAV_SOURCES.concat(DIRECT_PAGES)){
  const p=ROOT+'/'+rel;
  let s=fs.readFileSync(p,'utf8');
  if(s.includes('ch6-1')) throw new Error('❌ '+rel+' 已含第 6 章组（重复执行？）');
  /* 1) bump 版本戳 */
  const nV=s.split('?v='+V_OLD).length-1;
  if(nV<1) throw new Error('❌ '+rel+' 没有 ?v='+V_OLD+' 可 bump');
  s=s.split('?v='+V_OLD).join('?v='+V_NEW);
  /* 2) 锚点唯一 ⇒ 插入第 6 章组 */
  const nA=s.split(ANCHOR).length-1;
  if(nA!==1) throw new Error('❌ '+rel+' 锚点命中 '+nA+' 次（应唯一）');
  s=s.replace(ANCHOR,'  ]},\n'+GROUP6+'];');
  if(s.split('ch6-1').length-1!==1) throw new Error('❌ '+rel+' 插入后 ch6-1 数不对');
  fs.writeFileSync(p,s);
  console.log('✅',rel,'｜bump',nV,'处｜已插第 6 章组');
}
console.log('全部完成');
