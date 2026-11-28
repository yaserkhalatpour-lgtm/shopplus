const $=s=>document.querySelector(s);
const booklets=[
 {id:'g10',category:'grade10',emoji:'🔟',title:'جزوات آموزشی ریاضی دهم',desc:'منابع کمک‌آموزشی برای یادگیری و تمرین مباحث ریاضی پایه دهم.'},
 {id:'g11',category:'grade11',emoji:'📗',title:'جزوات آموزشی ریاضی یازدهم',desc:'مطالب آموزشی و تمرین‌های تکمیلی برای مباحث ریاضی پایه یازدهم.'},
 {id:'g12',category:'grade12',emoji:'📕',title:'جزوات آموزشی ریاضی دوازدهم',desc:'منابع مرور و تمرین مباحث ریاضی پایه دوازدهم.'},
 {id:'exam',category:'exam',emoji:'📝',title:'نمونه‌سؤالات امتحانی ریاضی',desc:'مجموعه پرسش‌های تمرینی برای آمادگی و مرور پیش از امتحان.'},
 {id:'review',category:'exam',emoji:'📖',title:'جزوات مرور و جمع‌بندی',desc:'برای مرور نکات مهم و سازمان‌دهی مطالب در دوره جمع‌بندی.'}
];
let activeFilter='all',query='';
const filterNames={grade10:'ریاضی دهم',grade11:'ریاضی یازدهم',grade12:'ریاضی دوازدهم',exam:'نمونه‌سؤالات'};
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderBooklets(){
 const list=booklets.filter(b=>(activeFilter==='all'||b.category===activeFilter)&&(b.title+' '+b.desc).toLowerCase().includes(query.toLowerCase()));
 $('#booklet-list').innerHTML=list.length?list.map(b=>`<article class="product"><div class="product-visual"><span class="tag">${esc(filterNames[b.category])}</span><span aria-hidden="true">${b.emoji}</span></div><div class="product-body"><small>${esc(filterNames[b.category])}</small><h3>${esc(b.title)}</h3><p>${esc(b.desc)}</p><div class="price">قیمت و شرایط دریافت: استعلام</div><div class="product-foot"><a class="btn primary" href="#contact" data-request="درخواست ${esc(b.title)}">استعلام و سفارش</a></div></div></article>`).join(''):'<div class="empty">موردی با این عبارت پیدا نشد. عبارت دیگری جست‌وجو کنید.</div>';
}
document.querySelectorAll('.cat[data-filter]').forEach(el=>el.addEventListener('click',()=>{document.querySelectorAll('.cat[data-filter]').forEach(x=>x.classList.remove('active'));el.classList.add('active');activeFilter=el.dataset.filter;renderBooklets()}));
$('#search').addEventListener('input',e=>{query=e.target.value.trim();renderBooklets()});
document.addEventListener('click',e=>{
 const link=e.target.closest('[data-request]');
 if(link){const value=link.dataset.request;if(value){const select=$('#request-type');let option=[...select.options].find(o=>o.value===value||o.textContent===value);if(!option){option=new Option(value,value);select.add(option);}select.value=value;}}
});
function updateTelegramLink(){
 const topic=$('#request-type').value;
 const fields=[
  ['نام', $('#student-name').value.trim()],
  ['پایه/مقطع', $('#student-grade').value.trim()],
  ['شماره تماس', $('#student-phone').value.trim()],
  ['توضیحات', $('#request-details').value.trim()]
 ];
 const lines=['سلام، یک درخواست از وب‌سایت دکتر یاسر خلعت‌پور دارم.','موضوع: '+topic,...fields.filter(([,v])=>v).map(([k,v])=>k+': '+v)];
 const message=lines.join('\\n');
 $('#telegram-contact').href='https://t.me/Arsammelmas?text='+encodeURIComponent(message);
}
['request-type','student-name','student-grade','student-phone','request-details'].forEach(id=>{
 const el=document.getElementById(id);
 el.addEventListener('input',updateTelegramLink);
 el.addEventListener('change',updateTelegramLink);
});
updateTelegramLink();
renderBooklets();