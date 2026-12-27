import {useEffect,useState} from "react";
import {combine,feeds,localDay,months,seed,zoneNames,type Point,type Metric} from "./prices";
import {fmt} from "./inventory";
import "./trend.css";

const dateText=(day:string)=>day.split("-").reverse().join("/");
const caption=(m:Metric)=>m==="sale"?"Bán":"Thuê";
type Result={rows:Point[];checked?:string;received?:Metric[];offline?:boolean};
let cache:{until:number;request:Promise<Result>}|undefined;
function load():Promise<Result>{
  if(cache&&cache.until>Date.now())return cache.request;
  const request=fetch("/api/grand-park/prices",{cache:"no-cache",signal:AbortSignal.timeout(8000)})
    .then(async res=>{
      if(!res.ok)throw Error();
      const data:Result=await res.json();
      return {...data,rows:combine([...seed,...data.rows],localDay())};
    }).catch(()=>({rows:combine(seed,localDay()),offline:true}));
  cache={until:Date.now()+60000,request};
  return request;
}
export function Trends({zone,beds,apply,locked}:{zone:number;beds:number;apply?:(sale:number,rent:number)=>void;locked?:boolean}){
  const today=localDay();
  const [state,set]=useState<Result>(()=>({rows:combine(seed,today)}));
  const [metric,change]=useState<Metric>("sale");
  const [focus,pick]=useState("");
  useEffect(()=>{let on=true;void load().then(v=>{if(on)set(v)});return ()=>{on=false}},[]);
  const dates=months(today);
  const series=state.rows.filter(p=>p.zone===zone&&p.beds===beds);
  const latest=(m:Metric)=>series.filter(p=>p.metric===m).at(-1);
  const sale=latest("sale"),rent=latest("rent");
  const points=dates.map(date=>series.find(p=>p.metric===metric&&p.day.startsWith(date)));
  const max=Math.max(1,...points.map(p=>p?.amount??0));
  const selected=focus||latest(metric)?.day.slice(0,7)||dates[11];
  const index=dates.indexOf(selected);
  const point=points[index],prev=points[index-1];
  const diff=point&&prev?(point.amount/prev.amount-1)*100:null;
  const unit=metric==="sale"?"triệu đồng/căn":"triệu đồng/tháng";
  return <div className="ac-trend">
    <div className="at-pair">{(["sale","rent"] as const).map(m=>{
      const last=latest(m);
      return <button key={m} aria-pressed={m===metric} onClick={()=>{change(m);pick("")}}>
        {m==="sale"?"Giá bán":"Thuê mỗi tháng"}
        <strong>{last?fmt(last.amount)+" triệu":"Thiếu mẫu"}</strong>
        <small>{last?last.count+" tin · "+dateText(last.day):"Chưa có mức giữa"}</small>
      </button>
    })}</div>
    <b>Giá rao 12 tháng</b> · {unit}
    <div className="at-bars" role="group" aria-label={"Giá rao theo tháng · "+caption(metric)}>
      {dates.map((date,i)=>{
        const p=points[i],month=date.slice(5);
        return <button key={date} aria-pressed={selected===date} onClick={()=>pick(date)}
          aria-label={caption(metric)+" "+dateText(date)+(p?" · "+fmt(p.amount)+" "+unit:" · Chưa có dữ liệu")}>
          <span style={{height:p?(p.amount/max*74)+"%":2,background:p?metric==="sale"?"#147567":"#b76939":"#b8c8c1"}}/>{month}
        </button>
      })}
    </div>
    <div aria-live="polite" className="at-read">
      <b>{dateText(selected)} · {point?fmt(point.amount)+" "+unit:"Chưa có dữ liệu"}</b>
      {point&&<small>{point.count} tin đến {dateText(point.day)} · {diff===null?"Thiếu mốc tháng liền trước":(diff>0?"+":"")+fmt(diff)+"% so với tháng trước"}</small>}
    </div>
    <small>{points.filter(Boolean).length}/12 tháng có dữ liệu. Vạch xám là tháng thiếu mẫu. Mỗi tháng lấy mốc cuối có dữ liệu, tin rao có thể trùng và khác nội thất.</small>
    <small>Bán theo <a href={feeds.sale} target="_blank" rel="noreferrer">Tuan Anh Realty</a> · Thuê theo <a href={feeds.rent} target="_blank" rel="noreferrer">Cư Dân Grand Park</a>. Giá rao theo nhóm căn, chưa xác nhận giao dịch.</small>
    <small>{state.offline?"Không tải được bản cập nhật. Đang dùng dữ liệu có sẵn.":state.checked?"Kiểm tra ngày "+dateText(state.checked)+". "+(["sale","rent"] as const).filter(m=>!state.received?.includes(m)).map(m=>caption(m)+" chưa lấy được bảng mới.").join(" "):"Mốc khởi tạo · Chờ lần kiểm tra tự động đầu tiên."}</small>
    {apply&&sale&&rent&&<button className="gp-main" disabled={locked} onClick={()=>apply(sale.amount,rent.amount)}>Thử với hai mức giá rao</button>}
  </div>;
}

export function AreaPrices({zone}:{zone:number}){
  const [area,select]=useState(Object.hasOwn(zoneNames,zone)?zone:0);
  const [beds,choose]=useState(2);
  return <section className="at-area"><h3>Thị trường căn hộ Grand Park</h3>
    <div className="gp-row"><label>Phân khu giá <select value={area} onChange={e=>select(+e.target.value)}>
      {Object.entries(zoneNames).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
      <label>Loại căn <select value={beds} onChange={e=>choose(+e.target.value)}>
        {["Studio","1 PN","2 PN","3 PN"].map((s,i)=><option key={i} value={i}>{s}</option>)}</select></label>
    </div>
    <Trends key={area+"/"+beds} zone={area} beds={beds}/>
  </section>
}
