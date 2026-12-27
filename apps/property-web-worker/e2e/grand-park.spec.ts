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
