import {expect,test} from "@playwright/test";
const url="/projects/vinhomes-grand-park/3d";
for(const width of [360,1280]){
  test("Grand Park locate tower, inspect periods and switch metrics "+width,async({page})=>{
    await page.setViewportSize({width,height:840});
    await page.clock.setFixedTime(new Date("2026-12-27T04:00:00Z"));
    await page.route("**/api/grand-park/prices",r=>r.fulfill({json:{rows:[
      {zone:1,beds:2,day:"2026-11-24",metric:"sale",amount:2500,count:11}
    ]}}));
    await page.goto(url,{waitUntil:"domcontentloaded"});
    await page.route("https://tiles.openfreemap.org/**",r=>r.abort());
    await page.getByText("Hiện nền đường và tiện ích").click();
    await expect(page.getByText("Một phần nền đường chưa tải được.")).toBeVisible();
    await page.getByLabel("Xoay khu nhà").fill("115");
    await page.getByRole("combobox",{name:/Tòa có tọa độ/}).selectOption("S6.03");
    await page.getByText("Phóng gần tòa").click();
    const trend=page.locator(".at-area");
    await expect(trend.getByLabel("Phân khu giá")).toHaveValue("1");
    await expect(trend.locator(".at-bars button")).toHaveCount(12);
    await expect(trend.locator(".at-read")).toContainText("13,2%");
    await trend.getByRole("button",{name:/Bán 10\/2026/}).click();
    await expect(trend.locator(".at-read")).toContainText("Chưa có dữ liệu");
    await trend.getByRole("button",{name:/Thuê mỗi tháng/}).click();
    await expect(trend.locator(".at-read")).toContainText("8,5 triệu");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByText("Xem các căn tầng 3 · S6.03").click();
    await expect(page.locator(".gp h1")).toContainText("S6.03");
  });
}
test("Villa map without WebGL retains 2D navigation",async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{value:()=>null})});
  await page.goto("/projects?type=villa&estate=golden-river",{waitUntil:"domcontentloaded"});
  await page.getByText("Mở bản đồ 3D",{exact:true}).click();
  await expect(page.locator(".ac-geo")).toContainText("Cần WebGL");
  await expect(page.getByText("Mở bản đồ 2D ↗")).toHaveAttribute("href",/106\.71106/);
});
test("Vector scene loads, switches perspective, hides roads and POI",async({page})=>{
  await page.route("https://tiles.openfreemap.org/**",r=>{
    if(!r.request().url().includes("/styles/"))return r.fulfill({status:204});
    return r.fulfill({json:{version:8,sources:{osm:{type:"vector",tiles:["https://tiles.openfreemap.org/{z}/{x}/{y}.pbf"]}},
      layers:["building","transportation","poi"].map(id=>({id,type:"fill",source:"osm","source-layer":id}))}});
  });
  await page.goto("/projects?type=villa&estate=central-park",{waitUntil:"domcontentloaded"});
  await page.getByText("Mở bản đồ 3D",{exact:true}).click();
  if(!await page.evaluate(()=>!!document.createElement("canvas").getContext("webgl2"))){
    await expect(page.locator(".ac-geo")).toContainText("Cần WebGL");
    return;
  }
  const geo=page.locator(".ac-geo");
  await expect(geo.locator("canvas")).toBeVisible({timeout:15000});
  for(const name of ["Đường nội khu","Tiện ích"]){
    await geo.getByText(name,{exact:true}).click({timeout:17000});
    await expect(geo.getByText(name,{exact:true})).toHaveAttribute("aria-pressed","false");
  }
  await geo.getByText("Nhìn từ trên").click();
  await expect(geo.getByText("Góc nghiêng")).toBeVisible();
});

test("fallback draws only vector paths and never embeds failed raster images",async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{value:()=>null})});
  await page.route("https://tiles.openfreemap.org/**",r=>{
    if(r.request().url().endsWith("/planet"))return r.fulfill({json:{tiles:["https://tiles.openfreemap.org/v/{z}/{x}/{y}.pbf"]}});
    // A minimal vector tile with a single line, extent 4096.
    const layer=[10,14,...Buffer.from("transportation"),18,11,24,2,34,7,9,0,0,10,128,8,0,40,128,32,120,2];
    return r.fulfill({body:Buffer.from([26,layer.length,...layer])});
  });
  await page.goto("/projects?type=villa&estate=golden-river",{waitUntil:"domcontentloaded"});
  await page.getByText("Mở bản đồ 3D",{exact:true}).click();
  const map=page.getByLabel("Bản đồ khu vực 2D");
  await expect(map.locator("path[d]").first()).toHaveAttribute("d",/^M0\.00,0\.00L32\.00,0\.00/);
  await expect(map.locator("image")).toHaveCount(0);
});
