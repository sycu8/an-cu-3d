import { expect,test } from "@playwright/test";

const base="/projects/vinhomes-grand-park";
for (const width of [360,1280]){
  test("Grand Park floor, SVG, GPU fallback, comparison and cash flow at "+width, async({page})=>{
    await page.setViewportSize({width,height:850});
    await page.addInitScript(()=>{Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{value:()=>null});});
    await page.goto(base+"/3d",{waitUntil:"domcontentloaded"});
    const root=page.locator(".gp");
    const click=(name:string)=>root.getByRole("button",{name,exact:true}).click();
    await click("Chọn tòa S1.01 · Tầng 3");
    await click("CH-04");
    await click("Mở mặt bằng CH-04");
    await expect(root.locator(".gp-board svg")).toBeVisible();
    await click("PN 1");
    await click("Xem 3D");
    await expect(root.getByText(/Thiết bị chưa hiển thị/)).toBeVisible();
    await expect(root.getByRole("button",{name:"PN 1"})).toHaveAttribute("aria-pressed","true");
    await page.reload({waitUntil:"domcontentloaded"});
    await expect(root.locator("h1")).toContainText("CH-04");
    await click("Phân tích");
    await root.getByLabel("Giá mua").fill("3000");
    await root.getByLabel("Giá thuê mỗi tháng").fill("10");
    await expect(root.getByText(/120 triệu đồng\/năm sau/)).toBeVisible();
    await click("Thêm vào so sánh · 0/3");
    await root.getByLabel("Mã căn").selectOption("CH-06");
    await expect(root.getByLabel("Giá mua")).toHaveValue("");
    await click("Thêm vào so sánh · 1/3");
    await click("So sánh (2)");
    await expect(root.locator("article")).toHaveCount(2);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.goto(base+"/apartments/3br?view=2d",{waitUntil:"domcontentloaded"});
    await expect(root.locator("h1")).toContainText("CH-06");
    await page.goto(base+"/3d?floor=99&unit=CH-09",{waitUntil:"domcontentloaded"});
    await expect(page.getByText("Không tìm thấy căn theo lựa chọn này")).toBeVisible();
  });
}

test("Grand Park · project entry, tower controls and 3D viewer",async({page})=>{
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base,{waitUntil:"domcontentloaded"});
  await page.getByRole("link",{name:"Khám phá toàn khu",exact:true}).click();
  const root=page.locator(".gp");
  await root.getByRole("button",{name:"The Origami"}).click();
  await expect(root.getByRole("button",{name:"Chọn tòa S6.01 · Tầng 3"})).toBeVisible();
  await root.getByRole("button",{name:"Mô hình tòa S1.01"}).click();
  await root.getByRole("slider").fill("145");
  await root.getByLabel("Mã căn").selectOption("CH-06");
  await root.getByRole("button",{name:"Xem 3D"}).click();
  if(await page.evaluate(()=>Boolean(document.createElement("canvas").getContext("webgl2")))){
    const canvas=root.locator(".viewer-canvas-wrap canvas");
    await expect(canvas).toBeVisible({timeout:15000});
    await root.getByLabel("Góc nhìn").selectOption("perspective");
    await root.getByLabel("Ánh sáng").selectOption("evening");
    await root.getByLabel("Góc nhìn").selectOption("walk");
    await expect(root.getByRole("button",{name:"Đi tới",exact:true})).toBeVisible();
    await root.getByLabel("Góc nhìn").selectOption("perspective");
    await root.getByRole("button",{name:"Tường"}).click();
    await expect(canvas).toBeVisible();
    console.log("Grand Park WebGL2 canvas mounted");
  } else {
    await expect(root.locator(".gp-board svg")).toBeVisible();
    console.log("Grand Park SVG fallback on native browser");
  }
  await root.getByRole("button",{name:"Xem 2D"}).click();
  await expect(root.getByRole("button",{name:"PN 3"})).toBeVisible();
  expect(errors).toEqual([]);
});

test("Grand Park · measurements, room link, mirrored unit, feature switch",async({page})=>{
  await page.setViewportSize({width:360,height:850});
  await page.goto(base+"/3d?floor=8&unit=CH-04&view=analysis",{waitUntil:"domcontentloaded"});
  const root=page.locator(".gp");
  const click=(name:string)=>root.getByRole("button",{name,exact:true}).click();
  for(const [label,num] of [["Rộng món đồ","160"],["Sâu món đồ","200"],["Rộng chỗ đặt","168"],["Sâu chỗ đặt","240"],["Lối đi phía trước","50"]]){
    await root.getByLabel(label).fill(num);
  }
  await expect(root.getByText(/chiều sâu thiếu 10 cm/)).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await click("Xem PN 1 trên sơ đồ");
  await expect(root.getByRole("button",{name:"PN 1"})).toHaveAttribute("aria-pressed","true");
  await click("Phân tích");
  await expect(root.getByLabel("Rộng món đồ")).toHaveValue("160");
  await root.getByLabel("Mã căn").selectOption("CH-08");
  await expect(root.locator("h1")).toContainText("CH-08");
  await expect(root.getByLabel("Rộng món đồ")).toHaveValue("");
  await root.getByLabel("Mã căn").selectOption("CH-04");
  await expect(root.locator("h1")).toContainText("CH-04");
  await expect(root.getByLabel("Rộng món đồ")).toHaveValue("160");
  await page.route("**/api/grand-park/config",route=>route.fulfill({json:{enabled:false}}));
  await page.reload({waitUntil:"domcontentloaded"});
  await expect(page.getByText(/Trình xem căn hộ đang được bảo trì/)).toBeVisible();
  await expect(root).toHaveCount(0);
});

test("Grand Park · 17 towers, same stack across buildings, constrained advisor",async({page})=>{
  await page.setViewportSize({width:360,height:820});
  await page.goto(base+"/3d?tower=S1.02&floor=20&unit=CH-01&view=floor",{waitUntil:"domcontentloaded"});
  const root=page.locator(".gp");
  const click=(name:string)=>root.getByRole("button",{name,exact:true}).click();
  await expect(root.getByText("16 căn trên tầng 20")).toBeVisible();
  await expect(root.getByRole("button",{name:"CH-06",exact:true})).toHaveCount(0);
  await click("Thêm vào so sánh · 0/3");
  await root.getByLabel("Tòa nhà",{exact:true}).selectOption("S5.01");
  await expect(root.getByText("23 căn trên tầng 20")).toBeVisible();
  await click("Thêm vào so sánh · 1/3");
  await click("So sánh (2)");
  await expect(root.locator("article")).toHaveCount(2);
  await expect(root.locator("article").first()).toContainText("S1.02");
  await expect(root.locator("article").last()).toContainText("S5.01");
  await click("Tư vấn AI");
  await root.getByLabel("Ngân sách (triệu đồng)").fill("3000");
  await root.getByLabel("Đơn giá giả định").fill("50");
  await page.route("**/api/grand-park/advisor",async route=>{
    expect(route.request().postData()).not.toContain("3000");
    await route.fulfill({json:{choice:{pick:0,check:"storage"}}});
  });
  await click("Nhờ AI chọn trong danh sách");
  await expect(root.getByText(/AI gợi ý xem/)).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await click("Xem căn được gợi ý");
  await expect(root.locator(".gp-board svg")).toBeVisible();
});

for(const width of [360,1280]){
  test("New home, estate comparison, traced plan and personal price log "+width,async({page})=>{
    await page.clock.setFixedTime(new Date("2026-12-27T04:00:00Z"));
    await page.setViewportSize({width,height:850});
    await page.goto("/",{waitUntil:"domcontentloaded"});
    await expect(page.locator(".ac-panorama img")).toBeVisible();
    const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await fits();
    await page.locator(".ac-start").getByRole("link",{name:/Biệt thự/}).click();
    await page.getByLabel("Khu vực thấp tầng").selectOption("TP.HCM");
    const cards=page.locator(".ac-list article");
    await expect(cards).toHaveCount(4);
    for(const i of [0,1])await cards.nth(i).getByText("+ So sánh").click();
    await expect(page.locator(".ac-compare")).toContainText("2/3");
    await fits();
    await page.getByRole("link",{name:"Nhà phố",exact:true}).click();
    await page.getByLabel("Tìm dự án thấp tầng").fill("manhattan");
    await expect(cards).toHaveCount(1);
    await page.getByText("Xem chi tiết →",{exact:true}).click();
    await page.getByText("Xem toàn khu →",{exact:true}).click();
    const root=page.locator(".gp");
    await root.getByRole("button",{name:"The Origami",exact:true}).click();
    await root.getByRole("button",{name:"S6.03",exact:true}).click();
    await root.getByText("Chọn tòa S6.03 · Tầng 3",{exact:true}).click();
    await root.getByText("Mở mặt bằng CH-01",{exact:true}).click();
    await expect(root.getByText(/Lô gia chính · khoảng Tây Bắc/)).toBeVisible();
    await root.getByRole("button",{name:"Phân tích",exact:true}).click();
    await root.getByText("Thử với hai mức giá rao").click();
    await expect(root.getByLabel("Giá mua",{exact:true})).toHaveValue("1600");
    await root.locator(".ac-market summary").last().click();
    await root.getByLabel("Nguồn báo giá").fill("Khảo sát A");
    await root.getByText("Lưu mốc giá",{exact:true}).click();
    await expect(root.getByText(/Lịch sử giá căn này \(1\)/)).toBeVisible();
    await fits();
    await root.getByLabel("Tòa nhà",{exact:true}).selectOption("BE2");
    await root.getByRole("button",{name:"Phân tích",exact:true}).click();
    await expect(root.getByText(/Lịch sử giá căn này \(0\)/)).toBeVisible();
  });
}
