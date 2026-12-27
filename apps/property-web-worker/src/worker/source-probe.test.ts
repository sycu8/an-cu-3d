import {it} from "vitest";
import {parsePrices} from "./prices";
import {feeds,localDay} from "../grand/prices";

it("release preflight on public project data sources",async()=>{
  await Promise.all(Object.entries({...feeds,tiles:"https://tiles.openfreemap.org/planet",style:"https://tiles.openfreemap.org/styles/bright"}).map(async([key,url])=>{
    try{
      const res=await fetch(url,{signal:AbortSignal.timeout(11000),headers:{Accept:key==="sale"||key==="rent"?"text/html":"application/json"}});
      const src=await res.text();
      const report=[key,res.status,res.redirected,res.headers.get("content-type"),src.length];
      console.info("preflight",JSON.stringify(report));
      if(res.ok&&(key==="sale"||key==="rent")){
        const body=src.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<[^>]*>/g," ").replace(/\s+/g," ").toLowerCase();
        const parts=src.match(/<table\b[^>]*>[\s\S]*?<\/table>/gi)??[];
        console.info("preflight parse",key,parsePrices(src,key,localDay()).length,parts.length,body.match(/(?:tin đăng \d|dữ liệu đến ngày).{0,42}/)?.[0],JSON.stringify(parts.slice(0,2).map(t=>t.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,105))));
      }else if(res.ok&&key==="tiles"){
        console.info("preflight tiles",JSON.parse(src).tiles[0],JSON.parse(src).maxzoom);
      }else if(res.ok&&key==="style"){
        console.info("preflight buildings",JSON.parse(src).layers.filter((f:Record<string,string>)=>f["source-layer"]==="building").length);
      }
    }catch{console.info("preflight failed",key)}
  }));
},18000);
