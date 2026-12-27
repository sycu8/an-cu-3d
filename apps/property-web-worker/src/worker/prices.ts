import {combine,feeds,localDay,seed,validPoint,type Metric,type Point} from "../grand/prices";

const names:Record<string,number>={"the rainbow":0,rainbow:0,"the origami":1,origami:1,
  "the beverly":3,beverly:3,"the beverly solari":4,"glory heights":5,
  "masteri centre point":7,masteri:7,"lumière boulevard":8,lumiere:8};
const plain=(s:string)=>s.replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;|&#x[aA]0;/g," ").replace(/\s+/g," ").trim().toLowerCase();
const numeric=(s:string)=>Number(s.replace(",","."));
export function parsePrices(html:string,metric:Metric,today:string){
  const content=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi," ");
  const date=plain(content).match(metric==="sale"?
    /tin đăng \d{1,2}\/\d{1,2}(?:\/\d{4})? đến (\d{1,2})\/(\d{1,2})\/(20\d\d)/:
    /dữ liệu đến ngày (\d{1,2})\/(\d{1,2})\/(20\d\d)/);
  if(!date)return [];
  const day=date[3]+"-"+date[2].padStart(2,"0")+"-"+date[1].padStart(2,"0");
  const result:Point[]=[];
  for(const table of content.match(/<table\b[^>]*>[\s\S]*?<\/table>/gi)??[]){
    const rows=(table.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)??[]).map(row=>
      (row.match(/<t[dh]\b[^>]*>[\s\S]*?<\/t[dh]>/gi)??[]).map(plain));
    const header=rows.shift()?.join("|").replace(/\s/g,"");
    if(metric==="rent"?!header?.startsWith("phânkhu|phòngngủ|sốtin|trungvị|"):
      header!=="khu|1pn|2pn|3pn"&&header!=="khu|giárao")continue;
    for(const [name,...cells] of rows){
      if(!Object.hasOwn(names,name))continue;
      const zone=names[name];
      if(metric==="rent"){
        const [room,count,price]=cells;
        const match=price?.match(/^(\d+(?:,\d+)?) triệu(?: đồng)?$/);
        if(match&&/^(studio|[123] ?pn)$/.test(room))result.push({day,metric,zone,beds:room==="studio"?0:+room[0],amount:numeric(match[1]),count:+count});
      }else if(cells.length===(header==="khu|giárao"?1:3)){
        cells.forEach((cell,i)=>{
          const match=cell.match(/giữa (\d+(?:,\d+)?)\s*(?:tỷ\s*)?\((\d+) tin\)/);
          if(match)result.push({day,metric,zone,beds:cells.length===1?0:i+1,amount:Math.round(1000*numeric(match[1])),count:+match[2]});
        });
      }
    }
  }
  const valid=result.filter(p=>validPoint(p,today));
  return valid.length>=4&&new Set(valid.map(p=>p.zone)).size>=2&&combine(valid,today).length===valid.length?valid:[];
}

async function pull(metric:Metric,today:string){
  const res=await fetch(feeds[metric],{redirect:"manual",signal:AbortSignal.timeout(12000),headers:{Accept:"text/html"}});
  if(res.status!==200||!res.body||!res.headers.get("content-type")?.includes("text/html"))throw Error("feed unavailable");
  const decoder=new TextDecoder(),reader=res.body.getReader();
  let html="",bytes=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    bytes+=value.length;
    if(bytes>2000000){await reader.cancel();throw Error("feed too large")}
    html+=decoder.decode(value,{stream:true});
  }
  return parsePrices(html+decoder.decode(),metric,today);
}
type Series={rows:Point[];checked?:string;received?:Metric[]};
const key="grand-park/market-v1.json";
export async function readSeries(bucket:R2Bucket,today=localDay()):Promise<Series>{
  const obj=await bucket.get(key);
  const data=await obj?.json<Series>();
  return {rows:combine([...seed,...(data?.rows??[])],today),checked:data?.checked,received:data?.received};
}
export async function refreshPrices(bucket:R2Bucket,today=localDay()){
  const old=await readSeries(bucket,today);
  const received:Metric[]=[];
  const incoming=await Promise.all((["sale","rent"] as const).map(async metric=>{
    const rows=await pull(metric,today).catch(()=>[]);
    if(rows.length)received.push(metric);
    else console.warn("No usable price table",metric);
    return rows;
  }));
  const rows=combine([...old.rows,...incoming.flat()],today);
  await bucket.put(key,JSON.stringify({rows,received,checked:today}),{httpMetadata:{contentType:"application/json"}});
  console.info("Grand Park price rows",incoming.map(v=>v.length));
}

// First production visit can warm the series once before tomorrow's cron.
// Competing requests cannot reserve the same key. Later retries belong to cron.
export async function bootstrapPrices(bucket:R2Bucket){
  const lock=await bucket.put("grand-park/market-v1-direct-fetch-started","1",{onlyIf:{etagDoesNotMatch:"*"}});
  if(lock)await refreshPrices(bucket);
}
