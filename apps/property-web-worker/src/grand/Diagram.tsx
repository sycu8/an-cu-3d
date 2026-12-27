import {metric} from "./measure";
import { Component, lazy, Suspense, useState, useEffect, type ReactNode } from "react";
import type { FloorPlanDocument, ViewerMode } from "../types";
import { DEFAULT_MATERIAL_PALETTES } from "@ancu/shared";
const Scene = lazy(()=>import("../viewer/FloorPlanViewer").then(m=>({default:m.FloorPlanViewer})));

class SceneGuard extends Component<{children:ReactNode; fallback:ReactNode}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?this.props.fallback:this.props.children}
}
const colors = {bedroom:"#dfdfbd",bathroom:"#bcd7db",living:"#f0dbba",kitchen:"#edc9ab",corridor:"#f6edd8",balcony:"#bedacb",other:"#ded5e8",storage:"#d0c7ae"};
export function Diagram({doc,focus,select,furniture=true,zoom=1}:{doc:FloorPlanDocument;focus?:string;select?:(id:string)=>void;furniture?:boolean;zoom?:number}){
  const points=doc.rooms.flatMap(r=>r.polygon);
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  return <div style={{overflow:"auto",maxHeight:"70vh",width:"100%"}}>
    <svg aria-label={"Sơ đồ 2D · "+doc.label} role="img" viewBox={[x-.25,y-.25,w+.5,h+.5].join(" ")} style={{width:zoom*100+"%",display:"block",maxWidth:"none",margin:"auto",maxHeight:zoom===1?"56vh":undefined}}>
      {doc.rooms.map(r=><polygon key={r.id} onClick={()=>select?.(r.id)} style={{cursor:select?"pointer":undefined}} points={r.polygon.map(p=>p.join(",")).join(" ")} fill={r.id===focus?"#94cdb2":colors[r.type]} stroke="#fffaf0" strokeWidth=".035"/>)}
      <g pointerEvents="none">
      {doc.walls.map(a=><line key={a.id} x1={a.start[0]} y1={a.start[1]} x2={a.end[0]} y2={a.end[1]} stroke="#324841" strokeWidth={a.thicknessM} strokeLinecap="square"/>)}
      {[...doc.doors,...doc.windows].map(o=>{
        const a=doc.walls.find(b=>b.id===o.wallId); if(!a)return null;
        const dx=a.end[0]-a.start[0],dy=a.end[1]-a.start[1];
        return <line key={o.id} transform={"translate("+a.start.join(" ")+") rotate("+Math.atan2(dy,dx)*180/Math.PI+")"} x1={o.offsetM} x2={o.offsetM+o.widthM} y1={0} y2={0} strokeWidth={a.thicknessM+.035} stroke={"swing" in o?o.id==="entry"?"#c86521":"white":"#5cb4d4"}/>
      })}
      {furniture&&doc.furniture.map(f=><g key={f.id} transform={"translate("+f.position.join(" ")+") rotate("+f.rotationRad*180/Math.PI+")"} stroke="#9a8d79" strokeWidth=".025" fill="#fcf6eb">
        {f.catalogId.startsWith("bed")?<><rect x="-.55" y="-1" width="1.1" height="2"/><rect x="-.4" y="-.92" width=".8" height=".4" rx=".1"/><rect x="-.55" y="-.36" width="1.1" height="1.36" fill="#d9b990"/></>:<><rect x="-.95" y="-.4" width="1.9" height=".8" rx=".13"/><rect x="-.9" y="-.37" width="1.8" height=".22" rx=".08"/></>}
      </g>)}
      {doc.rooms.map(r=>{
        const [a,b]=[0,1].map(k=>r.polygon.reduce((n,p)=>n+p[k],0)/r.polygon.length);
        const size=Math.min(.29,(Math.max(...r.polygon.map(p=>p[0]))-Math.min(...r.polygon.map(p=>p[0])))*1.55/r.name.length);
        return <text key={r.id} x={a} y={b+size*.32} fontSize={size} fontWeight="700" stroke="#fffaf2" strokeWidth=".075" paintOrder="stroke" fill="#183e39" textAnchor="middle">{r.name}</text>
      })}
      </g>
    </svg>
  </div>
}
function FallbackEvent(){
  useEffect(()=>metric("fallback"),[]);
  return null;
}
export function UnitScene({doc,three,initialRoom,report}:{doc:FloorPlanDocument;three:boolean;initialRoom?:string;report?:boolean}){
  const [focus,select]=useState<string|undefined>(initialRoom);
  useEffect(()=>{if(three&&report)metric("try-3d")},[three,report]);
  const [furniture,toggle]=useState(true);
  const [mode,change]=useState<ViewerMode>("dollhouse");
  const [walls,show]=useState(true);
  const [palette,setPalette]=useState(0);
  const [zoom,scale]=useState(1);
  const [gpu,setGpu]=useState<boolean|null>(null);
  const [lost,setLost]=useState(false);
  const supports=()=>{
    try{return !!document.createElement("canvas").getContext("webgl2")}catch{return false}
  };
  useEffect(()=>{if(three&&gpu===null)setGpu(supports())},[three,gpu]);
  const svg=<Diagram doc={doc} focus={focus} select={select} furniture={furniture} zoom={zoom}/>;
  const fallback=<>{report&&<FallbackEvent/>}<p role="status">Thiết bị chưa hiển thị được 3D. Đang xem sơ đồ 2D của cùng căn.</p>{svg}</>;
  const render3d=three&&gpu&&!lost;
  return <div className="gp-plan">
    <div className="gp-row">
      <button aria-pressed={furniture} onClick={()=>toggle(!furniture)}>Nội thất</button>
      {render3d?<><button aria-pressed={walls} onClick={()=>show(!walls)}>Tường</button>
        <select aria-label="Góc nhìn" value={mode} onChange={e=>change(e.target.value as ViewerMode)}><option value="dollhouse">Toàn căn</option><option value="perspective">Phối cảnh</option><option value="walk">Đi bộ · WASD</option></select>
        <select aria-label="Vật liệu" value={palette} onChange={e=>setPalette(+e.target.value)}>{DEFAULT_MATERIAL_PALETTES.map((p,i)=><option key={i} value={i}>{p.label}</option>)}</select></>:<button onClick={()=>scale(zoom===1?1.8:1)}>{zoom===1?"Phóng to":"Thu nhỏ"}</button>}
    </div>
    <div className="gp-board" onErrorCapture={()=>setLost(true)} ref={node=>{
      if(!node)return;
      const lostContext=()=>setLost(true);
      node.addEventListener("webglcontextlost",lostContext,true);
      return ()=>node.removeEventListener("webglcontextlost",lostContext,true);
    }}>
      {render3d?<SceneGuard fallback={fallback}><Suspense fallback={svg}>
        <Scene document={walls?doc:{...doc,walls:doc.walls.map(w=>({...w,heightM:.06})),doors:[],windows:[]}} mode={mode} showFurniture={furniture} showLabels={false} focusRoomId={focus} materialPalette={DEFAULT_MATERIAL_PALETTES[palette]} roomOverlayOpacity={.96}/>
      </Suspense></SceneGuard>:three&&gpu!==null?fallback:svg}
    </div>
    <div className="gp-row">{doc.rooms.map(r=><button key={r.id} aria-pressed={focus===r.id} onClick={()=>select(focus===r.id?undefined:r.id)}>{r.name}</button>)}</div>
    <small>{render3d?"Kéo để xoay, cuộn để phóng to.":"Cam là cửa vào, xanh lam là cửa sổ, khoảng trắng là lối mở."} Vị trí cửa, tường và đồ đạc là ước tính.</small>
  </div>
}
