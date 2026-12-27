import {useState} from "react";

// Web Mercator tiles only for the current view. SVG and map share the same
// origin, camera angle and scale, including on devices with no WebGL.
export function Ground({lng,lat,angle=0,pitch=1,scale,zoom,failed}:{
  lng:number;lat:number;angle?:number;pitch?:number;scale:number;zoom:number;failed:()=>void
}){
  const n=2**zoom;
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
      tiles.push(<image key={zoom+"/"+i+"/"+j} x={(i-x)*size} y={(j-y)*size} width={size+.4} height={size+.4}
        href={"https://tile.openstreetmap.org/"+zoom+"/"+i+"/"+j+".png"} onError={failed}/>);
    }
  }
  return <g transform={"translate(300 237) scale(1 "+pitch+") rotate("+angle+")"}>{tiles}</g>;
}
export function Credit(){
  return <small>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · ODbL</small>;
}
export function FlatMap({lng,lat,zoom}:{lng:number;lat:number;zoom:number}){
  const [z,set]=useState(Math.round(zoom)+1);
  const [missing,warn]=useState(false);
  return <div>
    <svg viewBox="0 0 600 458" style={{width:"100%",maxHeight:"48vh"}} aria-label="Bản đồ khu vực 2D">
      <Ground lng={lng} lat={lat} scale={256*(2**z)/(40075016.69*Math.cos(lat*Math.PI/180))} zoom={z} failed={()=>warn(true)}/>
    </svg>
    <Credit/>
    {missing&&<small>Một phần nền đường chưa tải được.</small>}
    <div className="geo-controls">{[-1,1].map(d=><button key={d} disabled={z+d<12||z+d>18} onClick={()=>{set(z+d);warn(false)}}>{d<0?"Thu nhỏ":"Phóng to"}</button>)}</div>
  </div>
}
