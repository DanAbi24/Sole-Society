const collection=[
 {id:'street',name:'Street',colour:'Black',accent:'#df2939',paper:'#eae8e3',price:85000},
 {id:'beach',name:'Beach',colour:'Pink',accent:'#ae5264',paper:'#f1e1dd',price:82000},
 {id:'midnight',name:'Midnight',colour:'Blue',accent:'#005d99',paper:'#d7e8ec',price:89000}
];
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
function choose(product){
 selected=product;
 const root=document.documentElement.style;
 root.setProperty('--accent',product.accent);root.setProperty('--paper',product.paper);
 $('.word').textContent=product.name.toUpperCase();
 $('.word').style.transform=product.id==='midnight'?'scaleX(.64)':'scaleX(.86)';
 $('#poster').src=product.id+'-view.webp';$('#poster').alt=product.colour+' Shift 01';
 $('#colour').textContent=product.name+' / '+product.colour;
 $('#price').textContent=money(product.price);$('#status').textContent='';
 for(const b of $('#swatches').children)b.setAttribute('aria-pressed',b.title===product.name);
 texture();sync();
}
for(const p of collection){
 const button=document.createElement('button');button.title=p.name;
 button.setAttribute('aria-label',p.name+' '+p.colour);
 button.style.background=p.id==='street'?'linear-gradient(135deg,#171717 60%,#ef344a 60%)':p.id==='beach'?'#d399a1':'#126b9e';
 button.onclick=()=>choose(p);$('#swatches').append(button);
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
$('#guide').onclick=$('#sizeGuide').onclick=()=>openPanel('Size guide','<p>Sample EU sizing for Shift 01. Measure from heel to longest toe.</p>'+sizes.map((n,i)=>'<div class="row"><b>EU '+n+'</b><span>'+[23.5,24,24.5,25.5,26,26.5,27.5,28,28.5,29.5][i]+' cm</span></div>').join(''));
function shop(p){
 dialog.close();choose(p);window.scrollTo({top:0});
}
function renderGrid(){
 $('#grid').replaceChildren();
 for(const p of collection.filter(p=>!$('#filter').value||p.colour===$('#filter').value)){
  const tile=document.createElement('button');tile.className='tile';
  tile.style.setProperty('--paper',p.paper);
  tile.innerHTML=`<img src="${p.id}-view.webp" alt="${p.colour} Shift 01"><div class="row"><b>Shift 01 · ${p.name}</b>${money(p.price)}</div>`;
  tile.onclick=()=>shop(p);$('#grid').append(tile);
 }
}
$('#filter').onchange=renderGrid;
$('#heart').onclick=()=>{
 const i=saved.indexOf(selected.id);
 if(i<0)saved.push(selected.id);else saved.splice(i,1);
 sync();
};
const find=id=>collection.find(p=>p.id===id);
function showSaved(){
 openPanel('Saved',saved.length?'':'<p>Use the heart to save a colourway.</p>');
 saved.forEach((id,i)=>{
  const p=find(id),row=document.createElement('div');row.className='item';
  row.innerHTML=`<img src="${id}-view.webp" alt=""><div>Shift 01 · ${p.name}<br><button class="underline">Choose size</button></div><button>Remove</button>`;
  row.querySelector('button').onclick=()=>shop(p);
  row.lastChild.onclick=()=>{saved.splice(i,1);sync();showSaved()};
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
  row.innerHTML=`<img alt="" src="${p.id}-view.webp"><div><b>${p.name} · EU ${item.size}</b><br>${money(p.price*item.qty)}<div class="qty"><button aria-label="Decrease quantity">−</button>${item.qty}<button aria-label="Increase quantity">+</button></div></div><button class="underline">Remove</button>`;
  const [minus,plus,remove]=row.querySelectorAll('button');
  function change(qty){if(qty)item.qty=qty;else bag.splice(i,1);sync();showBag()}
  minus.onclick=()=>change(item.qty-1);plus.onclick=()=>change(item.qty+1);remove.onclick=()=>change(0);
  $('#body').append(row);
 });
 $('#body').insertAdjacentHTML('beforeend','<div class="row"><b>Total</b>'+money(total)+'</div><button class="cta" id="checkout">Demo checkout</button>');
 $('#checkout').onclick=()=>{
  openPanel('Review order',bag.map(item=>'<p>'+item.qty+' × Shift 01 · '+find(item.id).name+' · EU '+item.size+'</p>').join('')+'<b>Total '+money(total)+'</b><p>This portfolio demo simulates checkout. No payment or delivery will be processed.</p><button id="back" class="underline">Edit bag</button><button id="confirm" class="cta">Complete demo order</button>');
  $('#back').onclick=showBag;
  $('#confirm').onclick=()=>{bag.length=0;sync();openPanel('Demo complete','<p>Thanks for trying Sole Society. Your demo order is complete.</p><button class="cta">Continue shopping</button>');$('#body button').onclick=()=>dialog.close()};
 };
}
$('#bag').onclick=showBag;
choose(selected);renderGrid();boot().catch(unavailable);
