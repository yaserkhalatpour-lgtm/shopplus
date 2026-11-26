const $=s=>document.querySelector(s);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let products=read('shopplus_products',[
{id:'demo1',name:'هدفون بی‌سیم | نمونه نمایشی',category:'digital',emoji:'🎧',description:'این کارت صرفاً نمونه‌ای برای نمایش چیدمان فروشگاه است.',price:'پس از ثبت اطلاعات فروشگاه',merchant:'',url:''},
{id:'demo2',name:'گوشی هوشمند | نمونه نمایشی',category:'mobile',emoji:'📱',description:'مشخصات و لینک خرید واقعی را در پنل مدیریت اضافه کنید.',price:'پس از ثبت اطلاعات فروشگاه',merchant:'',url:''},
{id:'demo3',name:'لوازم خانه | نمونه نمایشی',category:'home',emoji:'🏠',description:'محصول نمایشی؛ هنوز لینک خرید معتبری ثبت نشده است.',price:'پس از ثبت اطلاعات فروشگاه',merchant:'',url:''},
{id:'demo4',name:'محصول زیبایی | نمونه نمایشی',category:'beauty',emoji:'🧴',description:'برای انتشار، اطلاعات واقعی محصول را جایگزین کنید.',price:'پس از ثبت اطلاعات فروشگاه',merchant:'',url:''}
]);
let activeCategory='all', query='';
const categoryNames={digital:'دیجیتال',mobile:'موبایل',computer:'کامپیوتر',home:'خانه و آشپزخانه',beauty:'زیبایی و پوشاک'};
function save(){localStorage.setItem('shopplus_products',JSON.stringify(products))}
function render(){
 const list=products.filter(p=>(activeCategory==='all'||p.category===activeCategory)&&((p.name+' '+(p.description||'')).toLowerCase().includes(query.toLowerCase())));
 $('#products').innerHTML=list.length?list.map(p=>`<article class="product"><div class="product-visual"><span class="tag">${p.demo?'نمونه نمایشی':(categoryNames[p.category]||'محصول')}</span><span>${p.emoji||'🛍️'}</span></div><div class="product-body"><small>${categoryNames[p.category]||'محصول منتخب'}</small><h3>${escapeHtml(p.name)}</h3><div class="price">${escapeHtml(p.price||'قیمت در فروشگاه مقصد')}</div><div class="product-foot"><button class="btn soft" onclick="details('${p.id}')">جزئیات</button><button class="btn primary" ${p.url?'':'disabled title="لینک خرید ثبت نشده"'} onclick="buy('${p.id}')">${p.url?'مشاهده و خرید':'لینک خرید ثبت نشده'}</button></div></div></article>`).join(''):'<div class="empty">محصولی با این مشخصات پیدا نشد.</div>';
}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
window.details=id=>{const p=products.find(x=>x.id===id);if(!p)return;alert(p.name+'\n\n'+(p.description||'')+'\n\nفروشگاه: '+(p.merchant||'ثبت نشده')+'\nقیمت: '+(p.price||'ثبت نشده'))};
window.buy=id=>{const p=products.find(x=>x.id===id);if(!p?.url)return;let clicks=read('shopplus_clicks',[]);clicks.push({id,time:new Date().toISOString()});localStorage.setItem('shopplus_clicks',JSON.stringify(clicks));window.open(p.url,'_blank','noopener')};
$('#search').addEventListener('input',e=>{query=e.target.value;render()});
document.querySelectorAll('.cat').forEach(el=>el.addEventListener('click',()=>{document.querySelectorAll('.cat').forEach(x=>x.classList.remove('active'));el.classList.add('active');activeCategory=el.dataset.cat;render()}));
const modal=$('#modal');
function openModal(){modal.classList.add('show')}
function closeModal(){modal.classList.remove('show')}
$('#adminOpen').onclick=openModal;$('#closeModal').onclick=closeModal;modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
$('#productForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const p={id:'p'+Date.now(),name:f.get('name'),category:f.get('category'),emoji:f.get('emoji')||'🛍️',description:f.get('description'),price:f.get('price'),merchant:f.get('merchant'),url:f.get('url')};products.unshift(p);save();render();e.target.reset();closeModal();alert('محصول در همین مرورگر ذخیره شد. برای ثبت دائمی در سایت عمومی، فایل محصولات را نیز در مخزن به‌روزرسانی کنید.')});
$('#exportProducts').onclick=()=>{const blob=new Blob([JSON.stringify(products,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='shopplus-products.json';a.click();URL.revokeObjectURL(a.href)};
render();
