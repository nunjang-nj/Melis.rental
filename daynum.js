(function(){
/* หน้าเช็คคิว: บอกว่าวันที่เลือกเป็นวันที่เท่าไรของการเช่า เช่น วันที่ 2/3 */
const oldQ=vQ;
vQ=function(v){
  oldQ(v);
  const cards=v.querySelectorAll(".card");
  const rows=cards.length>1?cards[cards.length-1].querySelectorAll(".row"):[];
  S.products.forEach((p,i)=>{
    const row=rows[i];if(!row)return;
    const r=busy(p.id,qd);if(!r)return;
    const m=row.querySelector(".mut");if(!m)return;
    const n=days(r.start,r.end),k=days(r.start,qd);
    m.innerHTML=esc(r.cust)+' · <b style="color:var(--pk)">วันที่ '+k+'/'+n+'</b> · ถึง '+fd(r.end);
  });
};
render();
})();
