import {Trends} from "./Trend";
import {useState} from "react";
import {buildings} from "./atlas";
import {districts} from "./District";
import {fmt,type Money,type Unit} from "./inventory";

const earlier:Record<string,[string,number,number]>={
  "0/Studio":["Studio",1700,6],"0/2PN":["2PN 1 WC",2650,7.5],"0/3PN":["3PN",3680,11],
  "1/Studio":["Studio",1950,6],"1/2PN":["2PN 2 WC",3200,8],"1/2PN+":["2PN+",3600,10],
  "3/Studio":["Studio",2150,7.5],"3/2PN":["2PN",5500,14],
  "5/2PN":["2PN 2 WC",3900,10],"5/2PN+":["2PN+",4230,13]
};
type Snapshot={day:string;price:number;rent:number;source:string};
function read(id:string):Snapshot[]{
  try{
    const saved=JSON.parse(localStorage.getItem(id)??"[]");
    if(Array.isArray(saved))return saved.filter(v=>v&&typeof v.source==="string"&&typeof v.day==="string"&&Number.isFinite(v.price)&&v.price>0&&Number.isFinite(v.rent)&&v.rent>=0);
  }catch{/* Private browsing can block storage. */}
  return [];
}
export function Market({address,unit,value,change}:{address:string;unit:Unit;value:Money;change:(v:Money)=>void}){
  const zone=buildings.find(b=>b[0]===address.split("/")[0])![1];

  const old=earlier[zone+"/"+unit.kind];
  const id="ancu.quotes.v1."+address;
  const [log,setLog]=useState(()=>read(id));
  const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  const [day,date]=useState(today);
  const [source,describe]=useState("");
  const [error,warn]=useState(false);
  const valid=!!day&&day<=today&&+value.price>0&&+value.price<=1e9&&!!value.rent.trim()&&+value.rent>=0&&+value.rent<=1e9&&!!source.trim()&&!log.some(s=>s.day===day);
  function write(rows:Snapshot[]){
    try{localStorage.setItem(id,JSON.stringify(rows));setLog(rows);warn(false)}
    catch{warn(true)}
  }
  return <section className="ac-market">
    <h3>Giá rao · {districts[zone][0]}</h3>
    <small>{unit.beds?unit.beds+" phòng ngủ, gồm cả loại +":"Studio"} · Số liệu nhóm căn, chưa có giá giao dịch của {unit.code}.</small>
    <Trends zone={zone} beds={unit.beds} locked={!!value.price||!!value.rent} apply={(price,rent)=>change({...value,price:String(price),rent:String(rent)})}/>
    {old&&<details><summary>Mốc tham khảo tháng 6–9/2026</summary><p>{old[0]} · Bán {fmt(old[1])} triệu · Thuê {fmt(old[2])} triệu/tháng.</p><small><a href="https://grandpark.dhlandgroup.vn/co-nen-mua-can-ho-vinhomes-grand-park-de-cho-thue/">DH Land</a> dùng nhóm tin khác. Không suy ra mức tăng giảm của căn từ hai nguồn.</small></details>}
    <details><summary>Lịch sử giá căn này ({log.length})</summary>
      <p>Nhập giá mua và thuê bên dưới, chọn ngày rồi lưu. Dữ liệu chỉ lưu trên trình duyệt này theo từng căn. Mỗi ngày lưu một mốc.</p>
      <div className="gp-fields"><label>Ngày ghi nhận<input type="date" value={day} max={today} onChange={e=>date(e.target.value)}/></label>
      <label>Nguồn báo giá<input maxLength={110} value={source} onChange={e=>describe(e.target.value)} placeholder="Ví dụ, tin rao A"/></label></div>
      <button disabled={!valid} onClick={()=>write([...log,{day,price:+value.price,rent:+value.rent,source:source.trim()}].sort((a,b)=>b.day.localeCompare(a.day)))}>Lưu mốc giá</button>
      {error&&<p role="alert">Trình duyệt không cho phép lưu thay đổi.</p>}
      {log.map((item,i)=>{
        const prev=log[i+1];
        const delta=(key:"price"|"rent")=>prev?.[key]?" ("+fmt((item[key]/prev[key]-1)*100)+"%)":"";
        return <div key={item.day}><strong>{item.day} · {item.source}</strong>
          <small>Bán {fmt(item.price)} triệu{delta("price")} · Thuê {fmt(item.rent)} triệu/tháng{delta("rent")}{prev?" so với mốc trước":""}</small>
          <button onClick={()=>write(log.filter(r=>r.day!==item.day))}>Xóa mốc {item.day}</button></div>
      })}
    </details>
  </section>
}
