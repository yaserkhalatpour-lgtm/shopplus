const $=s=>document.querySelector(s);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let products=read('shopplus_products',[]);
let activeCategory='all', query='';
const categoryNames={digital:'دیجیتال',mobile:'موبایل',computer:'کامپیوتر',home:'خانه و آشپزخانه',beauty:'زیبایی و پوشاک'};
const getClicks=()=>read('shopplus_clicks',[]);
function save(){localStorage.setItem('shopplus_products',JSON.stringify(products))}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function validUrl(value){try{const u=new URL(value);return u.protocol==='https:'||u.protocol==='http:'}catch{return false}}
function render(){
 const list=products.filter(p=>!p.demo&&(activeCategory==='all'||p.category===activeCategory)&&((p.name+' '+(p.description||'')+' '+(p.merchant||'')).toLowerCase().includes(query.toLowerCase())));
 $('#products').innerHTML=list.length?list.map(p=>`<article class="product"><div class="product-visual"><span class="tag">${escapeHtml(categoryNames[p.category]||'محصول')}</span><span aria-hidden="true">${escapeHtml(p.emoji||'🛍️')}</span></div><div class="product-body"><small>${escapeHtml(categoryNames[p.category]||'محصول منتخب')}</small><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||'')}</p><div class="price">${escapeHtml(p.price||'قیمت در فروشگاه مقصد')}</div><div class="product-foot"><button class="btn soft" onclick="details('${escapeHtml(p.id)}')" type="button">جزئیات</button><button class="btn primary" ${validUrl(p.url)?'':'disabled title="لینک خرید معتبر ثبت نشده"'} onclick="buy('${escapeHtml(p.id)}')" type="button">${validUrl(p.url)?'مشاهده و خرید':'لینک خرید ثبت نشده'}</button></div></div></article>`).join(''):'<div class="empty"><strong>هنوز محصولی منتشر نشده است.</strong><br>پس از ثبت محصولات واقعی و انتشار نسخه جدید سایت، آن‌ها در این بخش نمایش داده می‌شوند.</div>';
}
window.details=id=>{const p=products.find(x=>x.id===id);if(!p)return;alert(p.name+'\n\n'+(p.description||'')+'\n\nفروشگاه: '+(p.merchant||'ثبت نشده')+'\nقیمت: '+(p.price||'ثبت نشده'))};
window.buy=id=>{const p=products.find(x=>x.id===id);if(!p||!validUrl(p.url))return;const clicks=getClicks();clicks.push({id,time:new Date().toISOString()});localStorage.setItem('shopplus_clicks',JSON.stringify(clicks));window.open(p.url,'_blank','noopener,noreferrer')};
$('#search').addEventListener('input',e=>{query=e.target.value;render()});
document.querySelectorAll('.cat').forEach(el=>el.addEventListener('click',()=>{document.querySelectorAll('.cat').forEach(x=>x.classList.remove('active'));el.classList.add('active');activeCategory=el.dataset.cat;render()}));
const modal=$('#modal');
function openModal(){$('#product-name').focus();modal.classList.add('show')}
function closeModal(){modal.classList.remove('show')}
$('#adminOpen').onclick=openModal;$('#closeModal').onclick=closeModal;modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('#productForm').addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.target),url=String(f.get('url')||'').trim();
 if(!url||!validUrl(url)){alert('برای محصول واقعی، لینک معتبر فروشگاه با http یا https الزامی است.');return}
 const p={id:'p'+Date.now(),name:String(f.get('name')).trim(),category:f.get('category'),emoji:f.get('emoji')||'🛍️',description:String(f.get('description')||'').trim(),price:String(f.get('price')||'').trim(),merchant:String(f.get('merchant')||'').trim(),url,demo:false};
 products.unshift(p);save();render();e.target.reset();closeModal();alert('محصول فقط در همین مرورگر ذخیره شد. برای انتشار عمومی باید آن را در فایل داده‌های پروژه ثبت و در GitHub منتشر کنید.');
});
$('#exportProducts').onclick=()=>{const blob=new Blob([JSON.stringify(products,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='shopplus-products.json';a.click();URL.revokeObjectURL(a.href)};
render();
