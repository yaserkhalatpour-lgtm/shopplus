const $=s=>document.querySelector(s);

const booklets=[
 {id:'g10',category:'grade10',emoji:'🔟',title:'جزوات آموزشی ریاضی دهم',desc:'منابع کمک‌آموزشی برای یادگیری و تمرین مباحث ریاضی پایه دهم.'},
 {id:'g11',category:'grade11',emoji:'📗',title:'جزوات آموزشی ریاضی یازدهم',desc:'مطالب آموزشی و تمرین‌های تکمیلی برای مباحث ریاضی پایه یازدهم.'},
 {id:'g12',category:'grade12',emoji:'📕',title:'جزوات آموزشی ریاضی دوازدهم',desc:'منابع مرور و تمرین مباحث ریاضی پایه دوازدهم.'},
 {id:'exam',category:'exam',emoji:'📝',title:'نمونه‌سؤالات امتحانی ریاضی',desc:'پرسش‌های تمرینی برای آمادگی و مرور پیش از امتحان.'},
 {id:'review',category:'exam',emoji:'📖',title:'جزوات مرور و جمع‌بندی',desc:'مرور نکات مهم و سازمان‌دهی مطالب در دوره جمع‌بندی.'}
];

let activeFilter='all';
let query='';

const filterNames={grade10:'ریاضی دهم',grade11:'ریاضی یازدهم',grade12:'ریاضی دوازدهم',exam:'نمونه‌سؤالات'};

function esc(value=''){
 return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function renderBooklets(){
 const list=booklets.filter(item=>
  (activeFilter==='all'||item.category===activeFilter) &&
  (item.title+' '+item.desc+' '+filterNames[item.category]).toLocaleLowerCase('fa').includes(query.toLocaleLowerCase('fa'))
 );

 $('#booklet-list').innerHTML=list.length
  ? list.map(item=>'<article class="product"><div class="product-visual"><span class="tag">'+esc(filterNames[item.category])+'</span><span aria-hidden="true">'+item.emoji+'</span></div><div class="product-body"><h3>'+esc(item.title)+'</h3><p>'+esc(item.desc)+'</p><div class="price">قیمت و شرایط دریافت: استعلام</div><div class="product-foot"><a class="btn primary" href="#contact" data-request="'+esc('استعلام و سفارش '+item.title)+'">استعلام و سفارش</a></div></div></article>').join('')
  : '<div class="empty">موردی با این عبارت پیدا نشد. عبارت دیگری جست‌وجو کنید.</div>';
}

document.querySelectorAll('.cat[data-filter]').forEach(button=>{
 button.addEventListener('click',()=>{
  document.querySelectorAll('.cat[data-filter]').forEach(item=>item.classList.remove('active'));
  button.classList.add('active');
  activeFilter=button.dataset.filter;
  renderBooklets();
 });
});

$('#search').addEventListener('input',event=>{
 query=event.target.value.trim();
 renderBooklets();
});

document.addEventListener('click',event=>{
 const link=event.target.closest('[data-request]');
 if(!link)return;
 const requested=link.dataset.request;
 if(!requested)return;
 const select=$('#request-type');
 let option=[...select.options].find(item=>item.value===requested||item.textContent===requested);
 if(!option){option=new Option(requested,requested);select.add(option);}
 select.value=requested;
 updateTelegramLink();
});

function updateTelegramLink(){
 const topic=$('#request-type').value;
 const fields=[
  ['نام و نام خانوادگی',$('#student-name').value.trim()],
  ['پایه یا مقطع تحصیلی',$('#student-grade').value.trim()],
  ['شماره تماس',$('#student-phone').value.trim()],
  ['توضیحات تکمیلی',$('#request-details').value.trim()]
 ];
 const lines=[
  'سلام، یک درخواست از وب‌سایت دکتر یاسر خلعت‌پور دارم.',
  'موضوع: '+topic,
  ...fields.filter(([,value])=>value).map(([label,value])=>label+': '+value)
 ];
 const message=lines.join('\n');
 $('#telegram-contact').href='https://t.me/Arsammelmas?text='+encodeURIComponent(message);
}

['request-type','student-name','student-grade','student-phone','request-details'].forEach(id=>{
 const field=document.getElementById(id);
 field.addEventListener('input',updateTelegramLink);
 field.addEventListener('change',updateTelegramLink);
});

updateTelegramLink();
renderBooklets();


async function loadPdfCatalog(){
 const host=document.getElementById('pdf-catalog');
 if(!host)return;
 try{
  const response=await fetch('assets/pdfs/catalog.json');
  if(!response.ok)throw new Error('catalog unavailable');
  const data=await response.json();
  const gradeOrder=['grade10','grade11','grade12'];
  const escHtml=value=>esc(value);
  const chapterSort=(a,b)=>{
   const na=Number((a.match(/\d+/)||[])[0]);
   const nb=Number((b.match(/\d+/)||[])[0]);
   if(Number.isFinite(na)&&Number.isFinite(nb)&&na!==nb)return na-nb;
   if(Number.isFinite(na)&&!Number.isFinite(nb))return -1;
   if(!Number.isFinite(na)&&Number.isFinite(nb))return 1;
   return a.localeCompare(b,'fa');
  };
  let html='';
  for(const grade of gradeOrder){
   const files=data.items.filter(item=>item.grade===grade);
   if(!files.length)continue;
   const groups=new Map();
   for(const item of files){if(!groups.has(item.chapter))groups.set(item.chapter,[]);groups.get(item.chapter).push(item);}
   const chapters=[...groups.entries()].sort((a,b)=>chapterSort(a[0],b[0]));
   html+='<details class="pdf-grade pdf-grade-accordion"><summary class="pdf-grade-head"><span class="pdf-grade-title">'+escHtml(data.grades[grade])+'</span><span class="chapter-count">'+chapters.length+' بخش · '+files.length+' فایل PDF</span></summary><div class="pdf-grade-content">';
   for(const [chapter,entries] of chapters){
    html+='<details class="pdf-chapter pdf-chapter-accordion"><summary class="pdf-chapter-head"><span>'+escHtml(chapter)+'</span><span class="chapter-count">'+entries.length+' فایل</span></summary><div class="resource-grid chapter-pdfs">';
    html+=entries.map(item=>'<article class="resource-card"><b>'+escHtml(item.title)+'</b><p>'+escHtml(item.file)+'</p><a href="'+escHtml(item.url)+'" target="_blank" rel="noopener">مشاهده PDF در مرورگر ←</a></article>').join('');
    html+='</div></details>';
   }
   html+='</div></details>';
  }
  if(data.textbooks&&data.textbooks.length){
   html+='<details class="pdf-grade pdf-grade-accordion pdf-textbooks"><summary class="pdf-grade-head"><span class="pdf-grade-title">کتاب‌های درسی</span><span class="chapter-count">'+data.textbooks.length+' فایل PDF</span></summary><div class="resource-grid chapter-pdfs">';
   html+=data.textbooks.map(item=>'<article class="resource-card"><b>'+escHtml(item.title)+'</b><p>'+escHtml(item.file)+'</p><a href="'+escHtml(item.url)+'" target="_blank" rel="noopener">مشاهده کتاب در مرورگر ←</a></article>').join('');
   html+='</div></details>';
  }
  host.innerHTML=html||'<p class="catalog-note">هنوز فایلی ثبت نشده است.</p>';
 }catch(error){
  host.innerHTML='<p class="catalog-note">بارگذاری فهرست فایل‌ها با مشکل روبه‌رو شد. لطفاً صفحه را تازه‌سازی کنید.</p>';
 }
}
loadPdfCatalog();
