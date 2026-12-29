import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
const dir=mkdtempSync(join(tmpdir(),'green-plate-test-'));
process.env.DATA_DIR=dir;
const {server,db,validateRecord}=await import('./server.js');
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
async function call(path,method='GET',data){
 const res=await fetch(base+'/api/'+path,{method,headers:{'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
 return [res.status,await res.json()];
}
const record={facility_id:1,date:'2026-12-29',meal:'Lunch',item:'Rice',prepared:50,served:42,students:80,absent:4,kitchen:8,plate:2,recovered:3,disposed:5,compost:2,cost:100,reason:'Not hungry',notes:'Test'};
test('supplied menu is seeded in demo workspace',async()=>{
 const [status,s]=await call('state?facility=1');assert.equal(status,200);assert.equal(s.menu.length,28);assert.equal(s.records.length,42);
 assert.ok(s.menu.some(x=>x.items==='Egg Biryani'&&x.variant==='Veg'));
});
test('measurements balance and persist',async()=>{
 validateRecord(record);assert.equal((await call('records','POST',record))[0],200);
 const [,s]=await call('state?facility=1');assert.equal(s.records[0].prepared,50);
 assert.equal(s.records[0].disposed+s.records[0].compost,7);
 assert.equal(s.records[0].served-s.records[0].plate,40);
});
test('unbalanced and negative measurements rejected',async()=>{
 assert.equal((await call('records','POST',{...record,kitchen:9}))[0],400);
 assert.equal((await call('records','POST',{...record,plate:-1}))[0],400);
});
test('correction is recorded in revision history',async()=>{
 const [,s]=await call('state?facility=1');
 assert.equal((await call('records','PUT',{...record,id:s.records[0].id,notes:'Corrected'}))[0],200);
 assert.equal(db.prepare('SELECT count(*) n FROM revisions').get().n,1);
});
test('feedback duplicate and attendance preference handling',async()=>{
 const f={facility_id:1,date:'2026-12-29',meal:'Lunch',participant:'test-01',rating:5,sufficient:'Yes',excessive:'No',quality:'Yes',menu_ok:'Yes',finished:'Yes',left_food:'No',reason:'Not applicable',suggestions:''};
 assert.equal((await call('feedback','POST',f))[0],200);
 assert.equal((await call('feedback','POST',f))[0],400);
 const a={facility_id:1,date:f.date,meal:f.meal,participant:f.participant,attending:'Yes',portion:'Small'};
 assert.equal((await call('attendance','POST',a))[0],200);
 assert.equal((await call('attendance','POST',{...a,portion:'Large'}))[0],200);
 const [,s]=await call('state?facility=1');assert.equal(s.attendance[0].portion,'Large');
});
test('menu editing and facility initialization',async()=>{
 const [,s]=await call('state?facility=1');const m=s.menu[0];
 assert.equal((await call('menu/'+m.id,'PUT',{...m,items:'Updated dish'}))[0],200);
 assert.equal((await call('facilities','POST',{institution:'Test',hostel:'Test Hostel',mess:'Test Mess'}))[0],200);
 const [,n]=await call('state?facility=2');assert.equal(n.menu.length,28);assert.equal(n.records.length,0);
});
test('goal and improvement persistence',async()=>{
 assert.equal((await call('goals','POST',{facility_id:1,period:'Weekly',target:10,threshold:8}))[0],200);
 assert.equal((await call('improvements','POST',{facility_id:1,description:'Adjust portions',status:'Planned',outcome:''}))[0],200);
 const [,s]=await call('state?facility=1');assert.equal(s.goals[0].target,10);assert.equal(s.improvements.length,1);
});
test('QR SVG rendering',async()=>{
 const {qrSvg}=await import('./qr.js');const svg=qrSvg('https://example.com/?feedback=1');assert.match(svg,/viewBox="0 0 45 45"/);assert.match(svg,/<path/);
});
test('all application views render and calculations agree',async()=>{
 const [,s]=await call('state?facility=1');
 const elements={};
 const context={
  document:{documentElement:{classList:{contains:()=>false}},querySelector:k=>elements[k]??=( {innerHTML:'',textContent:''} ),addEventListener:()=>{}},
  localStorage:{getItem:()=>null},location:{search:''},navigator:{},URLSearchParams,
  fetch:()=>new Promise(()=>{}),console,Date,setTimeout,clearTimeout,fixture:s
 };
 const script=readFileSync(new URL('./app.js',import.meta.url),'utf8');
 runInNewContext(script,context);
 const result=runInNewContext("state=fixture; ['dashboard','menu','record','feedback','attendance','analytics','reports','goals','notifications','settings'].map(p=>{page=p;render();return document.querySelector('#content').innerHTML.length})",context);
 assert.ok(result.every(n=>n>100));
 const calculation=runInNewContext("totals([{prepared:50,served:42,students:80,absent:4,kitchen:8,plate:2,recovered:3,disposed:5,compost:2,cost:100}])",context);
 assert.equal(calculation.waste,7);assert.equal(calculation.consumed,40);assert.equal(calculation.cost,700);
 const pdf=runInNewContext("pdfText(['Green Plate report','Waste: 7 kg'])",context);
 assert.ok(pdf.startsWith('%PDF-1.4'));assert.ok(pdf.includes('xref'));assert.ok(pdf.includes('Waste: 7 kg'));
});
after(async()=>{await new Promise(resolve=>server.close(resolve));db.close();rmSync(dir,{recursive:true,force:true})});
