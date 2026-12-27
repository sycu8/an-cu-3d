import {expect,it,vi} from "vitest";
import {refreshPrices} from "./prices";
import {feeds} from "../grand/prices";

it("limits the scheduled job to two direct HTTPS responses on the pinned Worker runtime",async()=>{
  const store=vi.fn();
  const bucket={get:async()=>null,put:store} as unknown as R2Bucket;
  const request=vi.fn(async (_url:string,_options:RequestInit)=>new Response(null,{status:302,headers:{location:"https://example.org"}}));
  vi.stubGlobal("fetch",request);
  try{
    await refreshPrices(bucket,"2026-12-27");
    expect(request.mock.calls.map(([url])=>url).sort()).toEqual(Object.values(feeds).sort());
    for(const [,options] of request.mock.calls)expect(options.redirect).toBe("manual");
    const series=JSON.parse(store.mock.calls[0][1]);
    expect(series.received).toEqual([]);
    expect(series.rows).toHaveLength(40);
  }finally{vi.unstubAllGlobals()}
});
