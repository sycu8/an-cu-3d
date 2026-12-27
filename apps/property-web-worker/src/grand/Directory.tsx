import {useState} from "react";
import {buildings} from "./atlas";
import {districts} from "./District";
import {inventory,levels,reference} from "./catalog";

export function Directory({zone,initial,floor,choose,preview}:{preview:(code:string)=>void;zone:number;initial:string;floor:number;choose:(tower:string,n:number)=>void}){
  const entries=buildings.filter(b=>b[1]===zone);
  const [chosen,pick]=useState(initial);
  const current=entries.find(b=>b[0]===chosen)??entries[0];
  const [failed,fail]=useState("");
  if(!current)return <p role="status">Phân khu này chưa có hồ sơ chi tiết trong danh mục.</p>;
  const [code,,height,lifts,total,url,plan]=current;
  const n=code===initial?floor:3;
  const range=levels(code);
  const count=range.reduce((sum,k)=>sum+inventory(code,k).length,0);
  return <section>
    <h3>{districts[zone][0]} · {entries.length} tòa</h3>
    <div className="gp-codes">{entries.map(([name])=><button key={name} aria-pressed={name===code} onClick={()=>{pick(name);if(levels(name).length)preview(name)}}>{name}</button>)}</div>
    <div className="gp-notice"><strong>{code} · {count?"Tầng có bản vẽ · "+range[0]+"–"+range.at(-1)+(code.startsWith("BE")?" (trừ tầng 14)":""):height+" tầng"}</strong>
      <p>{count?count.toLocaleString("vi-VN")+" vị trí căn trên bản vẽ":total.toLocaleString("vi-VN")+" căn theo hồ sơ"}{lifts>0?" · "+lifts+" thang máy":""}</p>
      {count>0?<><button className="gp-main" onClick={()=>choose(code,n)}>Chọn tòa {code} · Tầng {n}</button>
        <small><a href={reference(code,n)} target="_blank" rel="noreferrer">Xem bản vẽ tầng {n}</a> · Chỉ hiện tầng có tài liệu. Đối chiếu lại mã và diện tích với hồ sơ căn trước khi sử dụng.</small>
        {code==="S5.01"&&<small>Tòa có 35 tầng theo hồ sơ. Bản PDF đang dùng chỉ ghi tới tầng 33.</small>}</>:<>
        <p role="status">Tòa này chưa có bảng diện tích từng mã căn đã đối chiếu. Xem tài liệu gốc để tra cứu.</p>
        {plan.includes("storage.googleapis.com")&&failed!==plan&&<a href={plan} target="_blank" rel="noreferrer"><img loading="lazy" referrerPolicy="no-referrer" className="gp-ref" src={plan} onError={()=>fail(plan)} alt={"Mặt bằng tham khảo "+code}/></a>}
        {plan&&<a href={plan} rel="noreferrer" target="_blank">Mở tài liệu mặt bằng {code}</a>}
      </>}
      <small><a href={url} target="_blank" rel="noreferrer">Hồ sơ tòa trên Vinhomes Market</a></small>
    </div>
  </section>;
}

export function LevelMap({tower,floor,code,choose}:{tower:string;floor:number;code:string;choose:(code:string)=>void}){
  const rows=inventory(tower,floor);
  const w=Math.max(...rows.map(u=>u.x+u.width)),h=Math.max(...rows.map(u=>u.y+u.height));
  return <div className="gp-board">
    <h3>{tower} · Tầng {floor}</h3>
    <div className="gp-map-scroll"><svg viewBox={"0 0 "+w+" "+h} style={{width:"100%",minWidth:w*.76}} aria-label="Sơ đồ thứ tự mã căn">
      {rows.map(u=><g key={u.code} transform={"translate("+u.x+" "+u.y+")"} onClick={()=>choose(u.code)} style={{cursor:"pointer"}}>
        <rect width={u.width} height={u.height} rx="6" fill={code===u.code?"#105c50":["#e0daec","#ebcbb7","#c3deda","#f3e1a8"][u.beds]}/>
        <text x="38" y="24" textAnchor="middle" fontWeight="700" fontSize="15" fill={code===u.code?"white":"#143e35"}>{u.code}</text>
        <text x="38" y="43" textAnchor="middle" fontSize="13" fill={code===u.code?"white":"#143e35"}>{u.kind}</text>
      </g>)}
    </svg></div>
    <small>Bảng tra mã căn, không theo vị trí thực tế. Xem vị trí, hướng cửa và thang trên <a href={reference(tower,floor)} target="_blank" rel="noreferrer">bản vẽ gốc</a>.</small>
  </div>
}
