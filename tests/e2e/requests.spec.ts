import { test, expect, type Page } from "@playwright/test";

const owner = { id:"a", role:"CUSTOMER", email:"an@example.com", fullName:"Minh An", emailVerified:true };
const sample = { code:"YC-0001", key:"1dbfb86d-8e14-41ce-8afd-3dc3bc51a86b", type:"CUSTOM", status:"NEW",
  createdAt:"2026-12-20T08:18:00.000Z", subject:"Móc khóa vi mạch", quantity:2, topic:null,
  description:"Màu cam, khắc chữ BTEC ở mặt trước.", reference:"https://example.com/mau", email:"khac@example.com", name:owner.fullName };
const tracking = "/yeu-cau?ma=" + sample.code + "#khoa=" + sample.key;
const button = (p: Page, name: string) => p.getByRole("button", {name});
const my = "/yeu-cau";
async function setup(page:Page) {
  const state = { user: owner as typeof owner|null, posts: [] as Record<string, unknown>[], lose:false, count:1, reads:0 };
  await page.route("**/api/me", route => state.user
    ? route.fulfill({json:{user:state.user,expiresAt:new Date(Date.now()+3600000).toISOString()}})
    : route.fulfill({status:401,json:{}}));
  await page.route(/\/api\/(requests|messages)(\?|$)/, route => {
    const req=route.request();
    expect(req.headers()["x-account-id"]).toBe(state.user?.id);
    expect(req.url()).not.toContain(sample.key);
    if(req.method()==="POST"){
      const fields=req.postDataJSON();
      state.posts.push(fields);
      if(state.lose) return route.abort();
      return route.fulfill({status:201,json:{ticket:{...sample,...fields,code:fields.type==="SUPPORT"?"HT-0002":sample.code}}});
    }
    state.reads++;
    const params=new URL(req.url()).searchParams;
    if(params.has("code")){
      if(state.user?.id!==owner.id || req.headers()["x-tracking-key"]!==sample.key || params.get("code")!==sample.code)
        return route.fulfill({status:404,json:{error:"Không tìm thấy yêu cầu."}});
      return route.fulfill({json:{ticket:{...sample, version:1, updatedAt:sample.createdAt}, messages:[], hasOlder:false}});
    }
    const total=state.user?.id===owner.id?state.count:0;
    const current=Number(params.get("page"));
    return route.fulfill({json:{tickets:total?[{...sample,subject:current===2?"Mẫu khác":sample.subject}]:[],page:current,pageSize:5,total}});
  });
  return state;
}

async function fits(page: Page){
  for(const width of [320,390,768,1366]){
    await page.setViewportSize({width,height:850});
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
}

test("Đặt riêng, chặn lỗi, giữ dữ liệu khi mất phản hồi, dùng lại mã và xem chi tiết",async({page})=>{
  const state=await setup(page);
  await page.goto("/dat-lam-rieng");
  await expect(page.getByLabel("Họ và tên")).toHaveValue(sample.name);
  await fits(page);
  await page.getByLabel("Tên sản phẩm").fill(sample.subject);
  await page.getByLabel("Email liên hệ").fill(sample.email);
  await page.getByLabel("Mô tả yêu cầu").fill(sample.description);
  const quantity=page.getByRole("spinbutton");
  await quantity.fill("1000");
  await button(page,"Gửi yêu cầu").click();
  expect(state.posts).toHaveLength(0);
  await quantity.fill("1");
  await button(page,"Tăng số lượng").click();
  await expect(quantity).toHaveValue("2");
  await page.getByLabel(/Liên kết mẫu/).fill("ftp://example.org/b");
  await button(page,"Gửi yêu cầu").click();
  expect(state.posts).toHaveLength(0);
  await page.getByLabel(/Liên kết mẫu/).fill(sample.reference);
  state.lose=true;
  await button(page,"Gửi yêu cầu").dblclick();
  await expect(page.getByRole("alert")).toBeVisible();
  expect(state.posts).toHaveLength(1);
  await expect(page.getByLabel("Mô tả yêu cầu")).toHaveValue(sample.description);
  state.lose=false;
  await button(page,"Thử gửi lại").click();
  await expect(page.getByRole("heading",{name:/Đã nhận yêu cầu/})).toBeVisible();
  expect(state.posts).toHaveLength(2);
  expect(state.posts[1]).toEqual(state.posts[0]);
  expect(state.posts[0]).toMatchObject({type:"CUSTOM",quantity:2,email:sample.email,reference:sample.reference,requestId:expect.any(String)});
  await expect(page.getByText(sample.code)).toBeVisible();
  await fits(page);
  await page.getByRole("link",{name:/Theo dõi yêu cầu/}).click();
  await expect(page).toHaveURL(tracking);
  await expect(page.locator("main")).toContainText(sample.description);
  await expect(page.locator('main a[href="https://example.com/mau"]')).toHaveAttribute("rel",/noreferrer/);
  await page.getByRole("link",{name:"Về đầu trang"}).click();
  await expect(page).toHaveURL(tracking);
  await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{value:undefined}));
  await button(page,"Sao chép liên kết").click();
  await expect(page.getByLabel("Liên kết theo dõi")).toHaveValue(page.url());
  await fits(page);
});

test("Bốn hướng dẫn đổi chủ đề, giữ mô tả và gửi phiếu hỗ trợ", async({page})=>{
  const state=await setup(page);
  await page.setViewportSize({width:1366,height:850});
  await page.goto("/ho-tro-ky-thuat");
  await page.getByLabel("Mô tả").fill("Mình đang thử ESP32.");
  for(const topic of ["Tìm hiểu điện tử","Đồ án và sản phẩm","Thông tin và giá sản phẩm","Bài thực hành môn học"]){
    await button(page,topic).click();
    await expect(page.getByLabel("Chủ đề")).toHaveValue(topic);
  }
  await expect(page.getByText("Cách mô tả lỗi")).toBeVisible();
  await page.getByLabel("Tiêu đề").fill("LED không sáng");
  await fits(page);
  await page.setViewportSize({width:390,height:850});
  await button(page,"Hướng dẫn nhanh").click();
  await expect(button(page,"Bài thực hành môn học")).toBeVisible();
  await button(page,"Gửi phiếu").click();
  await expect(page.getByText("HT-0002")).toBeVisible();
  expect(state.posts[0]).toMatchObject({type:"SUPPORT",topic:"Bài thực hành môn học",description:"Mình đang thử ESP32.",quantity:null});
});

test("Từ tài khoản vào danh sách cá nhân, phân trang, làm mới và liên kết của người khác", async({page})=>{
  const state=await setup(page);
  state.count=6;
  await page.goto("/tai-khoan");
  await page.locator('main a[href="/yeu-cau"]').click();
  await expect(page.getByText(sample.subject)).toBeVisible();
  await fits(page);
  await button(page,"Trang sau").click();
  await expect(page.getByText("Mẫu khác")).toBeVisible();
  await button(page,"Làm mới").click();
  await expect.poll(()=>state.reads).toBe(3);
  await expect(page.getByText("Mẫu khác")).toBeVisible();
  state.user={...owner,id:"b",email:"b@example.test"};
  await page.goto(my);
  await expect(page.locator("main")).toContainText("Bạn chưa có yêu cầu nào");
  await page.goto(tracking);
  await expect(page.locator("main")).toContainText("Không thể mở phiếu");
  await expect(page.locator("body")).not.toContainText(sample.subject);
  await expect(page.locator("body")).not.toContainText(sample.code);
  await fits(page);
});

test("Guest đăng nhập OTP trở lại đúng query và hash, đổi tài khoản không còn nội dung",async({page})=>{
  const state=await setup(page);
  state.user=null;
  await page.route("**/api/auth-otp-send",r=>r.fulfill({status:202,json:{}}));
  await page.route("**/api/auth",r=>{state.user=owner;return r.fulfill({json:{ok:true}});});
  await page.goto(tracking);
  await expect(page.getByRole("heading",{name:"Đăng nhập"})).toBeVisible();
  expect(state.reads).toBe(0);
  await page.getByLabel("Email",{exact:true}).fill(owner.email);
  await button(page,"Gửi mã OTP").click();
  await page.getByLabel("Mã OTP",{exact:true}).fill("012345");
  await button(page,"Xác minh").click();
  await expect(page.locator("main")).toContainText(sample.subject);
  expect(page.url()).toBe("http://localhost:5173"+tracking);
  state.user={...owner,id:"b"};
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true})));
  await expect(page.locator("main")).toContainText("Không thể mở phiếu");
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain(sample.subject);
});

test("Liên kết sai dùng chung thông báo, không lộ mã hoặc thông tin người gửi", async({page})=>{
  await setup(page);
  for(const address of ["/yeu-cau?ma=YC-0001","/theo-doi-yeu-cau.html?ma=bad#khoa=X",tracking+"a"]){
    await page.goto(address);
    await expect(page.getByRole("alert")).toContainText("Không thể mở phiếu");
    for(const field of [owner.email,sample.subject,sample.code]) await expect(page.locator("body")).not.toContainText(field);
  }
});

test("Ẩn biểu mẫu rồi quay lại giữ bản nháp của chủ, xóa khi đổi người",async({page})=>{
  const state=await setup(page);
  const hide = (value:boolean)=> page.evaluate(hidden=>{
    Object.defineProperty(document,"hidden",{value:hidden,configurable:true});
    document.dispatchEvent(new Event("visibilitychange"));
  },value);
  await page.goto("/dat-lam-rieng");
  const field=page.getByLabel("Tên sản phẩm");
  await field.fill("Mẫu thử riêng");
  await hide(true);
  await expect(field).not.toBeVisible();
  await hide(false);
  await expect(field).toHaveValue("Mẫu thử riêng");
  await hide(true);
  state.user={...owner,id:"b",fullName:"Khách B",email:"b@example.test"};
  await hide(false);
  await expect(page.getByLabel("Họ và tên")).toHaveValue("Khách B");
  await expect(field).toHaveValue("");
});
