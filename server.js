import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync, mkdirSync, existsSync} from 'node:fs';
import {join,dirname,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHmac,randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {seed,weekly} from './seed.js';
const root=dirname(fileURLToPath(import.meta.url));
const dataDir=process.env.DATA_DIR||join(root,'data');
mkdirSync(dataDir,{recursive:true});
export const db=new DatabaseSync(join(dataDir,'green-plate.sqlite'));
db.exec(readFileSync(join(root,'schema.sql'),'utf8'));
if(process.env.DEMO_SEED!=='0') seed(db);
const password=process.env.STAFF_PASSWORD||'';
const secret=randomBytes(32);
const sign=v=>createHmac('sha256',secret).update(v).digest('hex');
const same=(a,b)=>timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());
// Without STAFF_PASSWORD the server only listens on this computer and everyone is staff.
function isStaff(req){
  if(!password)return true;
  const [,exp,mac]=(req.headers.cookie||'').match(/(?:^|; )staff=(\d+)\.([a-f0-9]+)/)||[];
  return Boolean(exp)&&Number(exp)>Date.now()&&same(mac,sign(exp));
}
let failures=0,windowStart=0;
export function validateRecord(r){
  for(const k of ['prepared','served','students','absent','kitchen','plate','recovered','disposed','compost','cost']){
    if(r[k]==='' || r[k]==null || !Number.isFinite(Number(r[k])) || Number(r[k])<0) throw Error('Enter a non-negative number for '+k);
  }
  if(+r.prepared<=0) throw Error('Prepared quantity must be greater than zero.');
  if(!Number.isInteger(+r.students)||!Number.isInteger(+r.absent)) throw Error('Student counts must be whole numbers.');
  if(+r.plate>+r.served) throw Error('Plate waste cannot exceed food served.');
  if(Math.abs(+r.prepared-+r.served-+r.kitchen)>.051) throw Error('Prepared must equal served plus kitchen leftovers.');
  if(Math.abs(+r.kitchen+ +r.plate- +r.recovered- +r.disposed- +r.compost)>.051) throw Error('Account for all leftovers using recovered, disposed and compost quantities.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!['Breakfast','Lunch','Dinner'].includes(r.meal)||!r.item?.trim()) throw Error('Enter a date, meal and food item.');
}
const fields=['date','meal','item','prepared','served','students','absent','kitchen','plate','recovered','disposed','compost','cost','reason','notes'];
const collections={
 menu:['weekday','meal','variant','items'],
 feedback:['date','meal','participant','rating','sufficient','excessive','quality','menu_ok','finished','left_food','reason','suggestions'],
 attendance:['date','meal','participant','attending','portion'],
 goals:['period','target','threshold'],
 improvements:['description','status','outcome'],
 facilities:['institution','hostel','mess']
};
function send(res,status,obj){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
async function body(req){let s='';for await(const c of req){s+=c;if(s.length>100000)throw Error('Request too large')}return JSON.parse(s||'{}')}
export const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  const staff=isStaff(req);
  if(url.pathname==='/api/login'&&req.method==='POST'){
    if(Date.now()-windowStart>600000){failures=0;windowStart=Date.now()}
    if(failures>=20)return send(res,429,{error:'Too many attempts. Try again in 10 minutes.'});
    const r=await body(req);
    if(!password||!same(String(r.password||''),password)){failures++;return send(res,401,{error:'Wrong password.'})}
    const exp=String(Date.now()+43200000);
    res.setHeader('Set-Cookie','staff='+exp+'.'+sign(exp)+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200'+(req.headers['x-forwarded-proto']==='https'?'; Secure':''));
    return send(res,200,{saved:true});
  }
  if(url.pathname==='/api/logout'&&req.method==='POST'){
    res.setHeader('Set-Cookie','staff=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
    return send(res,200,{saved:true});
  }
  const open=(req.method==='GET'&&url.pathname==='/api/state')||(req.method==='POST'&&['/api/feedback','/api/attendance'].includes(url.pathname));
  if(url.pathname.startsWith('/api/')&&!staff&&!open)return send(res,401,{error:'Staff sign-in required.'});
  if(url.pathname==='/api/state'&&req.method==='GET'){
    const id=Number(url.searchParams.get('facility')||1);
    const out={staff,protected:Boolean(password),facilities:db.prepare('SELECT * FROM facilities ORDER BY id').all()};
    for(const table of staff?['menu','records','feedback','attendance','goals','improvements']:['menu'])out[table]=db.prepare('SELECT * FROM '+table+' WHERE facility_id=? ORDER BY id DESC').all(id);
    return send(res,200,out);
  }
  if(url.pathname==='/api/records'&&['POST','PUT'].includes(req.method)){
    const r=await body(req);validateRecord(r);
    const values=fields.map(k=>r[k]??'');
    if(req.method==='PUT'){
      const old=db.prepare('SELECT * FROM records WHERE id=? AND facility_id=?').get(r.id,r.facility_id);
      if(!old)throw Error('Record not found');
      db.exec('BEGIN');
      try{
       db.prepare('UPDATE records SET '+fields.map(k=>k+'=?').join(',')+' WHERE id=?').run(...values,r.id);
       db.prepare('INSERT INTO revisions(record_id,previous,replacement) VALUES (?,?,?)').run(r.id,JSON.stringify(old),JSON.stringify(r));
       db.exec('COMMIT');
      }catch(e){db.exec('ROLLBACK');throw e}
    }else db.prepare('INSERT INTO records(facility_id,'+fields.join(',')+') VALUES ('+Array(fields.length+1).fill('?').join(',')+')').run(r.facility_id,...values);
    return send(res,200,{saved:true});
  }
  const m=url.pathname.match(/^\/api\/(menu|feedback|attendance|goals|improvements|facilities)(?:\/(\d+))?$/);
  if(m){
    const [,table,id]=m, cols=collections[table];
    if(req.method==='DELETE'&&table==='menu'&&id){db.prepare('DELETE FROM menu WHERE id=? AND facility_id=?').run(+id,Number(url.searchParams.get('facility')));return send(res,200,{saved:true})}
    if(['POST','PUT'].includes(req.method)){
      const r=await body(req);
      if(table==='feedback'&&(!r.participant||+r.rating<1||+r.rating>5))throw Error('Participant and rating are required.');
      if(table==='attendance'&&!r.participant)throw Error('Participant is required.');
      if(table==='goals'&&(+r.target<0||+r.target>100||+r.threshold<0))throw Error('Enter a valid target and threshold.');
      const names=table==='facilities'?cols:['facility_id',...cols];
      const vals=names.map(k=>r[k]??'');
      if(req.method==='PUT'&&id){
        db.prepare('UPDATE '+table+' SET '+cols.map(k=>k+'=?').join(',')+' WHERE id=? AND facility_id=?').run(...cols.map(k=>r[k]??''),+id,r.facility_id);
      }else if(table==='attendance'&&staff){
        db.prepare('INSERT INTO attendance(facility_id,date,meal,participant,attending,portion) VALUES (?,?,?,?,?,?) ON CONFLICT(facility_id,date,meal,participant) DO UPDATE SET attending=excluded.attending,portion=excluded.portion').run(...vals);
      }else {
       const result=db.prepare('INSERT INTO '+table+'('+names.join(',')+') VALUES ('+names.map(()=>'?').join(',')+')').run(...vals);
       if(table==='facilities'){
        const insert=db.prepare('INSERT INTO menu(facility_id,weekday,meal,variant,items) VALUES (?,?,?,?,?)');
        weekly.forEach((day,i)=>day.forEach((items,j)=>insert.run(Number(result.lastInsertRowid),i,['Breakfast','Lunch','Dinner','Dinner'][j],['Standard','Standard','Non-Veg','Veg'][j],items[0])));
       }
      }
      return send(res,200,{saved:true});
    }
  }
  if(url.pathname.startsWith('/api/'))return send(res,404,{error:'Not found'});
  const files={'/':'index.html','/app.js':'app.js','/qr.js':'qr.js','/style.css':'style.css','/manifest.webmanifest':'manifest.webmanifest','/sw.js':'sw.js','/icon.svg':'icon.svg','/icon-192.png':'icon-192.png','/icon-512.png':'icon-512.png'};
  const file=files[url.pathname];
  if(!file||!existsSync(join(root,file))){res.writeHead(404);return res.end('Not found')}
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
  res.writeHead(200,{'Content-Type':types[extname(file)]});res.end(readFileSync(join(root,file)));
 }catch(e){send(res,400,{error:String(e.message).includes('UNIQUE constraint')?'A submission already exists for this participant and meal.':e.message})}
});
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 if(process.env.NODE_ENV==='production'&&password.length<10)throw Error('Set STAFF_PASSWORD (at least 10 characters).');
 server.listen(Number(process.env.PORT||3000),password?'0.0.0.0':'127.0.0.1',()=>console.log('Green Plate at http://localhost:'+(process.env.PORT||3000)));
}
