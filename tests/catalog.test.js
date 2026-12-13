import { catalogParams } from '../src/utils/catalog.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { defaultVariant, discount, displayPrice, emptyFilters, filterProducts, findVariant, convertPrice } from '../src/utils/catalog.js';
import { entryKey, inquiryMessage, readPreferences, resolveEntry, restoreCart, restoreFavorites, storageKey, subtotal, updateCart, whatsappLink } from '../src/utils/inquiry.js';
import { storeStatus } from '../src/utils/hours.js';
import { configuredData, validateCatalog } from '../scripts/validate.js';

const data = configuredData();
const items = [
  { id:'alpha', name:{en:'Alpha Phone',ar:'ألفا فون'}, summary:{en:'128 GB',ar:'١٢٨ غيغابايت'}, categoryId:'phones', brandId:'north',
    price:300, storage:'128gb', availability:'in-stock', featured:true, arrivalDate:'2026-11-10' },
  { id:'beta', name:{en:'Beta Phone',ar:'بيتا فون'}, categoryId:'phones', brandId:'south',
    price:null, availability:'pre-order', arrivalDate:'2026-11-12' },
  { id:'gamma', name:{en:'Gamma Tablet',ar:'غاما لوحي'}, categoryId:'tablets', brandId:'north',
    price:149, availability:'in-stock', arrivalDate:'2026-11-11' },
];
const categories=[{id:'phones',name:{en:'Smartphones',ar:'هواتف'}},{id:'tablets',name:{en:'Tablets',ar:'أجهزة لوحية'}}];
const brands=[{id:'north',name:{en:'North',ar:'نورث'}},{id:'south',name:{en:'South',ar:'ساوث'}}];
const search=(query='', filters={})=>filterProducts(items,categories,brands,{...emptyFilters,...filters},query,'en').map((p)=>p.id);

test('search matches English, Arabic, brands, and combined criteria',()=>{
  assert.deepEqual(search('الفا نُورث'),['alpha']);
  assert.deepEqual(search('south phone'),['beta']);
  assert.deepEqual(search('',{category:'phones',brands:['north'],min:'200',max:'310',availability:['in-stock'],storage:['128gb']}),['alpha']);
  assert.deepEqual(search('',{category:'phones',brands:['north'],max:'299'}),[]);
});
test('unknown prices are never sorted or filtered as zero',()=>{
  assert.deepEqual(search('',{sort:'low'}),['gamma','alpha','beta']);
  assert.deepEqual(search('',{sort:'high'}),['alpha','gamma','beta']);
  assert.deepEqual(search('',{sort:'latest'}),['beta','gamma','alpha']);
  assert.deepEqual(search('',{max:'10'}),[]);
  assert.equal(discount(null,200),0);
  assert.equal(discount(19.99,30),10.01);
  assert.equal(discount(25,20),0);
  assert.equal(convertPrice(19.99,90000),1799100);
});
const variantProduct={
  ...items[0], options:[{id:'color',values:[{id:'blue',label:{en:'Blue',ar:'أزرق'}},{id:'red',label:{en:'Red',ar:'أحمر'}}]},
    {id:'storage',values:[{id:'128gb',label:{en:'128 GB',ar:'١٢٨ غيغابايت'}},{id:'256gb',label:{en:'256 GB',ar:'٢٥٦ غيغابايت'}}]}],
  variants:[{id:'blue-128',options:{color:'blue',storage:'128gb'},price:300,availability:'in-stock'},
    {id:'blue-256',options:{color:'blue',storage:'256gb'},price:360,availability:'out-of-stock'},
    {id:'red-256',options:{color:'red',storage:'256gb'},price:380,availability:'limited'}],
};
test('variants resolve stored choices and prevent unavailable combinations',()=>{
  const initial=defaultVariant(variantProduct);
  assert.equal(displayPrice(variantProduct),300);
  assert.equal(findVariant(variantProduct,initial,'color','red').id,'red-256');
  assert.equal(findVariant(variantProduct,initial,'storage','256gb'),null);
  assert.equal(resolveEntry([variantProduct],{productId:'alpha',variantId:'blue-256'}),null);
  assert.equal(resolveEntry([variantProduct],{productId:'alpha'}),null);
});
test('cart merges exact variants, updates quantities, and prices known items only',()=>{
  const a={productId:'alpha',variantId:'blue-128',quantity:2};
  const b={productId:'alpha',variantId:'red-256',quantity:1};
  const list=[variantProduct,items[1]];
  let cart=restoreCart(list,[a,a,b,{productId:'missing'},{productId:'beta',quantity:3}]);
  assert.deepEqual(cart.map(entryKey),['alpha:blue-128','alpha:red-256','beta:']);
  assert.equal(cart[0].quantity,4);
  cart=updateCart(cart,{...a,quantity:1});
  assert.equal(subtotal(cart.map((entry)=>resolveEntry(list,entry))),680);
  cart=updateCart(cart,{...b,quantity:0});
  assert.equal(cart.length,2);
  assert.deepEqual(restoreCart(list,{}),[]);
});
test('restoration validates favorites and isolates client keys',()=>{
  const values=new Map([[storageKey('north'), '{"favorites":["alpha","removed","alpha"]}'],[storageKey('south'),'{bad']]);
  const storage={getItem:key=>values.get(key)??null};
  assert.deepEqual(restoreFavorites(items,readPreferences('north',storage).favorites),['alpha']);
  assert.deepEqual(readPreferences('south',storage),{});
  assert.deepEqual(readPreferences('other',storage),{});
});
test('inquiries contain quantity, variants, unknown prices, subtotal, and encoded notes',()=>{
  const rows=[resolveEntry([variantProduct],{productId:'alpha',variantId:'red-256',quantity:2}),resolveEntry(items,{productId:'beta',quantity:1})];
  const business={name:{en:'Example Shop',ar:'متجر تجريبي'},demo:false,contact:{whatsapp:'12025550142'}};
  const message=inquiryMessage({business,rows,note:'Pickup & availability?',language:'en',currency:'USD',exchangeRate:90000,text:data.locales.en});
  for(const phrase of ['Example Shop','Red · 256 GB','× 2','Price to be confirmed','$760','Pickup & availability?']) assert.ok(message.includes(phrase));
  assert.equal(new URL(whatsappLink(business,message)).searchParams.get('text'),message);
  assert.equal(whatsappLink({...business,demo:true},message),null);
  assert.equal(whatsappLink({...business,contact:{whatsapp:''}},message),null);
});
test('hours use Beirut time and support splits, closed days, and overnight carryover',()=>{
  const hours=[[],[{opens:'09:00',closes:'13:00'},{opens:'17:00',closes:'02:00'}],[],[],[],[],[]];
  assert.equal(storeStatus(hours,'Asia/Beirut',new Date('2026-12-07T08:00:00Z')).open,true);
  assert.equal(storeStatus(hours,'Asia/Beirut',new Date('2026-12-07T11:00:00Z')).open,false);
  assert.equal(storeStatus(hours,'Asia/Beirut',new Date('2026-12-07T23:00:00Z')).open,true);
  assert.equal(storeStatus(hours,'Asia/Beirut',new Date('2026-12-08T00:00:00Z')).open,false);
});
test('bundled data, assets, and negative configuration cases validate',()=>{
  validateCatalog(data,(path)=>existsSync(new URL('../public'+path,import.meta.url)));
  const bad=structuredClone(data);
  bad.products[0].brandId='unknown';
  assert.throws(()=>validateCatalog(bad),/brand for/);
  const badPrice=structuredClone(data);
  badPrice.products[0].price=-2;
  assert.throws(()=>validateCatalog(badPrice),/price/);
  const contact=structuredClone(data);
  contact.business.contact.instagram='javascript:alert(1)';
  assert.throws(()=>validateCatalog(contact),/contact\.instagram/);
});

test('catalog navigation updates its own parameters and leaves other parameters intact', () => {
  const source = '?campaign=spring&category=phones&q=old';
  const params = catalogParams(source, { category: '', q: ' آيفون ' });
  assert.equal(params.get('campaign'), 'spring');
  assert.equal(params.has('category'), false);
  assert.equal(params.get('q'), 'آيفون');
});
