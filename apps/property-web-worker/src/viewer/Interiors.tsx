import {useMemo,useEffect} from "react";
import * as THREE from "three";
import type {Room} from "../types";

// Deterministic, seamless material tiles. Dimensions below are in metres.
export function useFinish(tiled:boolean){
  const map=useMemo(()=>{
    const canvas=document.createElement("canvas");canvas.width=canvas.height=512;
    const ctx=canvas.getContext("2d");
    if(!ctx)return null;
    let seed=178;
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    ctx.fillStyle=tiled?"#aea99e":"#a89681";ctx.fillRect(0,0,512,512);
    const h=tiled?128:32,w=tiled?128:256;
    for(let y=0;y<512;y+=h)for(let x=tiled?0:-(y/h%4)*64;x<512;x+=w){
      const light=84+rnd()*14;
      ctx.fillStyle=tiled?"#f8f8f5":"hsl(35,35%,"+light+"%)";
      ctx.fillRect(x+1,y+1,w-1,h-1);
      if(!tiled)for(let k=0;k<21;k++){
        ctx.strokeStyle="rgba(120,85,46,"+rnd()*.13+")";
        const z=y+2+rnd()*(h-4);
        ctx.beginPath();ctx.moveTo(x,z);ctx.bezierCurveTo(x+70,z+3,x+132,z-3,x+w,z);ctx.stroke();
      }
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.repeat.set(.42,.42);tex.anisotropy=4;
    return tex;
  },[tiled]);
  useEffect(()=>()=>map?.dispose(),[map]);
  return map;
}

function Pot(){
  return <group>
    <mesh position={[0,.16,0]} castShadow><cylinderGeometry args={[.16,.12,.32,20]}/><meshStandardMaterial color="#bf7554"/></mesh>
    {Array.from({length:9},(_,i)=><group key={i} rotation={[0,i*2.4,0]}>
      <mesh position={[.085,.51+i*.024,0]} rotation={[0,0,-.22-i*.078]} castShadow scale={[.064,.25,.035]}>
        <sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={["#436648","#739358","#324e39"][i%3]}/>
      </mesh></group>)}
  </group>;
}

function Block({x,y,z,w,h,d,color}:{x:number;y:number;z:number;w:number;h:number;d:number;color:string}){
  return <mesh castShadow receiveShadow position={[x,y,z]}><boxGeometry args={[w,h,d]}/><meshStandardMaterial color={color} roughness={.64}/></mesh>;
}

export function Interiors({room,accent,wood,flipX,flipY,night}:{room:Room;accent:string;wood:string;flipX:boolean;flipY:boolean;night:boolean}){
  const xs=room.polygon.map(p=>p[0]),zs=room.polygon.map(p=>p[1]);
  const a=Math.min(...xs),b=Math.min(...zs),w=Math.max(...xs)-a,d=Math.max(...zs)-b;
  return <group position={[a+(flipX?w:0),.081,b+(flipY?d:0)]} scale={[flipX?-1:1,1,flipY?-1:1]}>
    {room.type==="balcony"&&<group position={[.37,0,.37]}><Pot/></group>}
    {room.type==="living"&&<>
      <Block x={w/2} y={.01} z={d*.56} w={w*.79} h={.02} d={d*.68} color="#c8b49a"/>
      <mesh castShadow position={[w/2,.38,d*.5+.82]}><cylinderGeometry args={[.35,.35,.05,32]}/><meshStandardMaterial color={wood}/></mesh>
      <mesh castShadow position={[w/2,.18,d*.5+.82]}><cylinderGeometry args={[.11,.17,.37,20]}/><meshStandardMaterial color="#785a3e"/></mesh>
      {w>2.8&&<group position={[w-.4,0,.4]}><Pot/></group>}
    </>}
    {room.type==="kitchen"&&<>
      {Array.from({length:4},(_,i)=><Block key={i} x={.16+(w-.32)*(i+.5)/4} y={.42} z={.38} w={(w-.32)/4-.017} h={.84} d={.55} color={wood}/>)}
      <Block x={w/2} y={.87} z={.38} w={w-.25} h={.06} d={.61} color="#faf9ed"/>
      <Block x={w*.68} y={.91} z={.38} w={.56} h={.025} d={.4} color="#25302f"/>
      <Block x={w*.29} y={.91} z={.38} w={.48} h={.025} d={.35} color="#9daeb3"/>
      <Block x={w/2} y={1.88} z={.26} w={w-.3} h={.64} d={.32} color="#e2d8c9"/>
    </>}
    {room.type==="bedroom"&&<>
      <Block x={.41} y={.23} z={.44} w={.47} h={.46} d={.48} color={wood}/>
      <mesh position={[.41,.67,.44]} castShadow><cylinderGeometry args={[.12,.17,.27,18]}/><meshStandardMaterial color="#ffe6b9" emissive="#ffb54e" emissiveIntensity={night?1.4:.12}/></mesh>
      <Block x={w/2} y={.64} z={d/2+.56} w={1.06} h={.08} d={.41} color={accent}/>
    </>}
    {room.type==="bathroom"&&<group position={[w*.5,0,d*.5]}>
      <mesh position={[0,.35,0]}><cylinderGeometry args={[.23,.16,.7,20]}/><meshStandardMaterial color="#f6f5ef"/></mesh>
      <mesh position={[0,.74,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.21,.049,10,24,Math.PI*2]}/><meshStandardMaterial color="#ebebe8"/></mesh>
    </group>}
    {room.type==="other"&&room.name!=="Khu ngủ"&&<>
      <Block x={w/2} y={.74} z={.45} w={1.3} h={.07} d={.65} color={wood}/>
      {[-.55,.55].map(v=><Block key={v} x={w/2+v} y={.36} z={.45} w={.07} h={.72} d={.52} color="#323431"/>)}
    </>}
  </group>;
}
