import {clientAddress} from "./auth-rate-limit";
import {validated,type Pick} from "../grand/recommend";
import type {Env} from "./types";

const requests=new Map<string,number>();
const cache=new Map<string,Pick>();
let until=0;
export const prompt="Select one apartment option from this anonymous shortlist. Home: favor usable space per person and spare rooms. Rent: favor known higher yield ranks (1 is best), otherwise lower purchase cost rank (1 is cheapest). Balance: weigh both. Rank 0 means unknown. All listings already passed hard filters. If office is requested consider a separate room. Return only JSON with pick (zero-based index) and check (one of storage, noise, office, lease, fees). Never return other fields.";
export async function advise(request:Request,env:Env){
  if(!env.AI||env.GRAND_PARK_ENABLED==="0")return null;
  const origin=request.headers.get("Origin");
  if(origin!==new URL(request.url).origin||request.headers.get("Content-Type")!=="application/json"||!request.body)return null;
  const size=Number(request.headers.get("Content-Length"));
  if(!size||size>1000)return null;
  const input=await request.json() as {goal:string;people:number;office:boolean;options:number[][]};
  if(!input||!["home","rent","balance"].includes(input.goal)||!Number.isInteger(input.people)||input.people<1||input.people>5||typeof input.office!=="boolean"||
    !Array.isArray(input.options)||input.options.length<1||input.options.length>6||
    input.options.some(row=>!Array.isArray(row)||row.length!==4||row.some((v,i)=>!Number.isInteger(v)||v<0||v>[3,100,6,6][i])))return null;
  const message=JSON.stringify({goal:input.goal,people:input.people,office:input.office,columns:["rooms","area","costRank","yieldRank"],options:input.options});
  if(Date.now()>until){until=Date.now()+60000;requests.clear();cache.clear()}
  const hit=cache.get(message);
  if(hit)return hit;
  const ip=clientAddress(request);
  const count=requests.get(ip)??0;
  if(count>=5||requests.size>=60)return null;
  requests.set(ip,count+1);
  const ai=env.AI as unknown as {run:(id:string,opts:unknown)=>Promise<{choices?:{message?:{content?:string}}[]}>};
  const result=await ai.run("@cf/google/gemma-4-26b-a4b-it",{
    messages:[{role:"user",content:prompt+"\n"+message}],temperature:0,max_tokens:90,
    chat_template_kwargs:{enable_thinking:false}
  });
  const raw=result.choices?.[0]?.message?.content??"";
  const choice=validated(JSON.parse(raw.trim().replace(/^\x60{3}(json)?/i,"").replace(/\x60{3}$/,"")),input.options.length);
  if(choice)cache.set(message,choice);
  return choice;
}
