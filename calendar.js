(function(){
TABS.push(["c","ปฏิทิน"]);
const TH=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const DW=["อา","จ","อ","พ","พฤ","ศ","ส"];
/* ลำดับรุ่น + สี (ตามชื่อสีใน Google Calendar) — ถ้าจะเพิ่มรุ่นใหม่ ให้เพิ่มแถวในตารางนี้ */
const FAM=[
["ixy30s","Ixy30s","#E8C55A"],
["ixy32s","Ixy32s","#A89F94"],
["ixy10s","Ixy10s","#53946B"],
["ixy50s","Ixy50s","#8A8FCC"],
["ixy930is","Ixy930is","#CF4F46"],
["ixy920is","Ixy920is","#B09EDB"],
["ixy900is","Ixy900is","#6DBB86"],
["ixy510is","Ixy510is","#D98880"],
["ixus80is","Ixus80is","#8A6F64"],
["ixy600f","Ixy600f","#9A6CAE"],
["ixy630f","Ixy630f","#9A52AE"],
["ixy650f","Ixy650f","#95BB5F"],
["a3200is","A3200is","#E5744B"],
["instaxmini13","Instax mini 13","#6992E6"],
["instaxmini12","Instax mini 12","#B0527A"]];
const fk=n=>String(n||"").toLowerCase().replace(/[^a-z0-9]/g,"");
const famIdx=p=>FAM.findIndex(f=>fk(p.name).startsWith(f[0]));
const nat=(a,b)=>String(a).localeCompare(String(b),"en",{numeric:true,sensitivity:"base"});
function fullSort(){
  S.products.sort((a,b)=>{
    const x=famIdx(a),y=famIdx(b);
    return (x<0?999:x)-(y<0?999:y)||nat(a.name,b.name);
  });
}
/* ครั้งแรกเรียงตามรุ่นให้ทั้งหมด หลังจากนั้นเคารพลำดับที่ลากเอง และจัดสินค้าใหม่เข้ากลุ่มรุ่นเดียวกัน */
function sortP(){
  let ch=false;
  if(!Array.isArray(S.ordIds)){fullSort();ch=true}
  else{
    const known=new Set(S.ordIds);
    const fresh=S.products.filter(p=>!known.has(p.id));
    if(fresh.length){
      const base=S.products.filter(p=>known.has(p.id));
      fresh.forEach(p=>{
        const f=famIdx(p);let at=base.length;
        if(f>=0){
          let last=-1;base.forEach((q,i)=>{if(famIdx(q)===f)last=i});
          if(last>=0)at=last+1;
          else{const nx=base.findIndex(q=>{const g=famIdx(q);return g<0||g>f});at=nx>=0?nx:base.length}
        }
        base.splice(at,0,p);
      });
      S.products=base;ch=true;
    }
  }
  const ids=S.products.map(p=>p.id);
  if(ch||!S.ordIds||ids.join()!==S.ordIds.join()){S.ordIds=ids;ch=true}
  return ch;
}
const col=pid=>{
  const i=S.products.findIndex(p=>p.id==pid);
  const f=i<0?-1:famIdx(S.products[i]);
  if(f>=0)return FAM[f][2];
  return "hsl("+Math.round(Math.max(0,i)*137.5%360)+",55%,38%)";
};
const ink=c=>{
  const m=/^#([0-9a-f]{6})$/i.exec(c);if(!m)return "#fff";
  const n=parseInt(m[1],16),r=n>>16,g=(n>>8)&255,b=n&255;
  return (0.299*r+0.587*g+0.114*b)>165?"#2a2326":"#fff";
};
function tot(p,n){
  const b=p.price||0,o=p.promo;
  if(!o||n<2)return n*b;
  const t={2:o.d2,3:o.d3,4:o.d4};
  if(n<=4)return t[n]>0?t[n]:n*b;
  const base=o.d4>0?o.d4:4*b;
  return base+(n-4)*(o.ex>0?o.ex:b);
}
let cm=new Date();cm=new Date(cm.getFullYear(),cm.getMonth(),1);

const st=document.createElement("style");
st.textContent=".cal{border:1px solid var(--ln);border-radius:12px;overflow:hidden;background:var(--card)}"
+".cal-h{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:12px;color:var(--mut);padding:6px 0;border-bottom:1px solid var(--ln)}"
+".cal-w{display:grid;grid-template-columns:repeat(7,1fr);grid-auto-rows:auto;border-bottom:1px solid var(--ln);position:relative;padding-bottom:3px}"
+".cal-w:last-child{border-bottom:0}"
+".cal-d{grid-row:1;text-align:center;font-size:12px;padding:4px 0;color:var(--tx)}"
+".cal-d.o{color:var(--mut);opacity:.55}"
+".cal-d.t span{background:var(--pk);color:#fff;border-radius:99px;padding:1px 6px}"
+".cal-b{font-size:11px;line-height:17px;height:17px;margin:1px 2px;padding:0 5px;border-radius:5px;color:#fff;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;cursor:pointer;border:0;text-align:left;font-family:inherit}"
+".cal-b.dn{opacity:.5}"
+".cal-b.cl{border-top-left-radius:0;border-bottom-left-radius:0;margin-left:0}"
+".cal-b.cr{border-top-right-radius:0;border-bottom-right-radius:0;margin-right:0}"
+".cal-l{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:10px;font-size:12px;color:var(--mut)}"
+".cal-l i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}";
st.textContent+=".dg{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;font-size:22px;color:var(--mut);padding:8px 10px 8px 0;line-height:1;flex:0 0 auto}.row.dg-on{background:var(--ok);opacity:.9;border-radius:12px}";
document.head.appendChild(st);

const dd=s=>new Date(s+"T00:00:00");
const diff=(a,b)=>Math.round((b-a)/864e5);

function vC(v){
  const y=cm.getFullYear(),m=cm.getMonth();
  const first=new Date(y,m,1),startGrid=new Date(y,m,1-first.getDay());
  const weeks=Math.ceil((first.getDay()+new Date(y,m+1,0).getDate())/7);
  const td=today();
  let html='<div class="card"><div class="dn"><button class="btn g" id="cm_p">‹</button><div><div class="big">'+TH[m]+" "+(y+543)+'</div><div class="mut" id="cm_n"></div></div><button class="btn g" id="cm_x">›</button></div>'
    +'<div style="display:flex;gap:8px;margin-top:10px"><button class="btn g s" id="cm_t" style="flex:1">เดือนนี้</button><button class="btn s" id="cm_add" style="flex:1">＋ เพิ่มรายการเช่า</button></div><div class="mut" style="margin-top:8px;font-size:12px">กดแถบสี = แก้ไข/ลบ · กดตัวเลขวันที่ = เพิ่มรายการเช่าวันนั้น</div></div>'
    +'<div class="cal"><div class="cal-h">'+DW.map(x=>"<div>"+x+"</div>").join("")+"</div>";
  let count=new Set();
  for(let w=0;w<weeks;w++){
    const ws=new Date(startGrid);ws.setDate(ws.getDate()+w*7);
    const wsIso=iso(ws),weIso=iso(new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()+6));
    // รายการที่คาบเกี่ยวสัปดาห์นี้
    const L=S.rentals.filter(r=>r.start<=weIso&&r.end>=wsIso).map(r=>{
      const a=Math.max(0,diff(ws,dd(r.start))),b=Math.min(6,diff(ws,dd(r.end)));
      return {r,a,b,cl:r.start<wsIso,cr:r.end>weIso};
    }).sort((p,q)=>p.a-q.a||(q.b-q.a)-(p.b-p.a)||p.r.id-q.r.id);
    const lanes=[];
    L.forEach(x=>{
      let i=0;
      while(lanes[i]&&lanes[i]>=x.a)i++;
      lanes[i]=x.b;x.lane=i;
    });
    html+='<div class="cal-w">';
    for(let i=0;i<7;i++){
      const d=new Date(ws);d.setDate(d.getDate()+i);
      const o=d.getMonth()!=m,t=iso(d)==td;
      html+='<div class="cal-d'+(o?" o":"")+(t?" t":"")+'" data-day="'+iso(d)+'" style="cursor:pointer;grid-column:'+(i+1)+'"><span>'+d.getDate()+"</span></div>";
    }
    L.forEach(x=>{
      const r=x.r;if(!(dd(r.end)>=first&&dd(r.start)<=new Date(y,m+1,0)))return;
      count.add(r.id);
      const n=days(r.start,r.end);
      html+='<button class="cal-b'+(r.done?" dn":"")+(x.cl?" cl":"")+(x.cr?" cr":"")+'" data-r="'+r.id+'" style="grid-row:'+(x.lane+2)+";grid-column:"+(x.a+1)+" / "+(x.b+2)+";background:"+col(r.pid)+";color:"+ink(col(r.pid))+'">'
        +(x.cl?"◂ ":"")+esc(pname(r.pid))+" "+n+"d "+esc(r.cust)+"</button>";
    });
    html+="</div>";
  }
  html+="</div>";
  const seen={},leg=[];
  S.products.forEach(p=>{
    if(!S.rentals.some(r=>count.has(r.id)&&r.pid==p.id))return;
    const f=famIdx(p),k=f>=0?"f"+f:"p"+p.id;
    if(seen[k])return;seen[k]=1;
    leg.push([col(p.id),f>=0?FAM[f][1]:p.name]);
  });
  html+='<div class="cal-l">'+leg.map(x=>'<span><i style="background:'+x[0]+'"></i>'+esc(x[1])+"</span>").join("")+"</div>";
  v.innerHTML=html;
  $("cm_n").textContent=count.size+" รายการเช่า";
  $("cm_p").onclick=()=>{cm=new Date(y,m-1,1);render()};
  $("cm_x").onclick=()=>{cm=new Date(y,m+1,1);render()};
  $("cm_t").onclick=()=>{const n=new Date();cm=new Date(n.getFullYear(),n.getMonth(),1);render()};
  $("cm_add").onclick=()=>form(null,td);
  v.querySelectorAll("[data-day]").forEach(c=>c.onclick=()=>form(null,c.dataset.day));
  v.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>detail(S.rentals.find(r=>r.id==b.dataset.r)));
}

function form(r,day){
  const isNew=!r;
  const old=$("cm_ov");if(old)old.remove();
  const d=r||{pid:S.products[0]&&S.products[0].id,cust:"",start:day||today(),end:day||today(),amt:"",done:false};
  const ov=document.createElement("div");
  ov.id="cm_ov";
  ov.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:12px;overflow:auto";
  ov.innerHTML='<div class="card" style="width:100%;max-width:560px;margin:0;max-height:92vh;overflow:auto">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:18px">'+(isNew?"เพิ่มรายการเช่า":"แก้ไขรายการเช่า")+'</b><button class="btn g s" id="cm_c">ปิด ✕</button></div>'
    +'<label>อุปกรณ์</label><select id="cm_p1">'+S.products.map(p=>'<option value="'+p.id+'"'+(p.id==d.pid?" selected":"")+">"+esc(p.name)+"</option>").join("")+"</select>"
    +'<label>ชื่อผู้เช่า / เบอร์โทร</label><input id="cm_cu" value="'+esc(d.cust)+'">'
    +'<div class="g2"><div><label>วันรับ</label><input type="date" id="cm_s" value="'+d.start+'"></div><div><label>วันคืน</label><input type="date" id="cm_e" value="'+d.end+'"></div></div>'
    +'<label>ยอดค่าเช่า (บาท)</label><input type="number" id="cm_a" value="'+(d.amt===""?"":d.amt)+'">'
    +'<div class="mut" id="cm_i" style="margin-bottom:8px"></div>'
    +'<label style="display:flex;align-items:center;gap:8px;color:var(--tx);font-size:15px"><input type="checkbox" id="cm_d" style="width:auto;margin:0"'+(d.done?" checked":"")+'> รับคืนแล้ว</label>'
    +'<div style="display:flex;gap:8px;margin-top:14px"><button class="btn" id="cm_sv" style="flex:1">บันทึก</button>'+(isNew?"":'<button class="btn g" id="cm_del" style="flex:1">ลบ</button>')+"</div>"
    +(isNew?"":'<button class="btn g" id="cm_g" style="width:100%;margin-top:8px">ดูรายละเอียดเต็ม (มัดจำ / การส่ง / ค่าปรับ)</button>')
    +"</div>";
  document.body.appendChild(ov);
  const close=()=>ov.remove();
  ov.onclick=e=>{if(e.target===ov)close()};
  $("cm_c").onclick=close;
  const calc=()=>{
    const p=S.products.find(x=>x.id==$("cm_p1").value),n=days($("cm_s").value,$("cm_e").value);
    if(n>0&&p){$("cm_a").value=tot(p,n);$("cm_i").textContent=n+" วัน (คำนวณจากราคาสินค้า แก้ยอดเองได้)"}
  };
  ["cm_p1","cm_s","cm_e"].forEach(i=>$(i).onchange=calc);
  if(isNew)calc();
  else $("cm_i").textContent=days(d.start,d.end)+" วัน";
  $("cm_sv").onclick=()=>{
    const pid=+$("cm_p1").value,s=$("cm_s").value,e=$("cm_e").value,c=$("cm_cu").value.trim();
    if(!c)return alert("กรุณาใส่ชื่อผู้เช่า");
    if(!s||!e||e<s)return alert("วันที่ไม่ถูกต้อง");
    const dn=$("cm_d").checked;
    const x=S.rentals.find(q=>q!==r&&q.pid==pid&&!q.done&&q.start<=e&&s<=q.end);
    if(!dn&&x&&!confirm("ช่วงนี้ติดคิวของ "+x.cust+" ("+fd(x.start)+" - "+fd(x.end)+") จองซ้อนต่อไหม?"))return;
    if(isNew){S.rentals.push({id:S.next++,pid,cust:c,start:s,end:e,amt:+$("cm_a").value||0,done:dn});cm=new Date(+s.slice(0,4),+s.slice(5,7)-1,1)}
    else{r.pid=pid;r.cust=c;r.start=s;r.end=e;r.amt=+$("cm_a").value||0;r.done=dn}
    save();close();render();
  };
  if(!isNew){
    $("cm_del").onclick=()=>{
      if(!confirm("ลบรายการเช่านี้?\n"+pname(r.pid)+" · "+r.cust+"\n"+fd(r.start)+" – "+fd(r.end)))return;
      S.rentals=S.rentals.filter(q=>q!==r);save();close();render();
    };
    $("cm_g").onclick=()=>{close();qd=r.start;tab="q";render()};
  }
}
function detail(r){if(r)form(r)}

/* ---------- หน้าจัดการสินค้า: แก้ชื่อ + ลากเรียงลำดับ ---------- */
const oldP=vP;
vP=function(v){
  oldP(v);
  const rows=[];
  v.querySelectorAll("[data-e]").forEach(b=>{
    const p=S.products.find(x=>x.id==b.dataset.e),row=b.closest(".row");
    if(!p||!row)return;
    row.dataset.pid=p.id;rows.push(row);
    const x=document.createElement("button");
    x.className="btn g s";x.textContent="แก้ชื่อ";x.style.marginLeft="4px";x.type="button";
    x.onclick=()=>{
      const n=prompt("ชื่อสินค้าใหม่",p.name);
      if(n===null)return;
      const t=n.trim();
      if(!t)return alert("ชื่อสินค้าต้องไม่ว่าง");
      if(S.products.some(q=>q!==p&&q.name.trim().toLowerCase()==t.toLowerCase())&&!confirm("มีสินค้าชื่อ \""+t+"\" อยู่แล้ว ใช้ชื่อซ้ำต่อไหม?"))return;
      p.name=t;save();render();
    };
    b.parentNode.insertBefore(x,b);
    const h=document.createElement("span");
    h.className="dg";h.textContent="⠿";h.title="กดค้างแล้วลากเพื่อเรียงลำดับ";
    const first=row.firstElementChild;
    row.insertBefore(h,first);
    if(first){first.style.flex="1 1 auto";first.style.minWidth="0"}
    drag(h,row);
  });
};
function drag(h,row){
  h.addEventListener("pointerdown",e=>{
    e.preventDefault();
    const par=row.parentNode;
    row.classList.add("dg-on");
    const mv=ev=>{
      const y=ev.clientY;
      if(y<90)window.scrollBy(0,-14);else if(y>innerHeight-90)window.scrollBy(0,14);
      const sib=[...par.children].filter(r=>r!==row&&r.dataset&&r.dataset.pid);
      for(const o of sib){
        const r=o.getBoundingClientRect();
        if(y>=r.top&&y<=r.bottom){
          if(y<r.top+r.height/2)par.insertBefore(row,o);else par.insertBefore(row,o.nextSibling);
          break;
        }
      }
    };
    const up=()=>{
      document.removeEventListener("pointermove",mv);document.removeEventListener("pointerup",up);document.removeEventListener("pointercancel",up);
      row.classList.remove("dg-on");
      const ids=[...par.children].filter(r=>r.dataset&&r.dataset.pid).map(r=>+r.dataset.pid);
      const by={};S.products.forEach(p=>by[p.id]=p);
      const out=ids.map(i=>by[i]).filter(Boolean);
      S.products.forEach(p=>{if(!out.includes(p))out.push(p)});
      if(out.map(p=>p.id).join()!==S.products.map(p=>p.id).join()){S.products=out;S.ordIds=out.map(p=>p.id);save()}
      render();
    };
    document.addEventListener("pointermove",mv);document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up);
  });
}

const oldRender=render;
render=function(){if(sortP())save();if(tab=="c"){nav();vC($("v"))}else oldRender()};
render();
})();
