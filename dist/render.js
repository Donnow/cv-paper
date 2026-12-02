'use strict';
(function(){
 const esc=s=>s.replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
 const safe=s=>{try{return /^(https?:|mailto:|tel:)$/.test(new URL(s).protocol)?esc(s):null}catch{return null}};
 const icons={
  email:'M2 4h12v8H2zM2 4l6 5 6-5',github:'M5 4L1.5 8 5 12m6-8 3.5 4-3.5 4m-2-9-2 10',
  blog:'M6 5H4a3 3 0 000 6h2m4-6h2a3 3 0 010 6h-2M5 8h6',weixin:'M2 4h12v7H7l-4 2v-2H2z',
  phone:'M5 2H3c-1 0-1 2-1 3 1 4 4 7 8 8h2l2-2-3-2-2 1-3-3 1-2z',
  location:'M8 14s4-4.5 4-7a4 4 0 00-8 0c0 2.5 4 7 4 7zM8 6v2'
 };
 function icon(k){const d=Object.hasOwn(icons,k)?icons[k]:icons.blog;return '<svg class="resume-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'}
 function iconText(s,depth){
  const tag=/^icon:([a-z][a-z0-9-]{0,19})(?:\s+(.+))$/i.exec(s);
  return tag?icon(tag[1].toLowerCase())+inline(tag[2],depth+1):inline(s,depth+1);
 }
 function inline(s,depth=0){
  if(depth>5)return esc(s);
  const re=/\\([\\|*_\x60~\[\]])|`([^`]+)`|!?\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|__(.+?)__|\*([^*]+)\*|~~(.+?)~~/g;
  let out='',last=0;
  for(const m of s.matchAll(re)){
   out+=esc(s.slice(last,m.index));last=m.index+m[0].length;
   if(m[1])out+=esc(m[1]);
   else if(m[2])out+='<code>'+esc(m[2])+'</code>';
   else if(m[3]){const target=m[0][0]!=='!'&&safe(m[4]);out+=target?'<a href="'+target+'" target="_blank" rel="noopener noreferrer">'+iconText(m[3],depth)+'</a>':esc(m[3]);}
   else if(m[5]||m[6])out+='<strong>'+inline(m[5]||m[6],depth+1)+'</strong>';
   else if(m[7])out+='<em>'+inline(m[7],depth+1)+'</em>';
   else out+='<del>'+inline(m[8],depth+1)+'</del>';
  }
  return out+esc(s.slice(last));
 }
 const heading=/^ {0,3}(#{1,6})\s+(.+)$/;
 const mark=/^( *)(?:([-*+])|(\d+)\.)\s+(.+)$/;
 const box=/^\s*:::\s*(left|center|right)\s*$/i;
 const close=/^\s*:::\s*$/;
 const fence=/^ {0,3}(`{3,}|~{3,})/;
 const cells=s=>s.trim().replace(/^\|/,'').replace(/(?<!\\)\|$/,'').split(/(?<!\\)\|/).map(x=>x.trim());
 const isTable=(a,b)=>a?.includes('|')&&b?.includes('|')&&cells(a).length===cells(b).length&&cells(b).every(x=>/^:?-{3,}:?$/.test(x));
 function blocks(lines,columns=true,depth=0){
  let html='',i=0,hasTitle=false;
  const at=i=>lines[i]??'';
  const starts=i=>!at(i).trim()||heading.test(at(i))||mark.test(at(i))||box.test(at(i))||fence.test(at(i))||/^\s*(?:-{3,}|>)/.test(at(i))||isTable(at(i),at(i+1));
  while(i<lines.length){
   const s=at(i);if(!s.trim()){i++;continue}
   if(columns&&box.test(s)&&lines.slice(i+1).some(x=>close.test(x))){
    const entries=[];
    while(i<lines.length){
     const m=box.exec(at(i));if(!m||entries.some(e=>e[0]===m[1].toLowerCase()))break;
     let j=i+1;while(j<lines.length&&!close.test(at(j))&&!box.test(at(j)))j++;
     if(!close.test(at(j)))break;
     entries.push([m[1].toLowerCase(),blocks(lines.slice(i+1,j),false,depth+1)]);
     i=j+1;while(i<lines.length&&!at(i).trim())i++;
    }
    if(entries.length){html+='<div class="cv-cols" data-cols="'+entries.length+'">'+entries.map(([pos,c])=>'<div class="cv-col '+pos+'">'+c+'</div>').join('')+'</div>';continue}
   }
   const h=heading.exec(s);
   if(h){const level=h[1].length;html+='<h'+level+'>'+inline(h[2])+'</h'+level+'>';hasTitle||=level===1;i++;continue}
   if(/^\s*-{3,}\s*$/.test(s)){html+='<hr>';i++;continue}
   if(fence.test(s)){const marker=fence.exec(s)[1];i++;const code=[];while(i<lines.length&&!(at(i).trim()[0]===marker[0]&&at(i).trim().split('').every(x=>x===marker[0])&&at(i).trim().length>=marker.length))code.push(at(i++));if(i<lines.length)i++;html+='<pre><code>'+esc(code.join('\n'))+'</code></pre>';continue}
   if(isTable(s,at(i+1))){
    const align=cells(at(i+1)).map(x=>x.endsWith(':')?(x.startsWith(':')?'center':'right'):(x.startsWith(':')?'left':'auto'));
    const name=['th','td'];
    const tr=(arr,k)=>'<tr>'+align.map((a,j)=>'<'+name[k]+' class="cell-'+a+'">'+inline(arr[j]||'')+'</'+name[k]+'>').join('')+'</tr>';
    html+='<table><thead>'+tr(cells(s),0)+'</thead>';i+=2;
    let rows='';while(at(i).trim()&&at(i).includes('|')&&cells(at(i)).length===align.length)rows+=tr(cells(at(i++)),1);
    html+='<tbody>'+rows+'</tbody></table>';continue;
   }
   if(mark.test(s)){
    function list(depth=0){
     const first=mark.exec(at(i)),indent=first[1].length,tag=first[2]?'ul':'ol';
     let code='<'+tag+(tag==='ol'&&first[3]!=='1'?' start="'+Number(first[3])+'"':'')+'>';
     for(let m;(m=mark.exec(at(i)))&&m[1].length===indent&&(m[2]?'ul':'ol')===tag;){
      code+='<li>'+inline(m[4]);i++;
      while(depth<20&&(m=mark.exec(at(i)))&&m[1].length>indent)code+=list(depth+1);
      code+='</li>';
     }
     return code+'</'+tag+'>';
    }
    html+=list();continue;
   }
   if(/^\s*>/.test(s)&&depth<5){
    const lines=[];while(/^\s*>/.test(at(i)))lines.push(at(i++).replace(/^\s*> ?/,''));html+='<blockquote>'+blocks(lines,false,depth+1)+'</blockquote>';continue;
   }
   const p=[s];i++;while(!starts(i)&&i<lines.length)p.push(at(i++));
   html+='<p'+(hasTitle?' class="contact"':'')+'>'+p.map(x=>iconText(x.trim(),depth)).join('<br>')+'</p>';hasTitle=false;
  }
  return html;
 }
 const render=s=>blocks(s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n'));
 if(typeof module!=='undefined'&&module.exports)module.exports={render};else window.CVRender={render};
})();
