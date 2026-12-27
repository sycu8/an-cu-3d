import {useState,type ReactNode} from "react";
import {fmt,type Money,type Unit,type View} from "./inventory";
import {shortlist,validated,tips,type Goal,type Pick} from "./recommend";
type Props={tower:string;floor:number;needs:ReactNode;rooms:number;office:boolean;money:Record<string,Money>;
  open:(tower:string,floor:number,u:Unit,v:View)=>void;saved:string[];save:(keys:string[])=>void};
export function Advisor({tower,floor,needs,rooms,office,money,open,saved,save}:Props){
  const [goal,setGoal]=useState<Goal>("home");
  const [people,count]=useState(2);
  const [all,scope]=useState(true);
  const [budget,limit]=useState("");
  const [rate,price]=useState("");
  const [busy,wait]=useState(false);
  const [answer,set]=useState<{key:string;choice:Pick|null}>();
  if(!needs)return null;
  const filter={tower:all?"":tower,floor,goal,people,rooms,budget:+budget,rate:+rate};
  const rows=shortlist(filter,money);
  const key=JSON.stringify([filter,office,rows.map(r=>[r.key,r.cost,r.netYield])]);
  const current=answer?.key===key?answer:undefined;
  const choice=current?.choice;
  const selected=choice?rows[choice.pick]:undefined;
  async function ask(){
    wait(true);
    const options=rows.map(r=>[r.unit.beds,Math.round(r.unit.net),
      r.cost?1+rows.filter(o=>o.cost&&o.cost<r.cost).length:0,
      r.netYield!=null?1+rows.filter(o=>o.netYield!=null&&o.netYield>r.netYield!).length:0]);
    try{
      const res=await fetch("/api/grand-park/advisor",{method:"POST",headers:{"Content-Type":"application/json"},
        credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(14000),
        body:JSON.stringify({goal,people:Math.min(people,5),office,options})});
      const data=await res.json() as {choice:unknown};
      set({key,choice:validated(data.choice,rows.length)});
    }catch{set({key,choice:null})}finally{wait(false)}
  }
  return <section>
    <h2>Chọn căn theo nhu cầu</h2>
    <p>Đang xét tầng {floor} của {all?"các tòa The Rainbow có bản vẽ tầng này":tower}. Đổi tầng ở đầu trang để xem thêm.</p>
    <div className="gp-grid"><div>
      <div className="gp-stack">
        <label>Mục tiêu <select value={goal} onChange={e=>setGoal(e.target.value as Goal)}>
          <option value="home">Ở thực</option><option value="rent">Cho thuê</option><option value="balance">Ở và cho thuê</option>
        </select></label>
        <label>Số người ở <select value={people} onChange={e=>count(+e.target.value)}>{Array.from({length:12},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
      </div>
      {needs}
      <label><input type="checkbox" checked={all} onChange={e=>scope(e.target.checked)}/> Tìm trên cả 17 tòa The Rainbow</label>
      <h3>Ngân sách dự kiến</h3>
      <div className="gp-fields">
        <label>Ngân sách (triệu đồng)<input inputMode="decimal" type="number" min="0" value={budget} onChange={e=>limit(e.target.value)}/></label>
        <label>Đơn giá giả định (triệu/m²)<input type="number" min="0" inputMode="decimal" value={rate} onChange={e=>price(e.target.value)}/></label>
      </div>
      <small>Để trống hoặc nhập 0 để bỏ giới hạn. Ưu tiên giá mua và chi phí ban đầu đã nhập ở mục Phân tích. Căn còn lại dùng đơn giá bạn nhập nhân diện tích thông thủy. Nếu có giới hạn, căn chưa có giá sẽ bị loại.</small>
      {goal!=="home"&&<p>Lợi suất chỉ tính khi đã nhập tiền thuê và giá mua từng căn. Căn chưa có dữ liệu thuê được so theo chi phí hoặc diện tích.</p>}
    </div><div className="gp-notice">
      <strong>{rows.length?"Danh sách sơ bộ · "+rows.length+" căn":"Chưa tìm được căn"}</strong>
      <p>{+rate<0||+budget<0?"Vui lòng nhập số không âm.":!rows.length?(+budget&&!+rate?"Nhập đơn giá giả định hoặc giá từng căn ở mục Phân tích.":"Kiểm tra giới hạn ngân sách và số phòng riêng."):goal==="home"?"Ưu tiên diện tích sử dụng mỗi người.":goal==="rent"?"Ưu tiên lợi suất trước vay đã tính, sau đó đến chi phí mua thấp hơn.":"Xét lợi suất đã tính, số phòng cần dùng và diện tích."}</p>
      <button className="gp-main" disabled={!rows.length||busy} onClick={ask}>{busy?"Đang đối chiếu…":"Nhờ AI chọn trong danh sách"}</button>
      <small>Khi bạn bấm, AI nhận mục tiêu, nhóm số người, nhu cầu làm việc, số phòng, diện tích làm tròn và thứ tự chi phí, lợi suất. Số tiền và mã căn ở lại trên thiết bị.</small>
      <div aria-live="polite">{selected&&choice?<><h3>AI gợi ý xem {selected.tower} · {selected.unit.code}</h3>
        <p>{selected.unit.beds} phòng riêng cho nhu cầu {rooms} phòng · {fmt(selected.space)} m²/người. {tips[choice.check]}</p>
        <button onClick={()=>open(selected.tower,floor,selected.unit,"2d")}>Xem căn được gợi ý</button></>:current?<p>AI chưa trả được lựa chọn hợp lệ. Bạn vẫn có thể xem và so sánh danh sách đã lọc.</p>:null}</div>
    </div></div>
    <div className="gp-compare">{rows.map(r=><article key={r.key}>
      <strong>{r.tower} · Tầng {floor} · {r.unit.code}</strong>
      <p>{r.unit.kind} · {fmt(r.unit.net)} m² · {fmt(r.space)} m²/người</p>
      <p>{r.cost?fmt(r.cost)+" triệu đồng "+(r.custom?"theo giá riêng":"theo đơn giá giả định"):"Chưa có giá"}</p>
      {r.netYield!=null&&<p>Lợi suất trước vay {fmt(r.netYield)}% · Dòng tiền {fmt(r.annual!)} triệu/năm</p>}
      <div className="gp-row"><button onClick={()=>open(r.tower,floor,r.unit,"analysis")}>Phân tích căn</button>
      <button disabled={saved.length>=3&&!saved.includes(r.key)} onClick={()=>save(saved.includes(r.key)?saved.filter(k=>k!==r.key):[...saved,r.key])}>{saved.includes(r.key)?"Bỏ khỏi so sánh":"So sánh căn"}</button></div>
    </article>)}</div>
    <small>Hiển thị tối đa sáu lựa chọn, ưu tiên các loại căn khác nhau trong từng tòa. Đơn giá giả định chỉ dùng để lọc và chưa bao gồm phí. Kiểm tra lại giá, tình trạng bán và hồ sơ trước khi quyết định.</small>
  </section>;
}
