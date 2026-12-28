(function(){
TABS.push(["c","ปฏิทิน"]);
const TH=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const DW=["อา","จ","อ","พ","พฤ","ศ","ส"];
const PAL=["#e8b83a","#2f9e8f","#b0245a","#3b8fdc","#7b2fa8","#c9302c","#4f9d3e","#e0662b","#5a5a5a","#a89484","#9d7fd6","#d94f8a","#1f7a5a","#6b7bd6"];
const col=pid=>PAL[(+pid||0)%PAL.length];
const SH=["มารับเอง","ส่งโดย Messenger","พัสดุ"];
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
document.head.appendChild(st);

const dd=s=>new Date(s+"T00:00:00");
const diff=(a,b)=>Math.round((b-a)/864e5);

function vC(v){
  const y=cm.getFullYear(),m=cm.getMonth();
  const first=new Date(y,m,1),startGrid=new Date(y,m,1-first.getDay());
  const weeks=Math.ceil((first.getDay()+new Date(y,m+1,0).getDate())/7);
  const td=today();
  let html='<div class="card"><div class="dn"><button class="btn g" id="cm_p">‹</button><div><div class="big">'+TH[m]+" "+(y+543)+'</div><div class="mut" id="cm_n"></div></div><button class="btn g" id="cm_x">›</button></div>'
    +'<div style="display:flex;gap:8px;margin-top:10px"><button class="btn g s" id="cm_t" style="flex:1">เดือนนี้</button></div></div>'
    +'<div class="cal"><div class="cal-h">'+DW.map(x=>"<div>"+x+"</div>").join("")+"</div>";
  let count=new Set();
  for(let w=0;w<weeks;w++){
    const ws=new Date(startGrid);ws.setDate(ws.getDate()+w*7);
    const wsIso=iso(ws),weIso=iso(new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()+6));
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
      html+='<div class="cal-d'+(o?" o":"")+(t?" t":"")+'" style="grid-column:'+(i+1)+'"><span>'+d.getDate()+"</span></div>";
    }
    L.forEach(x=>{
      const r=x.r;if(!(dd(r.end)>=first&&dd(r.start)<=new Date(y,m+1,0)))return;
      count.add(r.id);
      const n=days(r.start,r.end);
      html+='<button class="cal-b'+(r.done?" dn":"")+(x.cl?" cl":"")+(x.cr?" cr":"")+'" data-r="'+r.id+'" style="grid-row:'+(x.lane+2)+";grid-column:"+(x.a+1)+" / "+(x.b+2)+";background:"+col(r.pid)+'">'
        +(x.cl?"◂ ":"")+esc(pname(r.pid))+" "+n+"d "+esc(r.cust)+"</button>";
    });
    html+="</div>";
  }
  html+="</div>";
  const used=[...new Set(S.rentals.filter(r=>count.has(r.id)).map(r=>r.pid))];
  html+='<div class="cal-l">'+used.map(p=>'<span><i style="background:'+col(p)+'"></i>'+esc(pname(p))+"</span>").join("")+"</div>";
  v.innerHTML=html;
  $("cm_n").textContent=count.size+" รายการเช่า";
  $("cm_p").onclick=()=>{cm=new Date(y,m-1,1);render()};
  $("cm_x").onclick=()=>{cm=new Date(y,m+1,1);render()};
  $("cm_t").onclick=()=>{const n=new Date();cm=new Date(n.getFullYear(),n.getMonth(),1);render()};
  v.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>detail(S.rentals.find(r=>r.id==b.dataset.r)));
}

function detail(r){
  if(!r)return;
  const old=$("cm_ov");if(old)old.remove();
  const ov=document.createElement("div");
  ov.id="cm_ov";
  ov.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:12px;overflow:auto";
  const ln=(a,b)=>'<div style="display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--ln)"><span class="mut" style="white-space:nowrap">'+a+'</span><span style="text-align:right;word-break:break-word">'+b+"</span></div>";
  ov.innerHTML='<div class="card" style="width:100%;max-width:560px;margin:0">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:18px">'+esc(pname(r.pid))+'</b><button class="btn g s" id="cm_c">ปิด ✕</button></div>'
    +ln("ผู้เช่า",esc(r.cust))
    +ln("วันรับ – วันคืน",fd(r.start)+" – "+fd(r.end)+" ("+days(r.start,r.end)+" วัน)")
    +ln("ยอดค่าเช่า",money(r.amt))
    +ln("การรับ-ส่ง",SH[r.ship||0]+(r.shipNote?"<br>"+esc(r.shipNote):""))
    +ln("สถานะ",r.done?"คืนแล้ว ✓":"ยังไม่คืน")
    +'<button class="btn" id="cm_g" style="width:100%;margin-top:14px">ไปดูในหน้าเช็คคิว / แก้ไข</button></div>';
  document.body.appendChild(ov);
  const close=()=>ov.remove();
  ov.onclick=e=>{if(e.target===ov)close()};
  $("cm_c").onclick=close;
  $("cm_g").onclick=()=>{close();qd=r.start;tab="q";render()};
}

const oldRender=render;
render=function(){if(tab=="c"){nav();vC($("v"))}else oldRender()};
render();
})();
