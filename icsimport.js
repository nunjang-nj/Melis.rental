(function(){
const foot=document.getElementById("ex").parentNode;
foot.insertAdjacentHTML("beforeend",'<br><a href="#" id="ics1" style="color:var(--pk)">⬆ นำเข้ารายการเช่าจากปฏิทิน Google (.ics)</a>');

const key=s=>String(s||"").toLowerCase().replace(/[^a-z0-9ก-๙]/g,"");
const unesc=s=>String(s||"").replace(/\\n/gi," ").replace(/\\([,;\\])/g,"$1").trim();
const p2=n=>String(n).padStart(2,"0");
function tot(p,n){
  const b=p.price||0,o=p.promo;
  if(!o||n<2)return n*b;
  const t={2:o.d2,3:o.d3,4:o.d4};
  if(n<=4)return t[n]>0?t[n]:n*b;
  const base=o.d4>0?o.d4:4*b;
  return base+(n-4)*(o.ex>0?o.ex:b);
}
function pd(line){
  const i=line.indexOf(":");if(i<0)return null;
  const head=line.slice(0,i),v=line.slice(i+1).trim();
  const m=v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/);
  if(!m)return null;
  if(!m[4])return {date:m[1]+"-"+m[2]+"-"+m[3],allday:true,mid:false};
  let d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]));
  if(m[7]==="Z")d=new Date(d.getTime()+7*36e5);
  const date=d.getUTCFullYear()+"-"+p2(d.getUTCMonth()+1)+"-"+p2(d.getUTCDate());
  return {date,allday:false,mid:d.getUTCHours()==0&&d.getUTCMinutes()==0};
}
function parse(txt){
  txt=txt.replace(/\r?\n[ \t]/g,"");
  const out=[];
  txt.split(/BEGIN:VEVENT/i).slice(1).forEach(b=>{
    b=b.split(/END:VEVENT/i)[0];
    const get=n=>{const m=b.match(new RegExp("^"+n+"(?:;[^:\\r\\n]*)?:.*$","im"));return m?m[0]:""};
    const sum=get("SUMMARY");if(!sum)return;
    if(/^STATUS:CANCELLED/im.test(b))return;
    const s=pd(get("DTSTART")),e=pd(get("DTEND"));
    if(!s)return;
    let end=e?e.date:s.date;
    if(e&&end>s.date&&(e.allday||e.mid))end=addD(end,-1);
    if(end<s.date)end=s.date;
    out.push({sum:unesc(sum.slice(sum.indexOf(":")+1)),start:s.date,end});
  });
  return out;
}
function split(sum){
  const m=sum.match(/^(.*?)\s*(\d+)\s*d\b\s*(.*)$/i);
  if(!m)return null;
  const name=m[1].replace(/^[^A-Za-z0-9ก-๙]+/,"").trim();
  if(!name)return null;
  let cust=(m[3]||"").trim().replace(/^k\.?\s*/i,"K.");
  if(!cust)cust="(ไม่ระบุ)";
  return {name,cust};
}

document.getElementById("ics1").onclick=e=>{
  e.preventDefault();
  const inp=document.createElement("input");
  inp.type="file";inp.accept=".ics,text/calendar";
  inp.onchange=()=>{
    const f=inp.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=()=>run(String(r.result));
    r.readAsText(f);
  };
  inp.click();
};

function run(txt){
  const ev=parse(txt);
  if(!ev.length)return alert("ไม่พบรายการในไฟล์นี้ ตรวจสอบว่าเป็นไฟล์ .ics จากปฏิทิน Google");
  const rows=[];let skipNon=0;
  ev.forEach(x=>{const o=split(x.sum);if(!o){skipNon++;return}rows.push({name:o.name,cust:o.cust,start:x.start,end:x.end})});
  if(!rows.length)return alert("ไม่พบรายการที่มีรูปแบบ 'รุ่น 3d k.ชื่อ' ในไฟล์");

  const map={};
  const names=[...new Set(rows.map(x=>x.name))];
  const exact=n=>S.products.find(p=>key(p.name)==key(n));
  names.forEach(n=>{
    const ex=exact(n);if(ex){map[n]=ex.id;return}
    const k=key(n);
    const like=S.products.filter(p=>key(p.name).startsWith(k)||k.startsWith(key(p.name)));
    if(like.length==1){map[n]=like[0].id;return}
    const cnt=rows.filter(x=>x.name==n).length;
    const opts=(like.length?like:S.products).map(p=>p.name).join(", ");
    const a=prompt("ในปฏิทินมีรุ่น \""+n+"\" ("+cnt+" รายการ) แต่ในแอปไม่มีชื่อตรงกัน\n\nพิมพ์ชื่อสินค้าในแอปที่ตรงกัน\nหรือพิมพ์ชื่อใหม่เพื่อสร้างสินค้าใหม่ (ราคา 0)\nเว้นว่าง = ข้ามรุ่นนี้\n\nตัวเลือก: "+opts,"");
    if(a===null||!a.trim())return;
    const hit=exact(a);
    if(hit){map[n]=hit.id;return}
    if(confirm("สร้างสินค้าใหม่ชื่อ \""+a.trim()+"\" (ราคา 0) ใช่ไหม?")){
      const np={id:S.next++,name:a.trim(),price:0};S.products.push(np);map[n]=np.id;
    }
  });

  const td=today(),add=[];let dup=0,skipName=0;
  rows.forEach(x=>{
    const pid=map[x.name];
    if(!pid){skipName++;return}
    if(S.rentals.some(r=>r.pid==pid&&r.start==x.start&&r.end==x.end&&String(r.cust).toLowerCase()==x.cust.toLowerCase())){dup++;return}
    if(add.some(r=>r.pid==pid&&r.start==x.start&&r.end==x.end&&r.cust.toLowerCase()==x.cust.toLowerCase())){dup++;return}
    const p=S.products.find(q=>q.id==pid);
    add.push({pid,cust:x.cust,start:x.start,end:x.end,amt:p?tot(p,days(x.start,x.end)):0,done:x.end<td});
  });
  if(!add.length){save();render();return alert("ไม่มีรายการใหม่ให้นำเข้า\nซ้ำกับที่มีอยู่แล้ว "+dup+" · ข้ามเพราะไม่ได้เลือกรุ่น "+skipName+" · ไม่ใช่รายการเช่า "+skipNon)}
  const noPrice=add.filter(r=>!(r.amt>0)).length;
  if(!confirm("พบรายการเช่าใหม่ "+add.length+" รายการ\nซ้ำกับที่มีอยู่แล้ว (ข้าม) "+dup+"\nข้ามเพราะไม่ได้เลือกรุ่น "+skipName+"\nไม่ใช่รายการเช่า (ข้าม) "+skipNon
    +(noPrice?"\n\nมี "+noPrice+" รายการที่ยอดเป็น 0 (สินค้าราคา 0) ต้องแก้ยอดภายหลัง":"")
    +"\n\nยอดค่าเช่าคำนวณจากราคาสินค้าในแอป นำเข้าเลยไหม?"))return;
  try{localStorage.setItem("rentalShopBeforeIcs",JSON.stringify(S))}catch(x){}
  add.forEach(r=>{r.id=S.next++;S.rentals.push(r)});
  save();render();
  alert("นำเข้า "+add.length+" รายการเรียบร้อยแล้ว");
}
})();
