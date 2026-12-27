import {EstateMap} from "../grand/Geo";
import { Link, useSearchParams } from "react-router";
import { useState } from "react";
import "./Estates.css";

const source="https://market.vinhomes.vn/";
type Estate={id:string;name:string;city:string;area:string;house?:string;villa:string;check:string;url:string};
const estates:Estate[]=[
  {id:"manhattan",name:"Grand Park",city:"TP.HCM",area:"The Manhattan & The Manhattan Glory",house:"Nhà phố 5 tầng và 1 tum. Shophouse 84–180 m².",villa:"Song lập 200–450 m², đơn lập 250–639 m². Biệt thự 3 tầng và 1 tum.",check:"Đi bộ từ nhà tới điểm đỗ xe. Nếu mở cửa hàng, kiểm tra chỗ giao hàng và lối vào riêng cho gia đình.",url:"blog/the-manhattan-vinhomes-grand-park-bang-gia-uu-dai-moi-nhat"},
  {id:"green-paradise",name:"Green Paradise",city:"TP.HCM",area:"Cần Giờ · Vịnh Tiên và Vịnh Ngọc",house:"Nhà phố tại Vịnh Tiên và Vịnh Ngọc.",villa:"Biệt thự đơn lập, song lập. Tra diện tích theo hồ sơ lô.",check:"Xem cao độ nền, đường thoát nước khi triều cao và chi phí bảo trì mặt ngoài trong môi trường ven biển.",url:"du-an/vinhomes-green-paradise-can-gio"},
  {id:"central-park",name:"Central Park",city:"TP.HCM",area:"The Villas · Tân Cảng",villa:"Khu biệt thự gần công viên ven sông. Tra diện tích riêng trên hồ sơ từng căn.",check:"Đi thử đường từ cổng khu đến nhà và xem mức độ riêng tư của sân vườn khi công viên đông người.",url:"blog/biet-thu-tp-hcm"},
  {id:"golden-river",name:"Golden River",city:"TP.HCM",area:"Ba Son · Tôn Đức Thắng",villa:"Song lập 225–325 m², đơn lập từ 437,5 m². Cả hai loại có 4 tầng.",check:"Đo chiều rộng cổng, bán kính quay xe, khoảng lùi và kiểm tra tiếng ồn từ trục giao thông.",url:"en/blog/vinhomes-golden-river"},
  {id:"riverside",name:"Riverside",city:"Hà Nội",area:"Long Biên",house:"Liền kề giai đoạn 2, diện tích 88–146 m².",villa:"Biệt thự song lập 168–225 m², ba mặt thoáng.",check:"Đối chiếu ranh sân vườn và diện tích sử dụng riêng. Với lô ven kênh, xem tình trạng kè và thoát nước.",url:"en/blog/biet-thu-vinhomes-riverside"},
  {id:"ocean-park-2",name:"Ocean Park 2",city:"Hưng Yên",area:"The Empire",house:"Nhà liền kề 70–120 m², 4–5 tầng và 1 tum.",villa:"Đơn lập 300–450 m², song lập 250–300 m², tứ lập từ 120 m².",check:"Tính chi phí hoàn thiện từng tầng và thử hành trình đến nơi làm việc vào giờ cao điểm.",url:"en/blog/biet-thu-vinhomes-ocean-park-2-the-empire"},
  {id:"ocean-park-3",name:"Ocean Park 3",city:"Hưng Yên",area:"The Crown",house:"Nhà liền kề 50–191,5 m².",villa:"Đơn lập 180–603,8 m², song lập 120–414,4 m², tứ lập 118,3–205,5 m².",check:"Xem mặt tiền, lối đi bên hông và khoảng cách tới các khu hoạt động buổi tối.",url:"blog/biet-thu-vinhomes-ocean-park-3-thiet-ke-gia-ban"}
];
const clean=(value:string)=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replaceAll("đ","d").trim();
export function EstateResults({query}:{query:string}){
  const search=clean(query);
  if(!search)return null;
  const villas=/biệt thự|biet thu|villa/.test(search);
  const term=search.replace(/biet thu|villa|nha pho|lien ke|shophouse/g,"").trim();
  const choices=estates.filter(e=>
    clean("Vinhomes "+e.name+" "+e.area+" "+e.city).includes(term)&&
    (e.house||!(/nha pho|lien ke|shophouse/.test(search))));
  if(!choices.length)return null;
  return <section><h2>Nhà thấp tầng phù hợp</h2><div className="ac-links">
    {choices.map(e=><Link className="btn btn-secondary" key={e.id} to={"/projects?type="+(villas||!e.house?"villa":"house")+"&estate="+e.id}>{e.name} ↗</Link>)}
  </div></section>;
}
export function Categories(){
  const [p]=useSearchParams();
  return <nav aria-label="Loại nhà" className="ac-categories">{[["apartment","Căn hộ"],["house","Nhà phố"],["villa","Biệt thự"]].map(([t,label])=>
    <Link key={t} aria-current={(p.get("type")??"apartment")===t?"page":undefined} to={t==="apartment"?"/projects":"/projects?type="+t}>{label}</Link>)}</nav>;
}
export function Estates(){
  const [p,set]=useSearchParams();
  const house=p.get("type")==="house",kind=house?"house":"villa";
  const q=p.get("q")??"",city=p.get("city")??"";
  const matches=estates.filter(e=>e[kind]&&(!city||e.city===city)&&clean("Vinhomes "+e.name+" "+e.area+" "+e.city+" "+e[kind]).includes(clean(q)));
  const [picked,choose]=useState<string[]>([]);
  const selected=estates.filter(e=>picked.includes(e.id)&&e[kind]);
  const current=matches.find(e=>e.id===p.get("estate"));
  function patch(k:string,v:string){
    const n=new URLSearchParams(p);n.delete("estate");
    if(v)n.set(k,v);else n.delete(k);
    set(n,{replace:k!=="estate"});
  }
  return <div className="container ac-estates">
    <header className="page-header"><p className="ac-kicker">Bộ sưu tập Vinhomes</p><h1>{house?"Nhà phố & liền kề":"Biệt thự & villa"}</h1>
      <Categories/>
    </header>
    <div className="ac-filter"><input aria-label="Tìm dự án thấp tầng" type="search" placeholder="Tên dự án, phân khu…" value={q} onChange={e=>patch("q",e.target.value)}/>
      <select aria-label="Khu vực thấp tầng" value={city} onChange={e=>patch("city",e.target.value)}><option value="">Tất cả khu vực</option>{["TP.HCM","Hà Nội","Hưng Yên"].map(c=><option key={c}>{c}</option>)}</select></div>
    {current?<button onClick={()=>patch("estate","")}>← Quay lại {matches.length} dự án</button>:<p role="status">{matches.length} dự án · Diện tích tham khảo theo loại nhà. Đối chiếu diện tích đất và tổng sàn trong hồ sơ từng lô.</p>}
    {!matches.length&&<button onClick={()=>set({type:kind})}>Đặt lại bộ lọc</button>}
    {selected.length>0&&<section className="ac-compare"><h2>So sánh {selected.length}/3</h2>
      <div className="ac-list">{selected.map(e=><div key={e.id}><strong>{e.name} · {e.city}</strong><p>{e[kind]}</p><button onClick={()=>choose(picked.filter(id=>id!==e.id))}>Bỏ {e.name}</button></div>)}</div></section>}
    <div className={current?"ac-detail":"ac-list"}>{(current?[current]:matches).map((e)=>{
      const has=picked.includes(e.id);
      return <article key={e.id}>
        <div className="ac-kicker">{e.city} · Vinhomes</div>
        <h2>{e.name}</h2><b>{e.area}</b><p>{e[kind]}</p>
        {current&&<>
<EstateMap id={e.id} name={e.name}/>
          <h3>Khi xem nhà</h3><p>{e.check}</p>
          <p>Kiểm tra giấy tờ lô đất, diện tích được xây, quy định sửa mặt ngoài và phần bàn giao. Trang này chưa có bản vẽ từng lô hoặc giá bán đã xác nhận.</p>
          <div className="ac-links"><Link to="/tools/loan">Tính khoản vay →</Link>{e.id==="manhattan"&&<Link to="/projects/vinhomes-grand-park/3d">Xem toàn khu →</Link>}
          {e.house&&<Link to={"/projects?type="+(house?"villa":"house")+"&estate="+e.id}>{house?"Xem biệt thự":"Xem nhà phố"} →</Link>}</div>
        </>}
        <a href={source+e.url} target="_blank" rel="noreferrer">Hồ sơ Vinhomes ↗</a>
        <div className="ac-links">{!current&&<button onClick={()=>{patch("estate",e.id);window.scrollTo(0,0)}}>Xem chi tiết →</button>}
        <button disabled={!has&&selected.length>=3} aria-pressed={has} onClick={()=>choose(has?picked.filter(i=>i!==e.id):[...picked,e.id])}>{has?"Đã chọn":"+ So sánh"}</button></div>
      </article>
    })}</div>
  </div>
}
