const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='en'?'en':'zh', category=params.get('category')||'', scene=Math.max(0,Math.min(3,Number(params.get('scene'))||0)), page=Math.max(1,Number(params.get('page'))||1),data,results=[],activeId;
const PAGE_SIZE=12;
const texts={
zh:{title:'发现你的下一个画图 Skill。',intro:'看作品，选方法。照片、插画、海报与更多创作方向。',all:'全部',search:'名称 / 作者 / 视觉风格 / 用途',placeholder:'试试「水墨」「人像」「猫狗」「Logo」…',clear:'清除',source:'作者项目 ↗',full:'高清样例 ↗',guide:'作者案例 ↗',detail:'查看详情',empty:'没有找到匹配结果。试试更短的关键词，或清除分类。',pending:'统一输入样例待补充',machine:'给你看作品，也给 Agent 读方法。',machineCopy:'结构化目录保留来源、输入输出和许可。让 Agent 按任务发现合适的方法。',credit:'作品与方法归原作者所有 · 请遵守各自许可',sample:['人造 / 建筑','自然 / 景观','人物 / 道具','动物 / 互动'],chips:['水墨','人像','拼贴','海报','像素','Logo','明信片'],sort:'排序',order:'目录顺序',az:'名称 A–Z',prev:'上一页',next:'下一页'},
en:{title:'Find your next ImageGen skill.',intro:'See the work. Choose the method. Photography, illustration, posters and more.',all:'All skills',search:'Name / creator / style / use case',placeholder:'Try “watercolor”, “portrait”, “cat”, “logo”…',clear:'Clear',source:'Creator ↗',full:'Full-size samples ↗',guide:'Author examples ↗',detail:'View details',empty:'No matches. Try a shorter query or clear the category.',pending:'Shared-input samples pending',machine:'Visuals for you. Methods for your agent.',machineCopy:'A structured catalog retaining sources, input/output and licenses. Discover methods by task.',credit:'Methods and works belong to their creators · Respect individual licenses',sample:['Built / Architecture','Nature / Landscape','People / Props','Animals / Interaction'],chips:['watercolor','portrait','collage','poster','pixel','logo','postcard'],sort:'Sort',order:'Catalog order',az:'Name A–Z',prev:'Previous',next:'Next'}
};
const synonyms=[['人像','人物','portrait','people'],['水墨','ink wash','ink-wash'],['水彩','watercolor'],['猫狗','动物','宠物','cat','dog','animal','pet'],['拼贴','collage'],['像素','pixel','sprite'],['明信片','postcard'],['海报','poster'],['商标','标志','logo'],['界面','ui','interface'],['演示','ppt','slides','presentation']];
const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
function score(s,query){
 if(!query)return 1;
 const name=normalize(s.zh.name+' '+s.en.name+' '+s.id),author=normalize(s.zh.fields.Author+' '+s.en.fields.Author),body=normalize([s.zh.description,s.en.description,s.zh.category,s.en.category,s.zh.fields.Input,s.zh.fields.Output,s.en.fields.Input,s.en.fields.Output].join(' '));
 let total=0;
 for(const token of normalize(query).split(' ')){
  const group=synonyms.find(g=>g.some(w=>normalize(w)===token))||[token];
  let best=0;
  for(const word of group){const w=normalize(word);best=Math.max(best,name===w?100:name.includes(w)?40:author.includes(w)?30:body.includes(w)?8:0);}
  if(!best)return 0;total+=best;
 }
 return total;
}
function repo(path){return data.repository+'/blob/main/'+path;}
function sync(){const u=new URL(location);for(const[k,v]of Object.entries({lang,category,q:$('#search').value,scene,page,sort:$('#sort').value}))v!==''?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u);}
function thumb(s){return s.thumbnails[scene]||s.preview;}
function sampleName(path){const i=Number(path.split('/').pop().slice(0,2))-1;return texts[lang].sample[i]||path;}
function showDetail(s){
 activeId=s.id;const t=texts[lang],v=s[lang],index=results.findIndex(x=>x.id===s.id);
 $('#detail-position').textContent=(index+1)+' / '+results.length;
 $('#previous-skill').disabled=index<=0;$('#next-skill').disabled=index>=results.length-1;
 $('#previous-skill').setAttribute('aria-label',lang==='zh'?'上一个 Skill':'Previous skill');
 $('#next-skill').setAttribute('aria-label',lang==='zh'?'下一个 Skill':'Next skill');
 $('#detail-content').innerHTML='<p class="eyebrow">'+esc(v.category)+'</p><h2>'+esc(v.name)+'</h2><p>'+esc(v.description)+'</p>'+(s.images.length?'<div class="detail-images">'+s.images.map((im,i)=>'<a href="'+repo(im)+'" target="_blank" rel="noopener"><img src="'+s.thumbnails[i]+'" alt="'+esc(sampleName(im))+'" loading="lazy"><span>'+esc((s.variants.length>1?im.split('/')[1]+' · ':'')+sampleName(im))+' ↗</span></a>').join('')+'</div>':'<p class="pending">'+t.pending+'</p>')+'<dl>'+Object.entries(v.fields).map(([k,x])=>'<dt>'+esc(k)+'</dt><dd>'+esc(x||'—')+'</dd>').join('')+'</dl><p><a href="'+s.source+'" target="_blank" rel="noopener">'+t.source+'</a> · <a href="'+(s.images.length?repo(s.examples):s.source+'#readme')+'" target="_blank" rel="noopener">'+(s.images.length?t.full:t.guide)+'</a></p>';
 if(!$('#detail').open)$('#detail').showModal();$('#detail').scrollTop=0;
}
function button(text,fn,selected){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;if(selected!==undefined)b.setAttribute('aria-pressed',String(selected));return b;}
function turn(n){page=n;render();$('.browse').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});$('#pagination button[aria-current="page"]')?.focus({preventScroll:true});}
function render(){
 const t=texts[lang];document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 for(const[id,value]of Object.entries({title:t.title,intro:t.intro,'search-label':t.search,clear:t.clear,'machine-title':t.machine,'machine-copy':t.machineCopy,credit:t.credit,'sort-label':t.sort}))$('#'+id).textContent=value;
 $('#language').textContent=lang==='zh'?'English':'中文';$('#search').placeholder=t.placeholder;
 $('#sort').options[0].textContent=t.order;$('#sort').options[1].textContent=t.az;
 const cats=[...new Set(data.skills.map(s=>s.zh.category))];
 $('#stats').textContent=data.skills.length+' SKILLS · '+data.skills.reduce((n,s)=>n+s.images.length,0)+' OUTPUTS · '+cats.length+' CATEGORIES';
 $('#filters').replaceChildren(button(t.all,()=>{category='';page=1;render();},!category),...cats.map(c=>{const v=data.skills.find(s=>s.zh.category===c)[lang].category;return button(v,()=>{category=c;page=1;render();},c===category);}));
 $('#scenes').replaceChildren(...t.sample.map((c,i)=>button(c,()=>{scene=i;render();},i===scene)));
 $('#suggestions').replaceChildren(...t.chips.map(c=>button(c,()=>{$('#search').value=c;page=1;render();})));
 const query=$('#search').value;
 results=data.skills.map((s,i)=>({s,i,score:score(s,query)})).filter(x=>x.score>0&&(!category||x.s.zh.category===category)).sort((a,b)=>$('#sort').value==='name'?a.s[lang].name.localeCompare(b.s[lang].name,lang):b.score-a.score||(!query?Number(b.s.images.length>0)-Number(a.s.images.length>0):0)||a.i-b.i).map(x=>x.s);
 const pages=Math.max(1,Math.ceil(results.length/PAGE_SIZE));page=Math.max(1,Math.min(page,pages));
 $('#count').textContent=results.length+' / '+data.skills.length;$('#empty').hidden=results.length>0;$('#empty').textContent=t.empty;
 $('#grid').innerHTML=results.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(s=>'<article class="card"><button class="art" data-id="'+s.id+'" aria-label="'+esc(t.detail+' '+s[lang].name)+'"><img src="'+thumb(s)+'" alt="'+esc(s[lang].name)+'" loading="lazy" decoding="async"></button><div class="card-body"><div class="card-top"><span class="tag">'+esc(s[lang].category)+'</span><h2 title="'+esc(s[lang].name)+'">'+esc(s[lang].name)+'</h2></div><p>'+esc(s[lang].description)+'</p><div class="author">'+esc(s[lang].fields.Author)+(s.images.length?' · '+s.images.length+(lang==='zh'?' 张实测输出':' generated outputs'):' · '+t.pending)+'</div><div class="card-links"><a href="'+s.source+'" target="_blank" rel="noopener">'+t.source+'</a><a href="'+(s.images.length?repo(s.examples):s.source+'#readme')+'" target="_blank" rel="noopener">'+(s.images.length?t.full:t.guide)+'</a></div></div></article>').join('');
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>showDetail(data.skills.find(s=>s.id===b.dataset.id)));
 const previous=button('← '+t.prev,()=>turn(page-1));previous.disabled=page===1;
 const next=button(t.next+' →',()=>turn(page+1));next.disabled=page===pages;
 $('#pagination').replaceChildren(previous,...Array.from({length:pages},(_,i)=>{const b=button(String(i+1),()=>turn(i+1));if(page===i+1)b.setAttribute('aria-current','page');return b;}),next);sync();
}
$('#search').value=params.get('q')||'';$('#sort').value=params.get('sort')==='name'?'name':'default';
$('#search').oninput=()=>{page=1;if(data)render();};$('#clear').onclick=()=>{$('#search').value='';category='';page=1;render();$('#search').focus();};
$('#sort').onchange=()=>{page=1;render();};$('#language').onclick=()=>{lang=lang==='zh'?'en':'zh';render();if($('#detail').open)showDetail(data.skills.find(s=>s.id===activeId));};$('#close').onclick=()=>$('#detail').close();
function adjacent(delta){const i=results.findIndex(s=>s.id===activeId),s=results[i+delta];if(s)showDetail(s);}
$('#previous-skill').onclick=()=>adjacent(-1);$('#next-skill').onclick=()=>adjacent(1);
document.addEventListener('keydown',e=>{if($('#detail').open){if(e.key==='ArrowLeft')adjacent(-1);if(e.key==='ArrowRight')adjacent(1);}else if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#search').focus();}});
fetch('catalog/gallery.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(d=>{data=d;render();}).catch(()=>{$('#empty').hidden=false;$('#empty').textContent='目录加载失败 / Catalog unavailable. Please reload.';});

