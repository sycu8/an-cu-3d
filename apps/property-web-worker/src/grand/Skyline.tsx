import {Ground,Credit} from "./Basemap";
import {useState} from "react";
import {buildings} from "./atlas";
import {towers} from "./locations";

// Orthographic projection about a local tangent plane, in metres.
// Only centres have geographic meaning. The square slabs are symbols.
export function Skyline({tower,floor,code,pick,enter}:{tower:string;floor:number;code?:string;pick:(t:string)=>void;enter:()=>void}){
  const [angle,rotate]=useState(-28);
  const [ground,reveal]=useState(false);
  const [missing,warn]=useState(false);
  const [near,zoom]=useState(false);
  const pin=towers[tower];
  const close=near&&pin;
  const cx=close?pin[0]:106.8346,cy=close?pin[1]:10.8412;
  const a=angle*Math.PI/180,s=Math.sin(a),c=Math.cos(a),k=close ? .92:.335;
  function project(lng:number,lat:number){
    const x=(lng-cx)*109350,y=(cy-lat)*110600;
    return {x:300+k*(x*c-y*s),y:237+k*(x*s+y*c)*.62};
  }
  const list=buildings.filter(([t])=>towers[t]).map(([t,,n])=>{
    const [x,y]=towers[t];
    return {...project(x,y),t,n};
  }).sort((u,v)=>u.y-v.y);
  const selected=list.find(b=>b.t===tower);
  const r=close?16:8;
  const step=close?3.25:1.49;
  return <div className="gp-board">
    <div className="gp-row"><button aria-pressed={ground} onClick={()=>{reveal(!ground);warn(false)}}>{ground?"Ẩn nền đường":"Hiện nền đường và tiện ích"}</button></div>
    <svg viewBox="0 0 600 458" aria-label="Mô hình 3D các tòa có tọa độ · Grand Park">
      <defs>
        <pattern id="ac-grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M0 36V0H36" fill="none" stroke="#85ad99" strokeWidth=".8"/></pattern>
        <linearGradient id="ac-sky" x2="0" y2="1"><stop stopColor="#e2eee5"/><stop offset="1" stopColor="#bcd6cc"/></linearGradient>
      </defs>
      <rect width="600" height="458" rx="14" fill="url(#ac-sky)"/>
      <g transform={"translate(300 237) scale(1 .62) rotate("+angle+")"}><rect x="-610" y="-610" width="1220" height="1220" fill="url(#ac-grid)"/></g>
      {ground&&<g opacity=".82"><Ground lng={cx} lat={cy} angle={angle} pitch={.62} scale={k} zoom={close?17:16} failed={()=>warn(true)}/></g>}
      {list.map(({x,y,t,n})=>{
        const active=t===tower,h=step*n;
        return <g key={t} transform={"translate("+x+" "+y+")"} onClick={()=>pick(t)} style={{cursor:"pointer"}}>
          <title>{t+" · "+n+" tầng"}</title>
          <path d={'M-'+r+' 0 l'+(-h*.53)+' '+(h*.29)+' '+r*2+' 0 L'+r+' 0Z'} fill="#214939" opacity=".14"/>
          <path d={'M-'+r+' 0l'+r+' '+r*.54+'v-'+h+'l-'+r+' -'+r*.54+'Z'} fill={active?"#a7572e":"#29564e"}/>
          <path d={'M'+r+' 0l-'+r+' '+r*.54+'v-'+h+'l'+r+' -'+r*.54+'Z'} fill={active?"#d38342":"#699784"}/>
          {Array.from({length:n},(_,i)=><path key={i} d={'M-'+r+' '+(-step*(i+1))+'l'+r+' '+r*.54+' '+r+' -'+r*.54} stroke={active&&i+1===floor?"#fff2a2":"#fff"} opacity={active&&i+1===floor?1:.38} strokeWidth={active&&i+1===floor?step:.5} fill="none"/>)}
          <path d={'M-'+r+' -'+h+'l'+r+' '+r*.54+' '+r+' -'+r*.54+' -'+r+' -'+r*.54+'Z'} fill={active?"#ffbd6b":"#f7f6e4"}/>
          <rect x={-r-4} y={-h-6} width={2*r+8} height={h+14} fill="transparent"/>
        </g>;
      })}
      {selected&&<g transform={'translate('+selected.x+' '+(selected.y-selected.n*step-12)+')'} pointerEvents="none">
        <path d="M-69 -36H69V-4H5L0 2L-5 -4H-69Z" fill="#103f3a"/>
        <text y="-14" textAnchor="middle" fill="white" fontSize="17">{tower} · T{floor}</text>
      </g>}
      <g transform={'translate(48 52) rotate('+angle+')'}><path d="M0 -25L10 10L0 4L-10 10Z" fill="#173e36"/><text y="-26" textAnchor="middle" fontSize="16" fill="#173e36">B</text></g>
      <rect x="12" y="414" width="230" height="33" fill="#edf5ec" rx="8"/><text x="24" y="438" fontSize="16" fill="#21473d">The Rainbow · The Origami</text>
    </svg>
    <Credit/>
    {missing&&ground&&<small>Một phần nền đường chưa tải được.</small>}
    <div className="gp-row"><label>Xoay khu nhà <input type="range" min="-180" max="180" value={angle} onChange={e=>rotate(+e.target.value)}/></label>
      {pin&&<button onClick={()=>zoom(!near)}>{near?"Thu nhỏ":"Phóng gần tòa"}</button>}
    </div>
    <label>Tòa có tọa độ <select aria-label="Tòa có tọa độ" value={pin?tower:""} onChange={e=>pick(e.target.value)}>
      {!pin&&<option disabled value="">Chọn tòa</option>}
      {Object.keys(towers).sort().map(t=><option key={t}>{t}</option>)}</select></label>
    <p>{tower} · Tầng {floor}{code&&" · "+code}</p>
    {pin?<small>Dải sáng đánh dấu tầng. <a href={"https://mapcarta.com/vi/"+pin[2]} target="_blank" rel="noreferrer">Đối chiếu tâm tòa</a></small>:<small>Tòa này chưa có tọa độ đối chiếu.</small>}
    <button className="gp-main" onClick={enter}>Xem các căn tầng {floor} · {tower}</button>
    <small>{Object.keys(towers).length}/{buildings.length} tòa có tâm tham khảo. Khối nhà và chiều cao minh họa. Vị trí từng căn xem trên hồ sơ tầng.</small>
  </div>
}
