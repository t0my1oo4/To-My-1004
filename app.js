const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const CATS=[['LOVE','사랑'],['CRUSH','짝사랑'],['BREAKUP','이별'],['FRIENDSHIP','우정'],['FAMILY','가족'],['DAILY','일상'],['SECRET','비밀'],['REGRET','후회와 미련'],['WORRIES','고민'],['ETC','기타']];
const ko=Object.fromEntries(CATS),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let user=null,admin=false,mode='stories',rows=[],limit=20,editing=null;
// 날개: 글자를 찍어 만든 깃털
$$('.wing').forEach(cv=>{const W=760,H=440,m=document.createElement('canvas');m.width=cv.width=W;m.height=cv.height=H;const d=m.getContext('2d'),o=cv.getContext('2d');
for(const s of[1,-1])for(const[n,k,al,wd]of[[17,1,.47,8],[15,.62,.72,9],[13,.34,1,10]])for(let i=0;i<n;i++){const t=i/(n-1),u=1-t,x=u*u*12+2*u*t*70+t*t*190,y=u*u*40-2*u*t*130-t*t*110,l=(90+110*Math.sin(t*2.2))*k;let a=(94-116*Math.pow(t,1.6))*Math.PI/180;if(s<0)a=Math.PI-a;d.save();d.translate(380+s*x,210+y);d.rotate(a);d.globalAlpha=al;d.beginPath();d.moveTo(0,0);d.quadraticCurveTo(l/2,-wd*2,l,0);d.quadraticCurveTo(l/2,wd*2,0,0);d.fill();d.restore()}
const p=d.getImageData(0,0,W,H).data,R='.:~!?7JY5PGB#&@';o.font='bold 9px monospace';o.textBaseline='top';o.fillStyle=getComputedStyle(cv).color;
for(let y=0;y<H;y+=8)for(let x=0;x<W;x+=5){const v=p[(y*W+x)*4+3];if(v>40)o.fillText(R[Math.min(14,v/255*13+Math.random()*2|0)],x,y)}
for(let i=0;i<260;i++){const y=300+Math.random()*Math.random()*140;o.fillText(R[Math.random()*6|0],380+(Math.random()-.5)*(440-y)*1.3,y)}});
$('#open').onclick=()=>$('#intro').classList.add('gone');
const C=window.CONFIG,db=C.url&&C.key&&window.supabase?supabase.createClient(C.url,C.key):null;
$('#setup').hidden=!!db;
let tt;function toast(m){$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',4000)}
async function api(q){if(!db){toast('데이터베이스 연결이 필요합니다.');throw 0}const{data,error}=await q();if(error){toast('처리하지 못했습니다: '+error.message);throw error}return data}
const opts=CATS.map(([e,k])=>`<option value="${e}">${e} — ${k}</option>`).join('');
$('#post').category.innerHTML='<option value="">카테고리 선택</option>'+opts;$('#cat').innerHTML='<option value="">전체 카테고리</option>'+opts;
async function counts(){const n={};if(db)(await api(()=>db.rpc('category_counts'))).forEach(r=>n[r.category]=r.n);$('#cats').innerHTML=CATS.map(([e,k])=>`<button data-cat="${e}"><b>${e}</b>${k}<small>${db?n[e]||0:'–'}개의 이야기</small></button>`).join('')}
async function recent(){if(!db)return;const r=await api(()=>db.rpc('list_posts',{lim:3}));rows=r;$('#recentList').innerHTML=r.map(p=>`<article data-id="${p.id}"><small>${p.category} ${ko[p.category]}</small><h4>${esc(p.title)}</h4><p class="clip">${esc(p.body)}</p></article>`).join('')||'<p>아직 이야기가 없습니다.</p>'}
async function load(){if(!db){$('#list').textContent='데이터베이스를 연결하면 이야기가 표시됩니다.';return}
rows=await api(()=>db.rpc('list_posts',{q:$('#q').value,cat:$('#cat').value,sort:$('#sort').value,mine:mode=='my',lim:limit}));
$('#list').innerHTML=rows.map(p=>`<article data-id="${p.id}"><small>${p.category} ${ko[p.category]}</small><h4>${esc(p.title)}</h4><p class="clip">${esc(p.body)}</p><small>${new Date(p.created_at).toLocaleDateString('ko-KR')}　공감 ${p.likes}</small></article>`).join('')||'<p>아직 이야기가 없습니다.</p>';$('#more').hidden=rows.length<limit}
async function reports(){const r=await api(()=>db.from('reports').select('*,posts(*)').eq('done',false).order('created_at'));
$('#reports').innerHTML=`<h3>신고·삭제 요청 ${r.length}건</h3>`+r.map(x=>`<article><small>${x.kind=='report'?'신고':'삭제 요청'}</small><h4>${esc(x.posts.title)}</h4><p class="body">${esc(x.posts.body)}</p><p>사유: ${esc(x.reason)}</p><button class="btn" data-del="${x.post_id}">게시글 삭제</button> <button class="btn" data-done="${x.id}">유지하고 처리 완료</button></article>`).join('')}
async function go(v){if(v=='admin'&&!admin)v='home';if(v=='my'&&!user)v='auth';
const list=['stories','my','admin'].includes(v);if(list){mode=v;limit=20}
const id=list?'stories':['auth','newpw','write','about'].includes(v)?v:'home';$$('.view').forEach(e=>e.hidden=e.id!=id);
$('#reports').hidden=v!='admin';$('#listTitle').textContent={stories:'STORIES',my:'MY PAGE',admin:'ADMIN'}[v]||'STORIES';
scrollTo(0,0);
if(list){await load();if(v=='admin'){await reports();const c=await api(()=>db.rpc('category_counts'));$('#listTitle').textContent=`ADMIN — 전체 게시글 ${c.reduce((a,b)=>a+Number(b.n),0)}개`}}
if(v=='home'){counts();recent()}}
function show(html){const d=$('#dlg');d.innerHTML=html+'<p><button class="btn" data-close>닫기</button></p>';if(!d.open)d.showModal()}
async function detail(p){const own=user&&await api(()=>db.rpc('owns',{pid:p.id}));
show(`<small>${p.category} ${ko[p.category]}</small><h3>${esc(p.title)}</h3><p class="body">${esc(p.body)}</p><p><button class="btn" data-like="${p.id}">공감 ${p.likes}</button></p>${own||admin?`<button class="link" data-edit="${p.id}">수정</button> <button class="link" data-del="${p.id}">삭제</button>`:''}<div class="comments"><h4 id="ccount">댓글</h4><div id="clist">불러오는 중…</div><input id="cnick" maxlength="20" placeholder="닉네임 (비우면 익명)"><textarea id="cbody" maxlength="500" rows="3" placeholder="댓글을 남겨주세요"></textarea><button class="btn dark" data-cadd>댓글 남기기</button><small id="cmsg" role="status"></small></div><details><summary>신고 / 삭제 요청</summary><textarea id="reason" maxlength="500" placeholder="신고 또는 삭제 요청 사유"></textarea><button class="link" data-rep="report">신고하기</button> <button class="link" data-rep="delete">삭제 요청하기</button></details>`);$('#dlg').dataset.id=p.id;await comments(p.id)}
async function comments(id){try{const r=await api(()=>db.rpc('list_comments',{pid:String(id)}));if($('#dlg').dataset.id!=id)return;
$('#ccount').textContent='댓글 '+r.length;$('#clist').innerHTML=r.map(c=>`<div class="comment"><small>${esc(c.nickname)}　${new Date(c.created_at).toLocaleDateString('ko-KR')}</small>${esc(c.body)}${admin?` <button class="link" data-cdel="${c.id}">삭제</button>`:''}</div>`).join('')||'<p>첫 댓글을 남겨주세요.</p>'}catch(x){const l=$('#clist');if(l)l.textContent='댓글을 불러오지 못했습니다.'}}
document.addEventListener('click',async e=>{const t=e.target.closest('button,article[data-id]');if(!t)return;const d=t.dataset;try{
if(d.go){if(d.go=='write'&&editing){editing=null;$('#post').reset()}await go(d.go)}
else if(d.cat){$('#cat').value=d.cat;$('#q').value='';await go('stories')}
else if('close'in d)$('#dlg').close();
else if(t.tagName=='ARTICLE'&&d.id)await detail(rows.find(p=>p.id==d.id));
else if(d.like){const n=await api(()=>db.rpc('like_post',{pid:d.like}));t.textContent='공감 '+n;load()}
else if('cadd'in d){const id=$('#dlg').dataset.id,body=$('#cbody').value.trim(),msg=$('#cmsg');if(!body){msg.textContent='댓글 내용을 입력해 주세요.';return}t.disabled=true;
try{await api(()=>db.rpc('add_comment',{pid:String(id),nick:$('#cnick').value,msg:body}));$('#cbody').value='';msg.textContent='';await comments(id)}catch(x){msg.textContent='등록하지 못했습니다. 잠시 후 다시 시도해 주세요.'}finally{t.disabled=false}}
else if(d.cdel){if(!confirm('이 댓글을 삭제할까요?'))return;await api(()=>db.rpc('delete_comment',{cid:Number(d.cdel)}));await comments($('#dlg').dataset.id)}
else if(d.rep){await api(()=>db.rpc('report_post',{pid:$('#dlg').dataset.id,k:d.rep,why:$('#reason').value}));$('#dlg').close();toast('접수되었습니다.')}
else if(d.del){if(!confirm('이 게시글을 삭제할까요?'))return;const r=await api(()=>db.from('posts').delete().eq('id',d.del).select('id'));if(!r.length)return toast('삭제 권한이 없습니다.');$('#dlg').close();toast('삭제했습니다.');await go(mode)}
else if(d.done){await api(()=>db.from('reports').update({done:true}).eq('id',d.done));await reports()}
else if(d.edit){const p=rows.find(x=>x.id==d.edit),f=$('#post');editing=p.id;for(const k of['category','title','body'])f[k].value=p[k];$('#dlg').close();await go('write');toast('수정한 뒤 게시하기를 눌러 주세요.')}
}catch(x){console.error(x)}});
const f=$('#post');f.oninput=()=>$('#count').textContent=f.body.value.length.toLocaleString()+' / 5,000';
$('#preview').onclick=()=>show(`<small>${ko[f.category.value]||''}</small><h3>${esc(f.title.value)}</h3><p class="body">${esc(f.body.value)}</p>`);
f.onsubmit=async e=>{e.preventDefault();if(f.website.value)return;const v={category:f.category.value,title:f.title.value.trim(),body:f.body.value.trim()};if(!v.title||!v.body)return toast('제목과 본문을 입력해 주세요.');const b=e.submitter;b.disabled=true;try{
if(editing){const r=await api(()=>db.from('posts').update(v).eq('id',editing).select('id'));if(!r.length)return toast('수정 권한이 없습니다.')}else await api(()=>db.rpc('create_post',{c:v.category,t:v.title,b:v.body}));
editing=null;f.reset();f.oninput();toast('게시했습니다.');$('#cat').value='';await go('stories')}catch(x){}finally{b.disabled=false}};
$('#login').onsubmit=async e=>{e.preventDefault();const g=e.target,a=e.submitter?.value||'in',email=g.email.value,password=g.password.value,to=location.origin+location.pathname;if(a!='reset'&&password.length<8)return toast('비밀번호를 8자 이상 입력해 주세요.');try{
if(a=='reset'){await api(()=>db.auth.resetPasswordForEmail(email,{redirectTo:to}));toast('재설정 메일을 확인해 주세요.')}
else if(a=='up'){await api(()=>db.auth.signUp({email,password,options:{emailRedirectTo:to}}));toast('인증 메일을 확인해 주세요.')}
else{await api(()=>db.auth.signInWithPassword({email,password}));await go('my')}}catch(x){}};
$('#pw').onsubmit=async e=>{e.preventDefault();try{await api(()=>db.auth.updateUser({password:e.target.password.value}));toast('변경했습니다.');go('home')}catch(x){}};
$('#logout').onclick=async()=>{await db.auth.signOut();go('home')};
let st;$('#q').oninput=()=>{clearTimeout(st);st=setTimeout(load,300)};$('#cat').onchange=$('#sort').onchange=load;$('#more').onclick=()=>{limit+=20;load()};
$('#random').onclick=async()=>{const r=await api(()=>db.rpc('list_posts',{cat:$('#cat').value,sort:'random',lim:1}));if(!r.length)return toast('아직 이야기가 없습니다.');rows.push(r[0]);detail(r[0])};
db?.auth.onAuthStateChange((ev,s)=>setTimeout(async()=>{user=s?.user||null;const{data}=user?await db.rpc('is_admin'):{data:false};admin=!!data;$$('.in').forEach(x=>x.hidden=!user);$$('.out').forEach(x=>x.hidden=!!user);$('#adminBtn').hidden=!admin;if(ev=='PASSWORD_RECOVERY')go('newpw')}));
counts();recent();
