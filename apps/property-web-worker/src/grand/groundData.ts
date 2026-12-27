import {VectorTile} from "@mapbox/vector-tile";
import Pbf from "pbf";

type Roads={d:string;className:string};
type Label={x:number;y:number;name:string};
export type GroundData={roads:Roads[];labels:Label[]};
let metadata:Promise<string>|undefined;
async function template(){
  if(!metadata){
    metadata=fetch("https://tiles.openfreemap.org/planet",{signal:AbortSignal.timeout(8500)})
      .then(async r=>{
        if(!r.ok)throw Error();
        const url=(await r.json() as {tiles:string[]}).tiles[0];
        if(new URL(url).origin!=="https://tiles.openfreemap.org")throw Error();
        return url;
      }).catch(e=>{metadata=undefined;throw e});
  }
  return metadata;
}
const allowed=new Set(["transportation","water","park","landcover","poi","transportation_name"]);
const cache=new Map<string,Promise<GroundData>>();
async function readTile(key:string,z:number,x:number,y:number){
  const url=(await template()).replace("{z}",String(z)).replace("{x}",String(x)).replace("{y}",String(y));
  const res=await fetch(url,{signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error(key);
  const {layers}=new VectorTile(new Pbf(new Uint8Array(await res.arrayBuffer())));
  const roads:Roads[]=[],labels:Label[]=[];
  for(const name of Object.keys(layers)){
    if(!allowed.has(name))continue;
    const layer=layers[name];
    for(let i=0;i<layer.length;i++){
      const f=layer.feature(i),p=f.properties,unit=256/f.extent;
      if(name==="poi"||name==="transportation_name"){
        if(name==="poi"&&!/^(park|school|hospital|supermarket|mall|bus|pharmacy|college|kindergarten|sports_centre|clinic|playground|swimming_pool)$/.test(String(p.class)))continue;
        const label=p["name:vi"]||p.name;
        if(typeof label!=="string"||!label||label.length>46)continue;
        const line=f.loadGeometry()[0],pt=line?.[Math.floor(line.length/2)];
        if(pt)labels.push({x:pt.x*unit,y:pt.y*unit,name:label});
        continue;
      }
      if(name==="landcover"&&!["wood","grass","forest"].includes(String(p.class)))continue;
      if(name==="transportation"&&f.type!==2)continue;
      const d=f.loadGeometry().map(line=>"M"+line.map(pt=>(pt.x*unit).toFixed(2)+","+(pt.y*unit).toFixed(2)).join("L")+(f.type===3?"Z":"")).join("");
      const className=name==="transportation"?(/^(primary|secondary|trunk|motorway|tertiary)$/.test(String(p.class))?"main":"street"):name==="water"?"water":"green";
      roads.push({d,className});
    }
  }
  return {roads,labels};
}
export function requestTile(z:number,x:number,y:number){
  const key=[z,x,y].join("/");
  const found=cache.get(key);
  if(found)return found;
  if(cache.size>=20)cache.delete(cache.keys().next().value!);
  const request=readTile(key,z,x,y).catch(e=>{cache.delete(key);throw e});
  cache.set(key,request);
  return request;
}
