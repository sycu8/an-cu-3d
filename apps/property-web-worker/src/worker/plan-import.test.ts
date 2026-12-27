import {expect,it,vi} from "vitest";
import {refreshPlans,publishedPlan} from "./plan-import";
import type {Env} from "./types";

it("archives fixed assets once, validates AI drafts and never publishes them as a unit",async()=>{
  const bucket=new Map<string,string>();
  const states=new Map<string,string>();
  const draft=JSON.stringify({w:6,h:4,entry:2,zones:[["bedroom",0,0,3,4],["living",3,0,3,4]]});
  const run=vi.fn(async()=>({choices:[{finish_reason:"stop",message:{content:draft}}]}));
  const env={
    AI:{run},
    ASSETS:{put:async(k:string,v:string)=>bucket.set(k,v)},
    DB:{batch:async()=>[],prepare:(sql:string)=>({bind:(...args:string[])=>({
      first:async()=>sql.startsWith("SELECT state")&&states.has(args[0])?{state:states.get(args[0])}:null,
      run:async()=>states.set(args[0],args[6])
    })})}
  } as unknown as Env;
  vi.stubGlobal("fetch",async(url:string)=>new Response(url.endsWith(".pdf")?"%PDF-1":new Uint8Array([255,216,255,0])));
  try{
    expect(await refreshPlans(env)).toEqual(["archived","archived","failed","review","failed","failed"]);
    expect(run).toHaveBeenCalledTimes(4);
    expect(run).toHaveBeenCalledWith("@cf/google/gemma-4-26b-a4b-it",expect.objectContaining({
      max_tokens:1500,chat_template_kwargs:{enable_thinking:false}
    }));
    const doc=await publishedPlan(env,3,"CH-02");
    expect(doc?.source.unitTypeCode).toBe("CH-02");
    expect(doc?.source.sourceClass).toBe("marketing_pdf");
    expect(await publishedPlan(env,26,"CH-02")).toBeNull();
    expect(await publishedPlan(env,3,"CH-99")).toBeNull();
    await refreshPlans(env);
    expect(run).toHaveBeenCalledTimes(7);
    expect(states.size).toEqual(6);
  }finally{vi.unstubAllGlobals()}
});
