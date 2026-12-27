import {useEffect,useId,useRef,useState} from "react";
import type {GroundData} from "./groundData";
function Vector({z,x,y,w,u,v,angle,pitch,failed}:{z:number;x:number;y:number;w:number;u:number;v:number;angle:number;pitch:number;failed:()=>void}){
  const [data,show]=useState<GroundData>();
  const failure=useRef(failed);
  const id=useId();
  useEffect(()=>{
    let on=true;
    import("./groundData").then(m=>m.requestTile(z,x,y)).then(d=>{if(on)show(d)}).catch(()=>{if(on)failure.current()});
    return ()=>{on=false};
  },[z,x,y]);
  const labels:{x:number;y:number;name:string}[]=[];
  const k=w/256;
  for(const p of data?.labels??[]){
    if(p.x<0||p.x>256||p.y<0||p.y>256)continue;
    if(labels.some(l=>Math.hypot(l.x-p.x,l.y-p.y)*k<(p.name===l.name?190:96)))continue;
    labels.push(p);
  }
  return <g transform={"translate("+u+" "+v+")"}>
    <clipPath id={id}><rect width={w} height={w}/></clipPath>
    <g clipPath={"url(#"+id+")"}>
      <g transform={"scale("+k+")"}>
        {["green","water","street","main"].map((name,i)=><path key={name}
          d={data?.roads.filter(r=>r.className===name).map(r=>r.d).join("")||undefined}
          stroke={i===3?"#e3b77e":i===2?"white":"none"} strokeWidth={(i===3?5:2.4)/k}
          fill={i===0?"#abcfab":i===1?"#8fcad8":"none"} fillRule="evenodd"/>)}
      </g>
    </g>
    {labels.map((l,i)=><text key={i} transform={"translate("+l.x*k+" "+l.y*k+") rotate("+(-angle)+") scale(1 "+1/pitch+")"}
      fill="#284e43" fontSize="12" stroke="#fcfcf4" paintOrder="stroke" strokeWidth="3" textAnchor="middle">{l.name}</text>)}
  </g>
}

// Web Mercator tiles only for the current view. SVG and map share the same
// origin, camera angle and scale, including on devices with no WebGL.
export function Ground({lng,lat,angle=0,pitch=1,scale,zoom,failed}:{
  lng:number;lat:number;angle?:number;pitch?:number;scale:number;zoom:number;failed:()=>void
}){
  const z=Math.min(14,zoom);
  const n=2**z;
  const rad=lat*Math.PI/180;
  const size=40075016.69*Math.cos(rad)/n*scale;
  const x=(lng+180)/360*n,y=(1-Math.asinh(Math.tan(rad))/Math.PI)/2*n;
  const a=angle*Math.PI/180,s=Math.abs(Math.sin(a)),c=Math.abs(Math.cos(a));
  const dx=(300*c+237/pitch*s)/size,dy=(300*s+237/pitch*c)/size;
  const tiles=[];
  for(let i=Math.floor(x-dx);i<=x+dx;i++){
    for(let j=Math.floor(y-dy);j<=y+dy;j++){
      const u=(i+.5-x)*size,v=(j+.5-y)*size;
      const margin=(c+s)*size/2;
      if(Math.abs(u*Math.cos(a)-v*Math.sin(a))>300+margin||Math.abs(u*Math.sin(a)+v*Math.cos(a))>237/pitch+margin)continue;
      tiles.push(<Vector key={z+"/"+i+"/"+j} x={i} y={j} z={z} u={(i-x)*size} v={(j-y)*size} w={size}
        angle={angle} pitch={pitch} failed={failed}/>);
    }
  }
  return <g transform={"translate(300 237) scale(1 "+pitch+") rotate("+angle+")"}>{tiles}</g>;
}
export function Credit(){
  return <small><a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · ODbL</small>;
}
export function FlatMap({lng,lat,zoom}:{lng:number;lat:number;zoom:number}){
  const [z,set]=useState(Math.round(zoom)+1);
  const [missing,warn]=useState(false);
  return <div>
    <svg viewBox="0 0 600 458" style={{width:"100%",maxHeight:"48vh"}} aria-label="Bản đồ khu vực 2D">
      <rect width="600" height="458" fill="#e3ede5"/><Ground lng={lng} lat={lat} scale={256*(2**z)/(40075016.69*Math.cos(lat*Math.PI/180))} zoom={z} failed={()=>warn(true)}/>
    </svg>
    <Credit/>
    {missing&&<small>Một phần nền đường chưa tải được.</small>}
    <div className="geo-controls">{[-1,1].map(d=><button key={d} disabled={z+d<12||z+d>18} onClick={()=>{set(z+d);warn(false)}}>{d<0?"Thu nhỏ":"Phóng to"}</button>)}</div>
  </div>
}
