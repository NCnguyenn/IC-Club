import { expect, test, type Page } from "@playwright/test";

const path = "/admin/tong-quan";
const name = "Nguyễn Minh Anh";

async function setup(page: Page, role: string | null) {
  const state = { role, reads:0, error:0, quoteCount:6, filters:[] as string[], empty:false };
  await page.route("**/api/**", route => {
    const req = route.request(), url = new URL(req.url());
    const send = (json: unknown, status = 200) => route.fulfill({json, status});
    const createdAt = new Date().toISOString();
    if (url.pathname === "/api/me") return state.role ? send({
      user:{id:"actor", emailVerified:true, role:state.role, fullName:name, email:"actor@example.test"},
      expiresAt:new Date(Date.now()+3600000).toISOString(),
    }) : send({},401);
    if (url.pathname === "/api/admin-changes") return send({cursor:0,changes:[],more:false});
    if (url.pathname === "/api/admin-overview") {
      state.reads++;
      expect(req.headers()["x-account-id"]).toBe("actor");
      if (state.error) return send({},state.error);
      return send(state.empty ? {cursor:0, counts:{fresh:0,waiting:0,pending:0,quotes:0},tickets:[],orders:[],products:[]} : {
        cursor:0, counts:{pending:8,fresh:5,waiting:3,quotes:state.quoteCount},
        tickets:[{code:"HT-0048",name:"Nguyễn Minh An",subject:"Kết nối ESP32",excerpt:"Chưa có tín hiệu.",updatedAt:createdAt}],
        orders:[{code:"DH-0028",method:"pickup",total:250000,createdAt}],
        products:Array.from({length:6},(_,i)=>({id:"kit-"+i,name:"Bộ kit "+i,image:null})),
      });
    }
    if (url.pathname === "/api/admin-orders" && req.method() === "GET") return send({order:{
      code:"DH-0028",name:"Minh",phone:"0000000000",method:"pickup",address:"CLB",note:"",total:250000,status:"PENDING",
      items:[{productId:"board",name:"ESP32",price:250000,quantity:1}],createdAt,
    }});
    state.filters.push(url.pathname+" "+(req.method()==="POST"?req.postDataJSON().status:url.searchParams.get("status")));
    return send({cursor:0,page:1,pageSize:5,total:0,tickets:[],orders:[],products:[],categories:[]});
  });
  return state;
}

test("Tổng quan bảo vệ đích đăng nhập và chặn khách trước khi đọc", async ({page}) => {
  const state = await setup(page, null);
  await page.goto(path);
  await expect(page.getByRole("heading",{name:"Đăng nhập"})).toBeVisible();
  expect(new URL(page.url()).searchParams.get("tiep")).toBe(path);
  state.role = "CUSTOMER";
  await page.goto(path);
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("link",{name:"Tổng quan"})).toHaveCount(0);
  expect(state.reads).toBe(0);
});

test("Tổng quan đúng vai trò và bốn chỉ số mở bộ lọc tương ứng", async ({page}) => {
  await page.setViewportSize({width:1366,height:768});
  const state = await setup(page,"ADMIN");
  for (const [label,filter] of [
    ["Đơn chờ xác nhận","/api/admin-orders PENDING"], ["Phiếu mới","/api/admin-requests NEW"],
    ["Chờ CLB trả lời","/api/admin-requests WAITING"], ["Sản phẩm cần báo giá","/api/admin-products quote"],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("link",{name:"Khách hàng"})).toBeVisible();
    await page.getByRole("link",{name:new RegExp(label)}).click();
    await expect.poll(()=>state.filters.at(-1)).toBe(filter);
  }
  await page.goto(path);
  await expect(page.getByRole("link",{name:/Kết nối ESP32/})).toHaveAttribute("href","/admin/phieu?ma=HT-0048");
  await page.getByRole("link",{name:/DH-0028/}).click();
  await expect(page.getByRole("button",{name:"Xác nhận đơn"})).toBeVisible();
  await page.getByRole("button",{name:"Danh sách đơn hàng"}).click();
  await expect(page.getByRole("button",{name:"Chờ xác nhận"})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("link",{name:"Tổng quan"}).click();
  await expect(page.getByRole("heading",{name:/Minh Anh/})).toBeVisible();
});

test("Phó Admin có menu riêng, chip và danh sách không tràn trên năm màn hình", async ({page}) => {
  await setup(page,"SUB_ADMIN");
  for (const width of [320,390,768,1366,1440]) {
    await page.setViewportSize({width,height:844});
    await page.goto(path);
    await expect(page.getByText("Kết nối ESP32")).toBeVisible();
    if (width<=1150) await page.getByRole("button",{name:"Mở menu"}).click();
    await expect(page.getByRole("link",{name:"Tổng quan"})).toHaveAttribute("aria-current","page");
    await expect(page.getByRole("link",{name:"Khách hàng"})).toHaveCount(0);
    if (width<=1150) await page.keyboard.press("Escape");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const hero = await page.locator(".dash-hero").boundingBox();
    expect(Math.round(hero!.width)).toEqual(Math.round((await page.locator("main").boundingBox())!.width));
    expect(await page.locator(".dash-chip").evaluate(node=>(node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
});

test("Dải sản phẩm chuyển được bằng bàn phím, mở đúng tên và lọc hàng cần báo giá", async ({page}) => {
  await page.setViewportSize({width:1366,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await setup(page,"ADMIN");
  await page.goto(path);
  const next = page.getByRole("button",{name:"Sản phẩm sau"});
  await next.focus();
  await page.keyboard.press("Enter");
  const product = page.getByRole("link",{name:/Bộ kit 4/});
  await expect(product).toBeInViewport({ratio:0.99});
  await product.click();
  await expect(page.getByRole("searchbox",{name:"Tìm sản phẩm"})).toHaveValue("Bộ kit 4");
  await expect(page.getByRole("combobox",{name:"Trạng thái"})).toHaveValue("quote");
});

test("Đồng bộ 60 giây cả khi chỉ có thay đổi giá, xử lý lỗi, rỗng và thu hồi quyền", async ({page}) => {
  await page.clock.install();
  const state = await setup(page,"ADMIN");
  await page.goto(path);
  await expect(page.getByText("Kết nối ESP32")).toBeVisible();
  expect(state.reads).toBe(1);
  state.quoteCount = 5;
  await page.clock.fastForward(61000);
  await expect(page.getByRole("link",{name:/Sản phẩm cần báo giá/})).toContainText("05");
  expect(state.reads).toBe(2);
  const refresh = page.getByRole("button",{name:"Làm mới"});
  state.error=503;
  await refresh.click();
  await expect(page.getByText("Kết nối ESP32")).toHaveCount(0);
  state.error=0;
  state.empty=true;
  await page.getByRole("button",{name:"Thử lại"}).click();
  await expect(page.getByText("Không có đơn chờ xác nhận.")).toBeVisible();
  state.error=403;
  state.role="CUSTOMER";
  await refresh.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("main").getByText("Phiếu cần phản hồi")).toHaveCount(0);
});
