'use strict';
const $=s=>document.querySelector(s);
const source=$('#source'),cv=$('#bodyCV'),paper=$('#paper'),stage=$('#stage'),wrap=$('#paperWrap'),fit=$('#fit'),save=$('#save');
const key='cv-paper.draft.v1';
const sample=[
 '# 林舟 · Go 后端开发工程师',
 '北京 · [linzhou@example.com](mailto:linzhou@example.com) · [作品集](https://example.com)',
 '',
 '## 工作经历',
 '::: left',
 '### 示例科技 · 后端开发工程师',
 ':::',
 '',
 '::: right',
 '2024.07 – 2026.10',
 ':::',
 '',
 '- 负责订单服务与库存接口；把幂等校验下沉到服务层，避免网络重试导致的重复扣减。',
 '- 为关键接口补充延迟和错误监控，按调用链区分数据库、缓存和下游超时。',
 '',
 '## 项目经历',
 '::: left',
 '### LLM 网关 · 个人项目',
 ':::',
 '::: right',
 'Go / Redis / Docker',
 ':::',
 '',
 '- 统一不同模型服务的请求协议，支持流式响应、请求取消和按供应商路由。',
 '- 用可复现的压测场景比较首包延迟与吞吐，分开记录客户端排队和上游响应。',
 '',
 '## 技能',
 '- **语言与基础设施**：Go、PostgreSQL、Redis、Docker。',
 '- **工程实践**：HTTP 服务、并发与取消、集成测试、线上故障排查。',
 '',
 '## 教育经历',
 '::: left',
 '### 示例大学 · 计算机科学与技术',
 ':::',
 '::: right',
 '2020.09 – 2024.06',
 ':::'
].join('\n');
let persisted=null;
try{persisted=JSON.parse(localStorage.getItem(key)||'null')}catch{}
source.value=typeof persisted?.value==='string'?persisted.value:sample;
let style=CVThemes.get(persisted?.theme),palette={},photo='';
const colorPattern=/^#[\da-f]{6}$/i;
if(persisted?.palette)for(const t of CVThemes.items){const c=persisted.palette[t.id];if(typeof c==='string'&&colorPattern.test(c))palette[t.id]=c}
const validPhoto=x=>typeof x==='string'&&x.length<900000&&/^data:image\/jpeg;base64,[a-z\d+/]+=*$/i.test(x);
if(validPhoto(persisted?.photo))photo=persisted.photo;
fit.checked=persisted?.fit!==false;
function store(){
 try{localStorage.setItem(key,JSON.stringify({value:source.value,theme:style.id,fit:fit.checked,palette,photo}));save.textContent='草稿仅保存在当前浏览器';}
 catch{save.textContent='本地保存不可用，请下载 Markdown';}
}
function scalePreview(){
 const actual=paper.offsetWidth;if(!actual||!stage.clientWidth)return;
 const available=stage.clientWidth-parseFloat(getComputedStyle(stage).paddingLeft)-parseFloat(getComputedStyle(stage).paddingRight);
 const scale=Math.max(.1,Math.min(1,available/actual));
 paper.style.transform='scale('+scale+')';
 wrap.style.width=(actual*scale)+'px';
 wrap.style.height=(paper.offsetHeight*scale)+'px';
}
function layout(){
 paper.dataset.theme=style.id;
 const page=paper.clientWidth/210*297;
 const pad=2*parseFloat(getComputedStyle(paper).paddingTop);
 paper.dataset.density=style.compact?'compact':'normal';
 const excess=()=>cv.getBoundingClientRect().height/(paper.getBoundingClientRect().width/paper.offsetWidth||1)+pad-page;
 if(fit.checked&&!style.compact&&excess()>-4){
  paper.dataset.density='snug';
  if(excess()>-4)paper.dataset.density='compact';
 }
 const overflow=excess()>-4;
 paper.dataset.overflow=String(overflow);
 const fitted=!style.compact&&paper.dataset.density!=='normal';
 $('#fitStatus').textContent=!source.value.trim()?'开始输入后查看排版':overflow?'内容超过一页，打印时分页':fitted?'已收紧行距与留白 · A4 一页':'当前内容可放入一页';
 scalePreview();
}
function refresh(){
 cv.innerHTML=CVRender.render(source.value);
 // Keep Markdown untouched. Wrappers are presentation only and preserve source order.
 const header=document.createElement('header');header.className='cv-header';
 const all=[...cv.children],sectionStart=all.findIndex(e=>e.tagName==='H2');
 const headerNodes=all.slice(0,sectionStart<0?all.length:sectionStart);
 // Without named sections, keep body paragraphs outside the header.
 const firstHeader=headerNodes[0]?.tagName==='H1';
 if(firstHeader){
  const stop=headerNodes.findIndex((e,i)=>i&&!(e.classList.contains('contact')||e.classList.contains('cv-cols')));
  for(const e of headerNodes.slice(0,stop<0?undefined:stop))header.append(e);
 }
 if(firstHeader||style.photo&&photo){
  if(style.photo&&photo){const image=document.createElement('img');image.src=photo;image.alt='证件照';image.className='cv-portrait';header.append(image);header.classList.add('has-photo')}
  cv.prepend(header);
 }
 let content=null;
 for(const e of [...cv.children]){
  if(e.tagName==='H2'){
   const section=document.createElement('section');section.className='cv-section';
   content=document.createElement('div');content.className='cv-section-body';
   e.before(section);section.append(e,content);
  }else if(content)content.append(e);
 }
 const h=cv.querySelector('h1');document.title=h?.textContent.trim().slice(0,80)||'简历排版室 · Markdown 简历';
 $('#length').textContent=source.value.length+' 字符'; layout();
}
let frame=0;
source.addEventListener('input',()=>{store();if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()});});
fit.onchange=()=>{store();layout()};
const gallery=$('#themeGallery'),themeDialog=$('#themes'),accent=$('#accent');
function setAccent(color){
 const rgb=color.slice(1).match(/../g).map(x=>parseInt(x,16)/255);
 const l=rgb.map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
 paper.style.setProperty('--theme-accent',color);
 paper.style.setProperty('--hero-ink',l>.179?'#121212':'#fff');
}
function applyTheme(){
 $('#themeName').textContent=style.name;
 $('#themeOptions').hidden=false;
 $('#photoActions').hidden=!style.photo;
 $('#removePhoto').hidden=!photo;
 $('#photoStatus').textContent=style.photo?'照片仅存在当前浏览器，不会上传':'';
 const color=palette[style.id]||style.accent;
 accent.value=color;
 setAccent(color);
 for(const b of gallery.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.style===style.id));
 refresh();
}
CVThemes.items.forEach(t=>{
 const b=document.createElement('button');b.type='button';b.className='theme-tile';b.dataset.style=t.id;
 const mini=document.createElement('span');mini.className='theme-mini';mini.dataset.mini=t.id;mini.style.setProperty('--swatch',t.accent);mini.setAttribute('aria-hidden','true');
 for(let i=0;i<4;i++)mini.append(document.createElement('i'));
 if(t.photo){const pic=document.createElement('b');mini.append(pic)}
 const name=document.createElement('strong');name.textContent=t.name;
 const desc=document.createElement('small');desc.textContent=t.desc;
 b.append(mini,name,desc);gallery.append(b);
 b.onclick=()=>{style=t;store();applyTheme();themeDialog.close()};
});
$('#chooseTheme').onclick=()=>{themeDialog.showModal();gallery.querySelector('[aria-pressed=true]')?.focus()};
accent.oninput=()=>{palette[style.id]=accent.value;setAccent(accent.value);store()};
$('#resetAccent').onclick=()=>{delete palette[style.id];store();applyTheme()};
const photoFile=$('#photoFile');
$('#uploadPhoto').onclick=()=>photoFile.click();
$('#removePhoto').onclick=()=>{photo='';store();applyTheme()};
photoFile.onchange=async()=>{
 const file=photoFile.files?.[0];photoFile.value='';if(!file)return;
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>8*1024*1024){$('#photoStatus').textContent='请选择 8 MB 以内的 JPG、PNG 或 WebP';return}
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();image.src=url;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=260;canvas.height=340;
  const ratio=Math.max(260/image.naturalWidth,340/image.naturalHeight);
  const w=image.naturalWidth*ratio,h=image.naturalHeight*ratio,ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,260,340);ctx.drawImage(image,(260-w)/2,(340-h)/2,w,h);
  photo=canvas.toDataURL('image/jpeg',.86);store();applyTheme();
 }catch{$('#photoStatus').textContent='无法读取这张图片，原照片未更换'}
 finally{URL.revokeObjectURL(url)}
};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
 document.body.dataset.view=b.dataset.view;
 for(const t of document.querySelectorAll('[data-view]'))t.setAttribute('aria-pressed',String(t===b));
 if(b.dataset.view==='preview')layout();
};
new ResizeObserver(scalePreview).observe(stage);
$('#help').onclick=()=>$('#guide').showModal();
const items={section:'\n## 章节标题\n\n',columns:'\n::: left\n### 公司 / 项目\n:::\n\n::: right\n2025.01 – 至今\n:::\n\n',table:'\n| 公司 / 项目 | 岗位 / 技术栈 | 时间 |\n| :--- | :---: | ---: |\n| 示例科技 | Go 后端 | 2025.01 – 至今 |\n\n'};
for(const b of document.querySelectorAll('[data-insert]'))b.onclick=()=>{
 source.focus();
 const snippet=items[b.dataset.insert];
 if(!document.execCommand('insertText',false,snippet)){
  source.setRangeText(snippet,source.selectionStart,source.selectionEnd,'end');source.dispatchEvent(new Event('input'));
 }
};
$('#in').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>1024*1024){save.textContent='文件超过 1 MB，未导入';return}
 try{
  const incoming=(await f.text()).replace(/^\uFEFF/,'');
  if(source.value!==sample&&source.value.trim()&&source.value!==incoming&&!confirm('导入会替换当前草稿。确定继续？'))return;
  source.value=incoming;store();refresh();
 }catch{save.textContent='无法读取文件，草稿未改动';}
};
$('#out').onclick=()=>{
 const blob=new Blob([source.value],{type:'text/markdown;charset=utf-8'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');
 a.download='简历.md';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
$('#print').onclick=()=>{refresh();window.print()};

applyTheme();
