(function(){
const SK="rentalSyncUrl",SN="rentalShopSnaps";
const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const rd=()=>{try{return JSON.parse(g(SN)||"[]")}catch(e){return[]}};
const wr=a=>{try{localStorage.setItem(SN,JSON.stringify(a))}catch(e){if(a.length>1)wr(a.slice(0,-1))}};
const cnt=o=>((o&&o.rentals)||[]).length;
const tm=t=>new Date(t).toLocaleString("th-TH",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
function snap(js,why){
  try{
    const o=JSON.parse(js);if(!cnt(o))return;
    const a=rd();if(a[0]&&a[0].js===js)return;
    a.unshift({t:Date.now(),why:why,js:js});wr(a.slice(0,3));
  }catch(e){}
}
/* เก็บสำเนาอัตโนมัติ เมื่อข้อมูลทั้งชุดถูกแทนที่ (ดึงจาก Sheets / ซิงค์อัตโนมัติ / นำเข้าไฟล์) */
let ref=S,prev=JSON.stringify(S);
setInterval(()=>{
  try{
    if(S!==ref){const cur=JSON.stringify(S);if(cur!==prev)snap(prev,"ก่อนถูกแทนที่");ref=S;prev=cur}
    else prev=JSON.stringify(S);
  }catch(e){}
},1500);

/* ปุ่ม ⬇ ดึงจาก Sheets แบบปลอดภัย */
const b=document.getElementById("sy3");
if(b)b.onclick=async e=>{
  e.preventDefault();const u=g(SK);if(!u)return alert("ตั้งค่าซิงค์ก่อน");
  try{
    const o=await (await fetch(u)).json();
    if(!(o.products&&o.rentals&&o.expenses))return alert("ใน Sheets ยังไม่มีข้อมูลที่ใช้ได้");
    const a=cnt(S),c=cnt(o);
    let m="ข้อมูลในเครื่องนี้จะถูกแทนที่ด้วยข้อมูลจาก Sheets\n\nในเครื่องนี้: "+a+" รายการเช่า\nใน Sheets: "+c+" รายการเช่า\n";
    if(c<a)m+="\n⚠️ ใน Sheets มีน้อยกว่าในเครื่องนี้ อาจเป็นข้อมูลเก่า ถ้าไม่แน่ใจให้กดยกเลิก แล้วกด ⬆ ส่งขึ้น Sheets แทน\n";
    m+="\n(ระบบเก็บสำเนาข้อมูลเดิมไว้ให้ กู้คืนได้ที่ลิงก์ ↩ กู้ข้อมูลก่อนหน้า)";
    if(!confirm(m))return;
    snap(JSON.stringify(S),"ก่อนกดดึงจาก Sheets");
    S=o;save();render();
  }catch(x){alert("ดึงไม่สำเร็จ ตรวจสอบลิงก์และอินเทอร์เน็ต")}
};

/* ลิงก์กู้ข้อมูลก่อนหน้า */
const f=document.getElementById("ex").parentNode;
f.insertAdjacentHTML("beforeend",'<br><a href="#" id="sp1" style="color:var(--pk)">↩ กู้ข้อมูลก่อนหน้า (สำเนาอัตโนมัติ)</a>');
document.getElementById("sp1").onclick=e=>{
  e.preventDefault();
  const a=rd();
  if(!a.length)return alert("ยังไม่มีสำเนา (ระบบจะเก็บให้ทุกครั้งที่ข้อมูลถูกแทนที่)");
  let m="เลือกสำเนาที่ต้องการกู้ (พิมพ์เลข):\n\n";
  a.forEach((x,i)=>{let n=0;try{n=cnt(JSON.parse(x.js))}catch(e){}m+=(i+1)+") "+tm(x.t)+" · "+n+" รายการเช่า · "+x.why+"\n"});
  const k=parseInt(prompt(m,"1"),10);
  if(!(k>=1&&k<=a.length))return;
  if(!confirm("กู้สำเนาข้อมูลข้อ "+k+"? ข้อมูลปัจจุบันจะถูกเก็บเป็นสำเนาไว้ให้ด้วย"))return;
  try{
    const o=JSON.parse(a[k-1].js);
    snap(JSON.stringify(S),"ก่อนกู้ข้อมูล");
    S=o;save();render();
    alert("กู้ข้อมูลแล้ว");
  }catch(x){alert("กู้ไม่สำเร็จ")}
};
})();
