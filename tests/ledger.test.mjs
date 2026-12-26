// node tests/ledger.test.mjs
import assert from'node:assert/strict';
import{S}from'../js/core.js';import*as L from'../js/ledger.js';
const set=a=>{S.R=Object.fromEntries(a.map(r=>[r.id,r]));S.ver++},add=(...a)=>{a.forEach(r=>S.R[r.id]=r);S.ver++};
const v=(id,at,d,p,q=1,x={})=>({id,k:'v',no:at,t:'c',d,at,lines:[{i:'بلطي',id:'i1',p,q,u:'kg'}],...x}),m=(id,at,d,type,amt,x={})=>({id,k:'m',no:at,t:'c',d,at,type,amt,...x}),D='2026-12-22';
const c={id:'c',k:'c',name:'محمد',open:0,at:1};
// سيناريو التسليم
set([c,v('v1',10,D,5000)]);assert.equal(L.bal('c'),5000);assert.equal(L.inv(S.R.v1).st,'due');
add(m('m1',11,D,'cash',2000));add(m('m2',12,D,'disc',500));assert.equal(L.bal('c'),2500);assert.equal(L.inv(S.R.v1).st,'part');assert.equal(L.inv(S.R.v1).rem,2500);
add(m('m3',13,D,'cash',1000));assert.equal(L.bal('c'),1500);const s=L.statement('c','','');assert.equal(s.close,1500);assert.equal(s.rows.length,4);
// مثال 1001 و1002
set([c,v('a',1,D,5000),v('b',2,D,3000),m('p',3,D,'cash',2000),m('d',4,D,'disc',500)]);let x=L.stats('c');assert.deepEqual([x.buy,x.paid,x.disc,L.bal('c')],[8000,2000,500,5500]);
// توزيع دفعة على فاتورتين، والزيادة رصيد للعميل
add(m('q',5,D,'bank',1500,{alloc:{b:1000}}));assert.equal(L.inv(S.R.b).paid,1000);assert.equal(L.inv(S.R.a).paid,3000);
add(m('z',6,D,'cash',9000));assert.equal(L.bal('c'),-5000);assert.equal(L.settle('c').credit,5000);assert.equal(L.inv(S.R.a).st,'full');
// إلغاء
S.R.z={...S.R.z,void:{at:1,why:'x'}};S.ver++;assert.equal(L.bal('c'),4000);
// دورة الدفتر: باقي − تحصيل بالليل + وجبة تاني يوم
set([{...c,open:10000},m('p1',9,D,'cash',3000),v('w1',10,D,70,50),m('p2',20,D,'cash',4000),v('w2',30,'2026-12-23',70,20)]);
let b=L.before(S.R.w1);assert.deepEqual([b.o,b.after],[10000,7000]);b=L.before(S.R.w2);assert.deepEqual([b.o,b.pays.length,b.after],[10500,1,6500]);assert.equal(L.bal('c'),7900);
// خصم ومصاريف وجرامات ومخزن وربح ومرتجع
set([c,{id:'i1',k:'r',name:'بلطي',p:100,at:1},{id:'b1',k:'b',t:'s',d:D,at:1,fees:100,lines:[{id:'i1',p:50,q:100,u:'kg'}]},
 {id:'v1',k:'v',no:1,t:'c',d:D,at:2,disc:40,fees:30,lines:[{id:'i1',i:'بلطي',p:100,q:10,u:'kg',disc:20,c:51},{id:'i1',i:'بلطي',p:100,q:500,u:'g',c:51}]},{id:'e1',k:'e',d:D,at:3,amt:60}]);
assert.equal(L.total(S.R.v1),1020);assert.equal(L.stock().i1.q,89.5);assert.equal(L.stock().i1.cost,51);
let P=L.pl(D,D);assert.deepEqual([P.sales,P.cost,P.exp,P.net,P.miss,P.disc],[1020,5100,60,-4140,0,60]);
let r=L.returnable(S.R.v1);assert.ok(Math.abs(r[0].unit*10+r[1].unit*500-990)<1e-9);
add(m('rt',5,D,'ret',194,{v:'v1',alloc:{v1:194},lines:[{ix:0,id:'i1',q:2,u:'kg',c:51}]}));assert.equal(L.stock().i1.q,91.5);assert.equal(L.returnable(S.R.v1)[0].left,8);assert.equal(L.bal('c'),826);
// النقل من النسخة القديمة: نفس الرصيد
const o={c:{id:'c',k:'c',name:'ذاد',open:200,at:1},a:{id:'a',k:'v',t:'c',d:D,at:5,lines:[{i:'بلطي',p:70,q:10}],paid:100,sent:true},n:{id:'n',k:'v',t:'c',d:D,at:9,lines:[],paid:300,sent:false}};
set(L.migrate(o));assert.equal(L.bal('c'),500);assert.equal(S.R.a.no,1001);assert.equal(L.before(S.R.a).after,100);
// ديون شخصية: لوحدها، وما تأثرش على الشغل
const pl0=JSON.stringify(L.pl('',''));add({id:'p1',k:'p',name:'أ',at:1});add({id:'p2',k:'p',name:'ب',at:2});add({id:'q1',k:'q',t:'p1',d:D,at:3,type:'lend',amt:500});add({id:'q2',k:'q',t:'p1',d:D,at:4,type:'back',amt:200});add({id:'q3',k:'q',t:'p2',d:D,at:5,type:'back',amt:50});
assert.equal(L.pbal('p1'),300);assert.deepEqual(L.ptotal(),{owe:300,adv:50});assert.equal(JSON.stringify(L.pl('','')),pl0);assert.equal(L.bal('c'),500);
// راس المال: الكاش بيتحرك مع الشغل، والتحصيل والدفع ما يغيروش راس المال
const T0=Date.now()-1e6,d1=(x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`)(new Date());
set([{...c,open:1000},{id:'s',k:'s',name:'م',open:400,at:1},{id:'i1',k:'r',name:'بلطي',at:1,buy:50},{id:'w',k:'w',i:'i1',q:10,d:d1,at:2},{id:'old',k:'m',t:'c',d:d1,at:3,type:'cash',amt:100},{id:'cash',k:'x',amt:5000,at:T0}]);
let k0=L.capital();assert.deepEqual([k0.cash,k0.cust,k0.sup,k0.total],[5000,900,400,5500]);
add({id:'n1',k:'m',t:'c',d:d1,at:T0+1000,type:'cash',amt:300});add({id:'n2',k:'m',t:'c',d:d1,at:T0+2000,type:'bank',amt:200});add({id:'n3',k:'y',t:'s',d:d1,at:T0+3000,type:'cash',amt:150});
k0=L.capital();assert.deepEqual([k0.cash,k0.bank,k0.total],[5150,200,5500]);
add({id:'n4',k:'e',d:d1,at:T0+4000,amt:50});assert.equal(L.capital().total,5450);
add({id:'p9',k:'p',name:'ي',at:T0+5000});add({id:'q8',k:'q',t:'p9',d:d1,at:T0+5000,type:'lend',amt:70});assert.deepEqual([L.capital().cash,L.capital().total],[5100,5520]);
add({id:'q9',k:'q',t:'p9',d:d1,at:T0+9000,type:'lend',amt:80});assert.deepEqual([L.capital().cash,L.capital().total],[5020,5520]);
add({id:'n5',k:'m',t:'c',d:'2020-01-01',at:T0+9500,type:'cash',amt:10});assert.equal(L.money().cash,5020);
// مطابقة الشرا بالبيع
const B=(id,i,q,p,u='kg',f=0)=>({id,k:'b',t:'s',d:d1,at:1,fees:f,lines:[{id:i,i,p,q,u}]}),VV=(id,i,q,p,u='kg')=>({id,k:'v',no:1,t:'c',d:d1,at:2,lines:[{id:i,i,p,q,u}]});
set([c,B('b1','a',100,50,'kg',100),VV('v1','a',60,70),VV('v2','a',35000,70,'g'),B('b2','ok',10,10),VV('v3','ok',10,15),B('b3','ns',5,10),VV('v4','nb',3,10),B('b4','mo',5,10),VV('v5','mo',6,10),B('b5','mx',2,100,'box'),VV('v6','mx',20,15),{...VV('v7','a',99,70),void:{at:1}},{...VV('v8','a',99,70),d:'2020-01-01'}]);
const MM=Object.fromEntries(L.match(d1,d1).map(x=>[x.id+x.u,[x.st,x.diff,x.net,x.lost]]));
assert.deepEqual(MM,{akg:['less',5,1550,255],okkg:['ok',0,50,0],nskg:['nosell',5,-50,50],nbkg:['nobuy',-3,30,0],mokg:['more',-1,10,0],mxbox:['mix',2,-200,0],mxkg:['mix',-20,300,0]});
// ربح اليوم = المبيعات - مشتريات نفس اليوم - المصروفات، وسعر امبارح ما يأثرش
set([c,{...B('o1','a',100,10),d:'2020-01-01'},B('n1','a',100,80),VV('v1','a',100,100),{id:'e',k:'e',d:d1,at:3,amt:300}]);assert.deepEqual([L.pl(d1,d1).net,L.pl(d1,d1).miss],[1700,0]);
add(VV('v2','zz',10,50));assert.equal(L.pl(d1,d1).miss,1);add({id:'zz',k:'r',name:'zz',buy:30,at:1});assert.deepEqual([L.pl(d1,d1).net,L.pl(d1,d1).miss],[1900,0]);
// الطاولة: صندوق بيتشري بالعدد وبيتوزع بالكيلو باسم الصنف
assert.equal(L.tabName('طوله سمك مرجان'),'سمك مرجان');assert.equal(L.tabName('طاولة  بلطي'),'بلطي');assert.equal(L.isTab('طاولة'),false);assert.equal(L.isTab('سمك مرجان'),false);
{const l={i:'مرجان',id:'i1',...L.tabLine(1,3200,31.5)};set([c,{id:'s',k:'s',name:'م'},{id:'b',k:'b',t:'s',d:D,at:1,lines:[l]},v('v1',2,D,165,15),v('v2',3,D,130,4),v('v3',4,D,120,12.5)]);
assert.equal(L.btotal(S.R.b),3200);const[t]=L.match(D,D);assert.deepEqual([t.st,t.net,L.pl(D,D).net,L.pl(D,D).miss],['ok',1295,1295,0]);assert.equal(L.btotal({lines:[{...l,...L.tabLine(3,3333.33,97)}]}),9999.99)}
console.log('ledger ok');
