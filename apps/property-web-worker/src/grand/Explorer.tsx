import {AreaPrices} from "./Trend";
import {Geo} from "./Geo";
import {estateCenters} from "./locations";
import {Skyline} from "./Skyline";
import {Market} from "./Market";
import {bearing} from "./geometry";
import { District, districts } from "./District";
import {Measure,blankVisit,type Visit} from "./RoomMeasure";
import {metric,checkSize} from "./measure";
import {useRef,useEffect, useMemo, useState} from "react";
import {Link, useSearchParams} from "react-router";
import {blank, fmt, scenario, slug, suitability, units, views, type Money, type Unit, type View} from "./inventory";
import {inventory,levels,chooseAddress,planFor,reference,resolve} from "./catalog";
import {buildings} from "./atlas";
import {Directory,LevelMap} from "./Directory";
import {Advisor} from "./Advisor";
import {UnitScene} from "./Diagram";
import "./explorer.css";

const path="/projects/"+slug;
const tabs=["Toàn khu","Mặt bằng tầng","Xem 2D","Xem 3D","Phân tích","So sánh","Tư vấn AI"];
const fields:Record<keyof Money,string>={
  price:"Giá mua",setup:"Chi phí ban đầu khác",rent:"Giá thuê mỗi tháng",empty:"Số tháng trống mỗi năm",costs:"Chi phí mỗi tháng",debt:"Trả nợ mỗi tháng"
};
function Site({floor,tower,choose,code}:{code:string;floor:number;tower:string;choose:(tower:string,n:number)=>void}){
  const [scene,setScene]=useState(true);
  function pin(t:string){
    setZone(buildings.find(b=>b[0]===t)![1]);
    setPreview(t);
    setTower(false);
    setScene(true);
  }
  const [angle,rotate]=useState(32);
  const [zone,setZone]=useState(buildings.find(b=>b[0]===tower)?.[1]??0);
  const [showTower,setTower]=useState(false);
  const [preview,setPreview]=useState(tower);
  const floors=levels(preview);
  const at=preview===tower?floor:3;
  const top=floors[floors.length-1];
  const grid=floors.flatMap(n=>inventory(preview,n));
  const width=Math.max(...grid.map(u=>u.x+u.width));
  const height=Math.max(...grid.map(u=>u.y+u.height));
  const scale=230/Math.max(width,height);
  return <div className="gp-grid"><div>
    <div className="gp-row">
      <button aria-pressed={!showTower&&scene} onClick={()=>{setTower(false);setScene(true)}}>Toàn cảnh 3D</button>
      <button aria-pressed={!showTower&&!scene} onClick={()=>{setTower(false);setScene(false)}}>Sơ đồ toàn khu</button>
      <button aria-pressed={showTower} onClick={()=>{setTower(true);setZone(buildings.find(b=>b[0]===preview)?.[1]??0)}}>Mô hình tòa {preview}</button>
    </div>
    {!showTower?scene?<Skyline tower={preview} code={preview===tower?code:undefined} floor={at} pick={pin} enter={()=>choose(preview,at)}/>:<District zone={zone} pick={i=>{if(zone!==i)setPreview(tower);setZone(i)}}/>:<>
    <div className="gp-board">
      <svg viewBox="0 0 520 435" aria-label={"Mô hình khối tòa "+preview+" theo tầng, tỷ lệ minh họa"}>
        <ellipse cx="258" cy="362" rx="199" ry="50" fill="#bfd0ba"/>
        {floors.map(n=><g key={n} transform={"translate(260 "+(367-(n-3)*245/(top-3))+") scale(1 .34) rotate("+angle+") scale("+scale+") translate("+(-width/2)+" "+(-height/2)+")"} onClick={()=>choose(preview,n)} style={{cursor:"pointer"}}>
          <title>{preview+" · Tầng "+n}</title>
          {inventory(preview,n).map(u=><rect key={u.code} x={u.x} y={u.y} width={u.width} height={u.height} fill={n===at&&preview===tower&&u.code===code?"#8a251c":n===at?"#e58542":n===top?"#fffdf1":"#86b5a7"} stroke="#29594d" strokeWidth={1/scale}/>)}
        </g>)}
        <text x="16" y="31" fill="#1b564b" fontWeight="bold">{preview} · {districts[zone][0]}</text>
        <text x="16" y="55" fill="#885129">Tầng {at}</text>
      </svg>
      <label>Góc xoay <input type="range" min="0" max="360" value={angle} onChange={e=>rotate(+e.target.value)}/></label>
    </div>
    <small>{preview===tower&&"Ô đỏ chỉ mã "+code+" trên tầng đang chọn. "}Hình khối minh họa các tầng căn hộ 3–{top} của {preview}. Vị trí các ô theo thứ tự mã, chưa xác minh cao độ và đường bao.</small></>}
    <Geo name="Grand Park" center={estateCenters.manhattan} tower={preview} onTower={pin}>
      <small>Chọn chấm trên bản đồ để xem tòa. Tâm tòa tham khảo, chưa định vị cửa từng căn.</small>
    </Geo>
  </div><div>
    <h2>Phân khu dự án</h2><p>271 ha · Nguyễn Xiển – Phước Thiện · TP.HCM</p><div className="gp-row">{districts.map(([a],i)=><button key={a} aria-pressed={i===zone} onClick={()=>{if(zone!==i)setPreview(tower);setZone(i);setTower(false);setScene(false)}}>{a}</button>)}</div>
    <p>{districts[zone][1]} <a href={"https://market.vinhomes.vn/"+districts[zone][2]}>Xem nguồn</a></p>
    {zone===2&&<Link className="btn" to="/projects?type=house&estate=manhattan">Xem nhà phố và biệt thự The Manhattan →</Link>}
    <Directory key={zone+"-"+preview} zone={zone} initial={preview} floor={at} preview={t=>{setPreview(t);setScene(true)}} choose={choose}/>
    <h3>Vị trí và tiện ích</h3><p>Xem đường vào dự án, công viên và các điểm xung quanh trước khi chọn căn.</p>
    <div className="gp-row"><Link to={"/map?project="+slug}>Mở bản đồ</Link><a href="https://market.vinhomes.vn/phan-khu/the-rainbow-vinhomes-grand-park">Tổng mặt bằng The Rainbow</a></div>
  </div><div style={{gridColumn:"1 / -1"}}><AreaPrices key={zone} zone={zone}/></div></div>
}
function Floor({selected,choose}:{selected:Unit;choose:(u:Unit)=>void}){
  return <div className="gp-board"><svg viewBox="-4 4 288 670" role="img" aria-label="Sơ đồ vị trí 19 căn trên tầng">
    <path d="M93 80V390H185V650" stroke="#d2d7cd" strokeWidth="14" fill="none"/>
    <rect x="103" y="292" width="72" height="79" rx="5" fill="#aabcb4"/>
    <rect x="103" y="391" width="72" height="34" rx="4" fill="#aabcb4"/>
    <text x="139" y="335" textAnchor="middle" fontSize="12">Thang</text>
    <text x="139" y="412" textAnchor="middle" fontSize="11">Thang</text>
    {units.map(u=><g key={u.code} transform={"translate("+u.x+" "+u.y+")"} style={{cursor:"pointer"}} onClick={()=>choose(u)}>
      <rect width={u.width} height={u.height} rx="4" stroke="#6f9185" fill={u===selected?"#115e51":["#e0daec","#ebcbb7","#c3deda","#f3e1a8"][u.beds]}/>
      <text x={u.width/2} y={u.height/2-1} fontSize="14" textAnchor="middle" fontWeight="bold" fill={u===selected?"white":"#143e35"}>{u.code}</text>
      <text x={u.width/2} y={u.height/2+13} fontSize="11" textAnchor="middle" fill={u===selected?"white":"#143e35"}>{u.kind}</text>
    </g>)}
  </svg><small>Sơ đồ giản lược · Chọn mã căn trên hình hoặc danh sách. <a href="https://storage.googleapis.com/digital-platform/hinh_anh_toa_s1_01_vinhomes_grand_park_thong_tin_cap_nhat_moi_nhat_so_2_00d5ed671c/hinh_anh_toa_s1_01_vinhomes_grand_park_thong_tin_cap_nhat_moi_nhat_so_2_00d5ed671c.jpg" target="_blank" rel="noreferrer">Đối chiếu sơ đồ gốc</a></small></div>
}
function Finance({address,unit,value,change}:{address:string;unit:Unit;value:Money;change:(v:Money)=>void}){
  const result=scenario(unit,value);
  return <div><Market key={address} address={address} unit={unit} value={value} change={change}/><h2>Dòng tiền cho thuê</h2>
    <p>Nhập giả định bằng triệu đồng. Chỉ tính trong trang này. Các khoản phí, thuế và bảo trì cần đưa vào chi phí.</p>
    <div className="gp-fields">{(Object.keys(fields) as (keyof Money)[]).map(k=><label key={k}>{fields[k]}<input type="number" min="0" max={k==="empty"?12:undefined} step="any" inputMode="decimal" value={value[k]} onChange={e=>change({...value,[k]:e.target.value})}/></label>)}</div>
    <div className="gp-notice" aria-live="polite">{result?<><b>{fmt(result.annual)} triệu đồng/năm sau trả nợ</b>
    <p>{fmt(result.perM2)} triệu/m² thông thủy · Thuê thực thu {fmt(result.gross)} triệu/năm · Thu nhập trước trả nợ {fmt(result.net)} triệu/năm.</p>
    <p>Lợi suất trước vay {fmt(result.yield)}%/năm trên tổng giá mua và chi phí ban đầu. {result.breakEven===null?"Không có doanh thu thuê.":result.breakEven>12?"Chưa đủ bù chi phí và trả nợ ngay cả khi thuê kín năm.":"Cần thuê "+fmt(result.breakEven)+" tháng/năm để bù chi phí và trả nợ."}</p>
    <small>Dòng tiền nếu trống thêm 1 tháng: {fmt(result.annual-Math.min(1,12-Number(value.empty))*Number(value.rent))} triệu đồng/năm.</small></>:<>Nhập giá mua lớn hơn 0 và tiền thuê. Các khoản phải không âm, số tháng trống từ 0 đến 12.</>}</div>
  </div>
}
export default function Explorer(){
  const [params,set]=useSearchParams();
  const active=chooseAddress(params);
  // Select controls persist during router transitions. Apply quick changes
  // to the pending selection, not to the last rendered tab.
  const pending=useRef(active);
  useEffect(()=>{pending.current=active},[params]);
  const [visits,record]=useState<Record<string,Visit>>({});
  const [focus,target]=useState<{key:string;room:string}>();
  const opened=useRef(new Set<string>());
  useEffect(()=>{
    if(!active)return;
    const once=(name:Parameters<typeof metric>[0])=>{
      if(!opened.current.has(name)){opened.current.add(name);metric(name)}
    };
    once("open");
    if(active.view==="2d"||active.view==="3d")once("plan");
    if(active.view==="analysis")once("analysis");
  },[active?.view]);
  const [need,setNeed]=useState(2);
  const [office,setOffice]=useState(false);
  const [money,setMoney]=useState<Record<string,Money>>({});
  const [saved,save]=useState<string[]>([]);
  const unit=active?.unit;
  const tower=active?.tower??"S1.01";
  const floor=active?.floor??3;
  const list=inventory(tower,floor);
  const local=useMemo(()=>unit?planFor(tower,floor,unit):null,[tower,floor,unit]);
  const [remote,load]=useState<{key:string;doc:ReturnType<typeof planFor>}>();
  const planKey=active?tower+"/"+floor+"/"+active.unit.code:"";
  const wantsPlan=active?.view==="2d"||active?.view==="3d";
  useEffect(()=>{
    if(!wantsPlan||!local||tower!=="S1.01")return;
    const controller=new AbortController();
    fetch("/api/projects/"+slug+"/"+planKey,{signal:controller.signal})
      .then(async response=>response.ok?await response.json() as {doc:ReturnType<typeof planFor>}:null)
      .then(result=>{
        if(!controller.signal.aborted&&result&&JSON.stringify(result.doc)===JSON.stringify(local))
          load({key:planKey,doc:result.doc});
      }).catch(()=>{/* The reviewed release includes the same offline diagram. */});
    return ()=>controller.abort();
  },[planKey,local,wantsPlan]);
  const doc=remote?.key===planKey?remote.doc:local;
  if(!active||!unit||!doc)return <div className="container page-header"><h1>Không tìm thấy căn theo lựa chọn này</h1><Link to={path+"/3d"}>Về sơ đồ Grand Park</Link></div>;
  const {view}=active;
  const key=planKey;
  function go(v:View,u=active!.unit,n=floor,t=tower){
    const next=inventory(t,n);
    const match=next.find(a=>a.code===u.code);
    if(!match)v="floor";
    u=match??next[0];
    pending.current={tower:t,unit:u,view:v,floor:n};
    set({tower:t,floor:String(n),unit:u.code,view:v});
  }
  const needs=<div><h3>Nhu cầu sử dụng</h3><div className="gp-row"><label>Phòng ngủ riêng <select value={need} onChange={e=>setNeed(+e.target.value)}>{[0,1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label><label><input type="checkbox" checked={office} onChange={e=>setOffice(e.target.checked)}/> Thêm phòng làm việc riêng</label></div></div>;
  const shortlist=<button disabled={!saved.includes(key)&&saved.length>=3} onClick={()=>save(saved.includes(key)?saved.filter(k=>k!==key):[...saved,key])}>{saved.includes(key)?"Bỏ khỏi so sánh":"Thêm vào so sánh"} · {saved.length}/3</button>;
  const direction=bearing(tower,unit.code);
  const facts=<div className="gp-notice"><strong>{unit.code} · {unit.kind} · Tầng {floor}</strong>
    <p>{fmt(unit.net)} m² thông thủy · {fmt(unit.gross)} m² tim tường</p>
    <small>Diện tích tham khảo từ bảng căn. Một số nhãn nhỏ có thể đọc sai. <a href={reference(tower,floor)} target="_blank" rel="noreferrer">Đối chiếu tài liệu tầng {floor}</a></small>
    <small>{unit.kind.endsWith("+")?"Phần đa năng không tính là một phòng ngủ độc lập.":unit.beds===0?"Studio dùng chung không gian ngủ và sinh hoạt.":"Số phòng theo loại căn trong tài liệu."}</small></div>;
  return <div className="container gp">
    <Link to={path}>← Vinhomes Grand Park</Link>
    <h1>{view==="site"?"Khám phá Grand Park":tower+" · Tầng "+floor+" · "+unit.code}</h1>
    <div className="gp-stack">
      <label>Tòa nhà <select aria-label="Tòa nhà" value={tower} onChange={e=>{
        const t=e.target.value;
        const n=levels(t).includes(floor)?floor:3;
        go("floor",unit,n,t)
      }}>{[0,1,3,5].map(z=><optgroup key={z} label={districts[z][0]}>{buildings.filter(b=>b[1]===z).map(([t])=><option key={t}>{t}</option>)}</optgroup>)}</select></label>
      <label>Tầng <select value={floor} onChange={e=>{const p=pending.current??active;go(p.view,p.unit,+e.target.value,p.tower)}}>{levels(tower).map(n=><option key={n}>{n}</option>)}</select></label>
      <label>Căn <select aria-label="Mã căn" value={unit.code} onChange={e=>{const p=pending.current??active;go(p.view==="site"?"floor":p.view,inventory(p.tower,p.floor).find(u=>u.code===e.target.value)!,p.floor,p.tower)}}>{list.map(u=><option value={u.code} key={u.code}>{u.code} · {u.kind}</option>)}</select></label>
    </div>
    <nav className="gp-row" aria-label="Khám phá căn hộ">{views.map((v,i)=><button key={v} onClick={()=>go(v)} aria-pressed={view===v}>{tabs[i]}{v==="compare"&&saved.length?" ("+saved.length+")":""}</button>)}</nav>
    {view==="site"&&<Site key={tower} code={unit.code} floor={floor} tower={tower} choose={(t,n)=>go("floor",unit,n,t)}/>}
    {view==="floor"&&<div className="gp-grid">{tower==="S1.01"?<Floor selected={unit} choose={u=>go("floor",u)}/>:<LevelMap tower={tower} floor={floor} code={unit.code} choose={c=>go("floor",list.find(u=>u.code===c)!)}/>}<div><h2>{list.length} căn trên tầng {floor}</h2>
      <div className="gp-codes">{list.map(u=><button key={u.code} onClick={()=>go("floor",u)} aria-pressed={u===unit}>{u.code}</button>)}</div>{facts}
      <div className="gp-row"><button className="gp-main" onClick={()=>go("2d")}>Mở mặt bằng {unit.code}</button>{shortlist}</div></div></div>}
    {(view==="2d"||view==="3d")&&<div className="gp-grid"><UnitScene key={key} initialRoom={focus?.key===key?focus.room:undefined} report doc={doc} three={view==="3d"}/><div>
      {facts}<h3>{direction?"Đối chiếu bản vẽ S6.03":"Bố trí minh họa"}</h3>
      {direction&&<div className="gp-notice"><strong>Lô gia chính · khoảng {direction}</strong><p>Ước lượng theo la bàn trên bản vẽ tầng. Mặt bằng giữ chiều của trang gốc. Cửa vào nằm phía hành lang.</p></div>}
      <p>{direction?"Đã căn theo tỷ lệ bao ngoài và vị trí cửa trên trang 1.":tower==="S1.01"?"Dựng lại từ sơ đồ tầng.":"Mẫu nội thất theo loại "+unit.kind+". Hướng và vị trí phòng có thể khác căn này."} {tower!=="S1.01"?"Tổng diện tích các vùng được điều chỉnh theo diện tích thông thủy.":""} Kích thước phòng, cửa và nội thất chưa được đo tại căn thực tế. Không dùng để đặt đóng đồ.</p>
      <div className="gp-row"><button className="gp-main" onClick={()=>go("analysis")}>Phân tích căn này</button>{shortlist}</div>
    </div></div>}
    {view==="analysis"&&<div className="gp-grid"><div>{facts}{needs}<h3>{suitability(unit,need,office)}</h3>
      <p>{unit.beds} phòng ngủ riêng cho nhu cầu {need+Number(office)} phòng. {unit.kind.endsWith("+")?"Có thể khảo sát phần đa năng làm góc học tập.":""}</p>
      <p>Thông thủy bằng {fmt(unit.net/unit.gross*100)}% diện tích tim tường. Chênh lệch {fmt(unit.gross-unit.net)} m² do cách đo, không phản ánh diện tích lãng phí.</p>
      <Measure rooms={doc.rooms} value={visits[key]??blankVisit} change={v=>record({...visits,[key]:v})} show={room=>{target({key,room});go("2d")}}/>
      <h3>Khi đi xem căn</h3>
      <button onClick={()=>go("floor")}>Xem mặt bằng tầng</button>
      <p>{[1,11].includes(units.indexOf(unit)+1)?"Căn ở gần sảnh thang trên sơ đồ. Kiểm tra độ riêng tư khi mở cửa và tiếng người qua lại.":"Đi thử từ sảnh thang tới cửa căn, kiểm tra đường vận chuyển đồ cồng kềnh."} {unit.beds===0?"Kiểm tra chỗ ngăn bếp và giường.":"Đo khoảng mở cửa tủ, lối đi cạnh giường và chỗ đặt bàn."}</p>
      <p>Đối chiếu hướng ban công, nắng chiều và vật cản tại tầng {floor}. Chưa có số đo để kết luận tầm nhìn, tiếng ồn hoặc độ vừa của nội thất.</p>{shortlist}
      <h3>Quy hoạch và kết nối</h3>
      <p><a href="https://binhchon50sukien.hochiminhcity.gov.vn/su-kien/287/">Metro số 1 Bến Thành – Suối Tiên</a> đã vận hành từ 22/12/2024. Cần tính cả chặng từ tòa tới ga, thời gian chờ và chuyến cuối khi đánh giá nhu cầu thuê.</p>
      <p><a href="https://market.vinhomes.vn/blog/cap-nhat-ha-tang-tai-vinhomes-grand-park-moi-nhat-co-hoi-don-song-tang-gia-bds-phia-dong">Vành đai 3 và hạ tầng khu Đông</a> · Kiểm tra lối ra nút giao, tiến độ và ảnh hưởng thi công. Chưa có hồ sơ quy hoạch từng thửa, dữ liệu ngập hoặc giá thuê giao dịch để dự báo tăng giá.</p></div>
      <Finance address={key} unit={unit} value={money[key]??blank} change={m=>setMoney({...money,[key]:m})}/></div>}
    {view==="compare"&&<><h2>So sánh tối đa ba căn</h2>{needs}<div className="gp-row">{shortlist}<button onClick={()=>go("floor")}>Chọn trên mặt tầng</button></div>
      {saved.length<2&&<p>Chọn ít nhất hai căn để đối chiếu. Thay đổi tầng hoặc mã căn ở đầu trang rồi thêm vào so sánh.</p>}
      <div className="gp-compare">{saved.map(k=>{
        const {tower:t,floor:level,unit:u}=resolve(k);const r=scenario(u,money[k]??blank);
        const visit=visits[k],fit=visit&&checkSize(visit.size);
        return <article key={k}><h3>{t} · Tầng {level} · {u.code}</h3><p>{u.kind} · {fmt(u.net)} m² thông thủy</p><b>{suitability(u,need,office)}</b>
        <p>{r?fmt(r.perM2)+" triệu/m² · "+fmt(r.annual)+" triệu/năm sau trả nợ · Lợi suất trước vay "+fmt(r.yield)+"%":"Chưa nhập đủ giả định tài chính."}</p>
        {fit&&<p>{visit.item} · {fit.ok?"Đủ chỗ":"Thiếu chỗ"} theo số đo đã nhập.</p>}
        <small><a href={reference(t,level)}>Loại căn và diện tích</a> · Nhu cầu, giá và số đo do bạn nhập.</small>
        <div className="gp-row"><button onClick={()=>go("analysis",u,level,t)}>Xem phân tích</button><button onClick={()=>save(saved.filter(i=>i!==k))}>Bỏ căn</button></div></article>})}</div></>}
    <Advisor tower={tower} floor={floor} needs={view==="advisor"?needs:null} rooms={need+Number(office)} office={office} money={money} open={(t,n,u,v)=>go(v,u,n,t)} saved={saved} save={save}/>
    {view!=="site"&&<footer><small><a href={reference(tower,floor)} target="_blank" rel="noreferrer">Bản vẽ gốc · {tower} · tầng {floor}</a> · Mã theo hồ sơ tham khảo, không thể hiện tình trạng mua bán. Sơ đồ nội thất chỉ để minh họa.</small></footer>}
  </div>
}
