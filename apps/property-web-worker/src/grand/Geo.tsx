import {FlatMap} from "./Basemap";
import {useEffect,useRef,useState} from "react";
import type {Map as CityMap} from "maplibre-gl";
import {estateCenters,towers} from "./locations";
import "./geo.css";

type Props={name:string;center:[number,number,number];tower?:string;onTower?:(t:string)=>void;children?:React.ReactNode};
export function Geo({name,center,tower,onTower,children}:Props){
  const container=useRef<HTMLDivElement>(null);
  const current=useRef<CityMap|null>(null);
  const [lng,lat,zoom]=center;
  const [loaded,open]=useState(false);
  const [state,set]=useState<"loading"|"ready"|"failed">("loading");
  const [streets,showStreets]=useState(true),[poi,showPoi]=useState(true);
  const [flat,flatten]=useState(false);
  const [label,inspect]=useState("");
  const [version,retry]=useState(0);
  const latest=useRef(onTower);
  useEffect(()=>{latest.current=onTower},[onTower]);
  const marker= tower?towers[tower]:undefined;
  useEffect(()=>{
    if(!loaded||!container.current)return;
    let gone=false;
    const host=container.current;
    let observer:ResizeObserver|undefined;
    let map:CityMap|undefined;
    const fail=()=>{if(!gone){set("failed");current.current=null;observer?.disconnect();map?.remove();map=undefined;gone=true}};
    const timer=setTimeout(fail,18000);
    async function init(){
      if(!document.createElement("canvas").getContext("webgl2"))return fail();
      const gl=await import("maplibre-gl");
      await import("maplibre-gl/dist/maplibre-gl.css");
      if(gone)return;
      const m=new gl.Map({container:host,center:[lng,lat],pitch:55,bearing:-22,zoom,
        style:"https://tiles.openfreemap.org/styles/bright",cooperativeGestures:true,
        maxPitch:75,attributionControl:false});
      map=m;
      m.addControl(new gl.NavigationControl({visualizePitch:true}),"top-right");
      m.addControl(new gl.AttributionControl({compact:true,customAttribution:"OpenFreeMap · OpenMapTiles"}));
      observer=new ResizeObserver(()=>m.resize());
      observer.observe(host);
      m.once("load",()=>{
        if(gone)return;
        try{
          const style=m.getStyle();
          const id=Object.keys(style.sources).find(key=>style.sources[key].type==="vector"&&
            style.layers.some(l=>"source" in l&&l.source===key&&l["source-layer"]==="building"));
          if(!id)return fail();
          const before=style.layers.find(l=>l.type==="symbol")?.id;
          m.addLayer({id:"ac-buildings",source:id,"source-layer":"building",type:"fill-extrusion",minzoom:13,
            paint:{"fill-extrusion-color":["interpolate",["linear"],["coalesce",["get","render_height"],6],0,"#d4c59f",24,"#91b7a0",90,"#237467"],
              "fill-extrusion-base":["coalesce",["get","render_min_height"],0],
              "fill-extrusion-height":["coalesce",["get","render_height"],6],"fill-extrusion-opacity":0.91}},before);
          if(latest.current){
            const features=Object.entries(towers).map(([code,[x,y]])=>({type:"Feature" as const,properties:{code},
              geometry:{type:"Point" as const,coordinates:[x,y]}}));
            m.addSource("ac-towers",{type:"geojson",data:{type:"FeatureCollection",features}});
            m.addLayer({id:"ac-pins",type:"circle",source:"ac-towers",paint:{"circle-radius":8,"circle-color":"#073d37","circle-stroke-color":"white","circle-stroke-width":2}});
            m.addLayer({id:"ac-codes",type:"symbol",source:"ac-towers",layout:{"text-field":["get","code"],"text-font":["Noto Sans Regular"],"text-size":13,"text-offset":[0,1.4]},
              paint:{"text-color":"#0b3a32","text-halo-width":2,"text-halo-color":"#ffffff"}});
          }
          m.on("click",e=>{
            const hit=m.queryRenderedFeatures(e.point);
            const code=hit.find(f=>f.layer.id==="ac-pins"||f.layer.id==="ac-codes")?.properties.code;
            if(typeof code==="string"&&Object.hasOwn(towers,code))latest.current?.(code);
            const item=hit.find(f=>f.properties.name||f.properties["name:vi"]);
            inspect(code||item?.properties["name:vi"]||item?.properties.name||"Điểm này chưa có tên trên bản đồ.");
          });
          current.current=m;
          clearTimeout(timer);
          set("ready");
        }catch{fail()}
      });
    }
    void init().catch(fail);
    return ()=>{gone=true;clearTimeout(timer);observer?.disconnect();map?.remove();current.current=null};
  },[lng,lat,zoom,loaded,version]);
  useEffect(()=>{
    const m=current.current;
    if(!m||state!=="ready")return;
    for(const l of m.getStyle().layers){
      if(!("source-layer" in l))continue;
      const category=l["source-layer"]??"";
      if(category.startsWith("transportation")||category.startsWith("poi")){
        const visible=category.startsWith("poi")?poi:streets;
        m.setLayoutProperty(l.id,"visibility",visible?"visible":"none");
      }
    }
    m.setLayoutProperty("ac-buildings","visibility",flat?"none":"visible");
    m.easeTo({pitch:flat?0:55,duration:300});
  },[state,streets,poi,flat]);
  useEffect(()=>{
    const m=current.current;
    if(!m||state!=="ready"||!onTower)return;
    m.setPaintProperty("ac-pins","circle-color",["case",["==",["get","code"],tower??""],"#da6927","#073d37"]);
  },[tower,state,onTower]);
  return <section className="ac-geo" aria-label={"Bản đồ 3D "+name}>
    <div className="geo-top"><b>Bản đồ 3D · {name}</b>
      <button aria-expanded={loaded} onClick={()=>{open(!loaded);set("loading");inspect("")}}>{loaded?"Đóng bản đồ":"Mở bản đồ 3D"}</button>
    </div>
    {loaded&&<>
      {state!=="failed"&&<div className="geo-controls">
        <button disabled={state!=="ready"} aria-pressed={streets} onClick={()=>showStreets(!streets)}>Đường nội khu</button>
        <button disabled={state!=="ready"} aria-pressed={poi} onClick={()=>showPoi(!poi)}>Tiện ích</button>
        <button disabled={state!=="ready"} onClick={()=>flatten(!flat)}>{flat?"Góc nghiêng":"Nhìn từ trên"}</button>
        <button disabled={state!=="ready"} onClick={()=>{inspect("");current.current?.easeTo({center:[lng,lat],zoom,bearing:-22,pitch:flat?0:55})}}>Về toàn cảnh</button>
        {marker&&<button disabled={state!=="ready"} onClick={()=>current.current?.easeTo({center:[marker[0],marker[1]],zoom:17.7})}>Đến {tower}</button>}
      </div>}
      {state==="loading"&&<p role="status">Đang tải bản đồ…</p>}
      <div ref={container} className="geo-canvas" hidden={state==="failed"}/>
      {state==="failed"&&<div role="status">Chưa mở được lớp 3D. Cần WebGL 2 và kết nối đến OpenFreeMap. <button onClick={()=>{set("loading");retry(version+1)}}>Thử lại</button><FlatMap lng={lng} lat={lat} zoom={zoom}/></div>}
      {label&&<p aria-live="polite">{label}</p>}
      {state==="ready"&&children}
      <small>Phóng gần để thấy đường và tiện ích. Tâm bản đồ gần đúng. Hình khối và chiều cao tùy dữ liệu cộng đồng, có thể thiếu công trình mới. <a target="_blank" rel="noreferrer" href={"https://www.openstreetmap.org/#map="+Math.floor(zoom)+"/"+lat+"/"+lng}>Mở bản đồ 2D ↗</a></small>
    </>}
    {!loaded&&<small>Xem đường nội khu, tiện ích và hình khối công trình trên OpenFreeMap.</small>}
  </section>
}

export function EstateMap({id,name}:{id:string;name:string}){
  return <Geo key={id} name={name} center={estateCenters[id]}/>;
}
