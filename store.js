const collection=[
 {id:'street',name:'Street',colour:'Black',accent:'#df2939',paper:'#eae8e3',price:85000},
 {id:'beach',name:'Beach',colour:'Pink',accent:'#ae5264',paper:'#f1e1dd',price:82000},
 {id:'midnight',name:'Midnight',colour:'Blue',accent:'#005d99',paper:'#d7e8ec',price:89000}
];
collection.forEach(p=>{
 p.category='Low-tops';p.model=true;p.image=p.id+'-view.webp';
 p.title='Shift 01 · '+p.name;
 p.description='A soft knit upper, sculpted white sole and twin side stripes. Built for everyday rotation.';
});
const additions=[
 ['88','Air Jordan 1','High-tops','Red / Black',145000,'#f4e6e3','A high-cut collar, red overlays and bold black detailing on a classic basketball silhouette.'],
 ['90','Puma Future Rider','Sport','Multi',99000,'#ebece1','Bright yellow laces, layered panels and a contrasting tread give this runner its retro look.'],
 ['91','Court Arrow','Low-tops','Ivory / Red',76000,'#f2eee6','A pared-back court shoe with a red side arrow and matching heel tab.'],
 ['89','Nike Baseball Cleats','Sport','White / Green',108000,'#e1ebe5','A field-ready profile with green trim and a studded outsole for baseball.'],
 ['185','Noir Point','Heels','Black / Tan',72000,'#eee7de','A pointed toe and slim heel with a warm tan lining.'],
 ['186','Calvin Klein Sandal','Heels','Black',92000,'#e8e7e5','Open-toe sandals with broad straps and a tapered heel.'],
 ['187','Aurora Metallic','Heels','Gold',88000,'#f3eada','A metallic finish and a pointed toe for evening looks.'],
 ['189','Scarlet Pump','Heels','Red',78000,'#f6e5e2','A saturated red finish on a classic closed-toe pump.'],
 ['92','Court Arrow Mid','High-tops','Ivory / Red',81000,'#ebeae6','An ankle-height take on the Court Arrow with a red collar and side detailing.']
];
for(const [id,name,category,colour,price,paper,description] of additions){
 const first=id==='91';
 collection.push({id,name,title:name,category,colour,price,paper,description,accent:'#ce2837',
 image:id+(first?'':'-1')+'.webp',alternate:id+(first?'-1':'')+'.webp'});
}
let selected=collection[0],size=null;
const dialog=$('dialog');
const money=value=>'₦'+value.toLocaleString('en-US');
const sizes=Array.from({length:10},(_,i)=>37+i);
let state={bag:[],saved:[]};
try{state=JSON.parse(localStorage.getItem('sole-v1'))||state}catch{}
const {bag,saved}=state;
function sync(){
 try{localStorage.setItem('sole-v1',JSON.stringify(state))}catch{}
 $('#saved').textContent='Saved ('+saved.length+')';
 $('#bag').textContent='Bag ('+bag.reduce((total,item)=>total+item.qty,0)+')';
 const liked=saved.includes(selected.id);
 $('#heart').textContent=liked?'♥':'♡';
 $('#heart').setAttribute('aria-pressed',liked);
}
let viewerStarted=false;
function choose(product){
 toggleSpin(false);
 $('.stage').classList.toggle('photo',!product.model);
 $('.buy h1').textContent=product.model?'Shift 01':product.title;
 $('.buy small').textContent=product.category.toUpperCase();
 $('.buy p').textContent=product.description;
 $('#swatches').hidden=!product.model;
 $('.views').hidden=!!product.model;
 $('#poster').style.visibility='visible';
 $('#side').onclick=()=>angleView(false);
 $('#front').onclick=()=>angleView(true);
 function angleView(other){
  $('#poster').src=other?product.alternate:product.image;
  $('#side').setAttribute('aria-pressed',!other);
  $('#front').setAttribute('aria-pressed',other);
 }
 angleView(false);
 selected=product;
 const root=document.documentElement.style;
 root.setProperty('--accent',product.accent);root.setProperty('--paper',product.paper);
 $('.word').textContent=product.name.toUpperCase();
 $('.word').style.transform=product.id==='midnight'?'scaleX(.64)':'scaleX(.86)';
 $('#poster').alt=product.title;
 $('#colour').textContent=product.model?product.name+' / '+product.colour:product.colour;
 $('#price').textContent=money(product.price);$('#status').textContent='';
 for(const b of $('#swatches').children)b.setAttribute('aria-pressed',b.title===product.name);
 if(product.model){
  if(!viewerStarted){viewerStarted=true;boot().catch(unavailable)}
  else texture();
 }
 sync();
}
for(const p of collection.filter(p=>p.model)){
 const button=document.createElement('button');button.title=p.name;
 button.setAttribute('aria-label',p.name+' '+p.colour);
 button.style.background=p.id==='street'?'linear-gradient(135deg,#171717 60%,#ef344a 60%)':p.id==='beach'?'#d399a1':'#126b9e';
 button.onclick=()=>shop(p);$('#swatches').append(button);
}
for(const number of sizes){
 const b=document.createElement('button');b.textContent=number;
 b.onclick=()=>{
  size=number;$('#status').textContent='';
  for(const el of $('#sizes').children)el.setAttribute('aria-pressed',b===el);
 };
 $('#sizes').append(b);
}
function openPanel(title,html){
 $('#title').textContent=title;$('#body').innerHTML=html;
 if(!dialog.open)dialog.showModal();
}
$('#close').onclick=()=>dialog.close();
$('#guide').onclick=$('#sizeGuide').onclick=()=>openPanel('Size guide','<p>Sample EU sizing for the collection. Measure from heel to longest toe.</p>'+sizes.map((n,i)=>'<div class="row"><b>EU '+n+'</b><span>'+[23.5,24,24.5,25.5,26,26.5,27.5,28,28.5,29.5][i]+' cm</span></div>').join(''));
let category='All shoes';
let returnY=0;
const ordered=['88','street','90','187','89','beach','91','185','midnight','92','186','189'];
function shop(p){
 dialog.close();
 if(!$('#collection').hidden)returnY=window.scrollY;
 const next='#shoe/'+p.id;
 if(location.hash===next)route();else location.hash=next;
}
function route(){
 const product=collection.find(p=>'#shoe/'+p.id===location.hash);
 $('#collection').hidden=!!product;
 $('.studio').hidden=!product;$('#backShop').hidden=!product;
 if(product){
  if(!selected.model||!product.model){
   size=null;
   for(const button of $('#sizes').children)button.setAttribute('aria-pressed',false);
  }
  choose(product);document.title=product.title+' — Sole Society';
 }else{
  toggleSpin(false);renderGrid();document.documentElement.style.removeProperty('--accent');
  document.title='Sole Society — Footwear';
 }
 window.scrollTo({top:product?0:returnY,behavior:'instant'});
}
for(const label of ['All shoes',...new Set(collection.map(p=>p.category))]){
 const button=document.createElement('button');
 button.textContent=label;
 button.onclick=()=>{category=label;renderGrid()};
 $('#categories').append(button);
}
function toggleSaved(p){
 const i=saved.indexOf(p.id);
 if(i<0)saved.push(p.id);else saved.splice(i,1);
 sync();renderGrid();
}
function renderGrid(){
 $('#grid').replaceChildren();
 for(const b of $('#categories').children)b.setAttribute('aria-pressed',b.textContent===category);
 const query=$('#search').value.trim().toLowerCase();
 const items=ordered.map(find).filter(p=>(category==='All shoes'||p.category===category)&&
  [p.title,p.colour,p.category].join(' ').toLowerCase().includes(query));
 const sort=$('#sort').value;
 if(sort!=='featured')items.sort((a,b)=>(a.price-b.price)*(sort==='low'?1:-1));
 $('#results').textContent=items.length?items.length+' styles':'No matches. Try another category or search.';
 for(const p of items){
  const card=document.createElement('article');
  card.style.setProperty('--paper',p.paper);
  const liked=saved.includes(p.id);
  card.innerHTML=`<button class="tile"><div class="pic"><img src="${p.image}" alt="${p.colour}" loading="lazy">${p.model?'<small>360°</small>':''}</div><div class="row"><b>${p.title}</b><span>${money(p.price)}</span></div><p>${p.category} · ${p.colour}</p></button><button class="wish" aria-label="Save ${p.title}" aria-pressed="${liked}">${liked?'♥':'♡'}</button>`;
  card.querySelector('.tile').onclick=()=>shop(p);
  card.querySelector('.wish').onclick=()=>toggleSaved(p);
  $('#grid').append(card);
 }
}
$('#search').oninput=renderGrid;
$('#sort').onchange=renderGrid;
$('#heart').onclick=()=>toggleSaved(selected);
const find=id=>collection.find(p=>p.id===id);
function showSaved(){
 openPanel('Saved',saved.length?'':'<p>Use the heart to save a colourway.</p>');
 saved.forEach((id,i)=>{
  const p=find(id),row=document.createElement('div');row.className='item';
  row.innerHTML=`<img src="${p.image}" alt=""><div>${p.title}<br><button class="underline">Choose size</button></div><button>Remove</button>`;
  row.querySelector('button').onclick=()=>shop(p);
  row.lastChild.onclick=()=>{saved.splice(i,1);sync();renderGrid();showSaved()};
  $('#body').append(row);
 });
}
$('#saved').onclick=showSaved;
$('#add').onclick=()=>{
 if(!size){$('#status').textContent='Choose a size to add this pair.';$('#sizes button').focus();return}
 const existing=bag.find(item=>item.size===size&&item.id===selected.id);
 if(existing)existing.qty++;else bag.push({id:selected.id,size,qty:1});
 sync();showBag();
};
function showBag(){
 openPanel('Shopping bag',bag.length?'':'<p>Your bag is empty.</p>');
 if(!bag.length)return;
 let total=0;
 bag.forEach((item,i)=>{
  const p=find(item.id),row=document.createElement('div');row.className='item';
  total+=p.price*item.qty;
  row.innerHTML=`<img alt="" src="${p.image}"><div><b>${p.name} · EU ${item.size}</b><br>${money(p.price*item.qty)}<div class="qty"><button aria-label="Decrease quantity">−</button>${item.qty}<button aria-label="Increase quantity">+</button></div></div><button class="underline">Remove</button>`;
  const [minus,plus,remove]=row.querySelectorAll('button');
  function change(qty){if(qty)item.qty=qty;else bag.splice(i,1);sync();showBag()}
  minus.onclick=()=>change(item.qty-1);plus.onclick=()=>change(item.qty+1);remove.onclick=()=>change(0);
  $('#body').append(row);
 });
 $('#body').insertAdjacentHTML('beforeend','<div class="row"><b>Total</b>'+money(total)+'</div><button class="cta" id="checkout">Demo checkout</button>');
 $('#checkout').onclick=()=>{
  openPanel('Review order',bag.map(item=>'<p>'+item.qty+' × '+find(item.id).title+' · EU '+item.size+'</p>').join('')+'<b>Total '+money(total)+'</b><p>This portfolio demo simulates checkout. No payment or delivery will be processed.</p><button id="back" class="underline">Edit bag</button><button id="confirm" class="cta">Complete demo order</button>');
  $('#back').onclick=showBag;
  $('#confirm').onclick=()=>{bag.length=0;sync();openPanel('Demo complete','<p>Thanks for trying Sole Society. Your demo order is complete.</p><button class="cta">Continue shopping</button>');$('#body button').onclick=()=>dialog.close()};
 };
}
$('#bag').onclick=showBag;
window.addEventListener('hashchange',route);
sync();route();
