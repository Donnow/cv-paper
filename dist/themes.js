'use strict';
(function(){
 const items=[
 ['clean','留白','原有版式 · 清晰段落','#244c42'],
 ['line','细线','原有版式 · 居中抬头','#303b41'],
 ['autumn','秋风款','炭灰抬头与实底章节','#39393a'],
 ['minimal','极简','无边框 · 文本优先','#5974d4'],
 ['simple','简洁大方','细线与侧标','#262a2e'],
 ['basic','基础','衬线抬头 · 传统文档','#4b6a8f'],
 ['dark','深色','深蓝抬头 · 白色正文','#202b3d'],
 ['portrait','通用 · 证件照','抬头右侧本地照片','#5974d4'],
 ['github','GitHub 概览','等宽标签与灰色章节条','#24292f'],
 ['grand-photo','大气 · 证件照','蓝色宽抬头与本地照片','#244d72'],
 ['grand-red','大气红色','暖红色块与醒目抬头','#d66969'],
 ['red','红色','红色章节竖线','#b75d5d'],
 ['one','一页纸','紧凑间距 · 适合短版','#252222'],
 ['one-dark','一页纸 · 深色','紧凑间距 · 深蓝抬头','#273349'],
 ['split','双栏章节','左栏章节名 · 右栏内容','#345a64']
 ].map(([id,name,desc,accent])=>({id,name,desc,accent,photo:['portrait','grand-photo'].includes(id),compact:id.startsWith('one')}));
 const get=id=>items.find(x=>x.id===id)||items[0];
 if(typeof module!=='undefined'&&module.exports)module.exports={items,get};
 else window.CVThemes={items,get};
})();
