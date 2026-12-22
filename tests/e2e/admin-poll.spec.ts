import { test, expect, type Page } from "@playwright/test";
import type { AdminChange } from "../../shared/changes";

const orders = [
  ["DH-0012","Nguyễn Minh An","PENDING",230000,"delivery","15:18"],
  ["DH-0011","Lê Ngọc Vy","CONFIRMED",160000,"pickup","14:35"],
  ["DH-0010","Trần Gia Huy","PENDING",95000,"delivery","13:20"],
  ["DH-0009","Phạm Minh Khoa","COMPLETED",320000,"pickup","10:45"],
].map(([code,name,status,total,method,time]) => ({code,name,status,total,method,createdAt:"2026-12-20T"+time+":00+07:00"}));
const tickets = [
  ["HT-0003","Robot mini vỏ xám","SUPPORT","NEW","15:38"],
  ["HT-0002","LED không sáng","SUPPORT","IN_PROGRESS","15:35"],
  ["YC-0001","Móc khóa vi mạch","CUSTOM","COMPLETED","14:20"],
].map(([code,subject,type,status,time])=>({code,subject,type,status,updatedAt:"2026-12-20T"+time+":00+07:00"}));

async function open(page:Page, path:string, role = "ADMIN") {
  const state = { role, feed: [] as number[], reads: 0, error:0, listError:0, changes:[] as AdminChange[], hold:Promise.resolve() };
  const time = path === "/admin/phieu" ? "15:39" : "15:20";
  await page.clock.install({time:new Date("2026-12-20T"+time+":00+07:00")});
  await page.route("**/api/**",async route=>{
    const req=route.request(), url=new URL(req.url());
    const json=(data:unknown,status=200)=>route.fulfill({json:data,status});
    if(url.pathname==="/api/me") return json({
      user:{id:"actor",role:state.role,fullName:"Minh An",email:"an@example.test",emailVerified:true},
      expiresAt:"2026-12-20T18:20:00+07:00",
    });
    if(url.pathname==="/api/requests") return json({tickets:[],page:1,total:0,pageSize:5});
    expect(req.headers()["x-account-id"]).toBe("actor");
    const cursor = state.changes.length;
    if(url.pathname==="/api/admin-changes"){
      const after=Number(url.searchParams.get("after"));
      state.feed.push(after);
      await state.hold;
      if(state.error) return json({},state.error);
      return json({cursor,changes:state.changes.slice(after,cursor),more:false});
    }
    state.reads++;
    if(state.listError) return json({},state.listError);
    if(url.pathname==="/api/admin-orders"){
      return json({cursor,orders,total:12,page:1,pageSize:4});
    }
    const rows=tickets.filter(row=>!state.changes.some(e=>e.kind==="delete"&&e.code===row.code)
      &&(row.code!=="HT-0003"||cursor>0));
    return json({cursor,tickets:rows,total:rows.length,page:1,pageSize:10});
  });
  await page.goto(path);
  return state;
}

const button=(page:Page,name:string)=>page.getByRole("button",{name,exact:true});
async function capture(page:Page,n:number){
  for(const width of [320,390,768,1366]){
    await page.setViewportSize({width,height:width===1366?990:880});
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    const refresh = button(page,"Làm mới");
    const bell = page.getByRole("button",{name:/^(Bật |Tắt )?thông báo$/i});
    const [r,b] = await Promise.all([refresh.boundingBox(),bell.boundingBox()]);
    expect(Math.abs(r!.y-b!.y)).toBeLessThan(3);
    expect(r!.height).toBeGreaterThanOrEqual(44);
    expect(b!.height).toBeGreaterThanOrEqual(44);
    if(process.env.BTEC_POLL_SHOTS){
      await page.mouse.move(0,0);
      await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
      await page.screenshot({path:process.env.BTEC_POLL_SHOTS+"/ui-"+n+"-"+width+".png",fullPage:true});
    }
  }
}

async function visibility(page:Page, hidden:boolean) {
  await page.evaluate(value=>{
    Object.defineProperty(document,"hidden",{configurable:true,value});
    document.dispatchEvent(new Event("visibilitychange"));
  },hidden);
}

test("Đơn hàng: khi không đổi chỉ đọc mốc, bấm tay giữ bộ lọc và đặt lại chu kỳ",async({page,context})=>{
  const s=await open(page,"/admin/don-hang");
  await expect(page.getByText("Trực tuyến",{exact:false})).toBeVisible();
  await expect(page.locator("main")).toContainText("Mỗi 60 giây");
  await capture(page,1);
  await page.clock.fastForward(54000);
  expect(s.feed).toEqual([]);
  await page.clock.fastForward(7000);
  await expect.poll(()=>s.feed).toEqual([0]);
  expect(s.reads).toBe(1);
  await button(page,"Chờ xác nhận").click();
  await expect.poll(()=>s.reads).toBe(2);
  await page.clock.fastForward(40000);
  const start=s.feed.length;
  s.changes.push({id:1,kind:"order",code:"DH-0012"});
  await button(page,"Làm mới").click();
  await expect(page.getByText("1 đơn hàng mới",{exact:true})).toBeVisible();
  await page.clock.fastForward(40000);
  expect(s.feed.length).toBe(start+1);
  await page.clock.fastForward(21000);
  await expect.poll(()=>s.feed.at(-1)).toBe(1);
  expect(s.reads).toBe(3);
  await context.setOffline(true);
  await expect(page.getByText("Mất kết nối mạng",{exact:true})).toBeVisible();
  await expect(page.locator("main")).not.toContainText("Nguyễn Minh An");
  await expect(button(page,"Làm mới")).toBeDisabled();
  await capture(page,5);
  await page.clock.fastForward(120000);
  expect(s.feed.length).toBe(start+2);
  s.changes.push({id:2,kind:"order-status",code:"DH-0012"});
  await context.setOffline(false);
  await expect(page.locator("main")).toContainText("Nguyễn Minh An");
  expect(s.feed.length).toBe(start+3);
  expect(s.reads).toBe(4);
  await expect(button(page,"Chờ xác nhận")).toHaveAttribute("aria-pressed","true");
});

test("Phó Admin: bù sau lỗi, chỉ báo một lần và gỡ phiếu đã xóa",async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window, "Notification", {value: class {
    static permission="granted";
    static async requestPermission(){return "granted";}
  }}));
  const s=await open(page,"/admin/phieu","SUB_ADMIN");
  await expect(page.getByText("2 phiếu",{exact:true})).toBeVisible();
  await button(page,"Bật thông báo").click();
  await button(page,"Tiếp tục").click();
  await expect(button(page,"Tắt thông báo")).toBeVisible();
  s.changes.push({id:1,kind:"ticket",code:"HT-0003"},{id:2,kind:"message",code:"HT-0002"});
  s.listError=503;
  await page.clock.fastForward(61000);
  await expect(page.getByRole("alert")).toContainText("Chưa thể cập nhật phiếu");
  await expect(page.locator("main")).not.toContainText("1 tin nhắn mới");
  s.listError=0;
  await button(page,"Thử lại").click();
  await expect(page.getByText("1 phiếu mới · 1 tin nhắn mới",{exact:true})).toBeVisible();
  expect(s.feed).toEqual([0,0]);
  await expect(page.getByText("Robot mini vỏ xám")).toBeVisible();
  await expect(page.getByLabel("Vừa cập nhật")).toHaveCount(2);
  await capture(page,2);
  await button(page,"Đóng thông báo").click();
  await page.clock.fastForward(61000);
  await expect.poll(()=>s.feed.at(-1)).toBe(2);
  await expect(page.locator("main")).not.toContainText("1 tin nhắn mới");
  s.changes.push({id:3,kind:"delete",code:"HT-0003"});
  await page.clock.fastForward(61000);
  await expect(page.getByText("Robot mini vỏ xám")).toHaveCount(0);
  await page.getByLabel("Loại phiếu").selectOption("SUPPORT");
  await page.getByLabel("Trạng thái").selectOption("IN_PROGRESS");
  await expect(page.getByText("2 phiếu",{exact:true})).toBeVisible();
  s.error=503;
  await button(page,"Làm mới").click();
  await expect(page.getByRole("alert")).toContainText("Chưa thể cập nhật phiếu");
  await capture(page,6);
  s.error=403;
  s.role="CUSTOMER";
  await button(page,"Thử lại").click();
  await expect(page).toHaveURL(/tai-khoan/);
  await expect(page.locator("body")).not.toContainText("LED không sáng");
  const end=s.feed.length;
  await page.clock.fastForward(120000);
  expect(s.feed).toHaveLength(end);
});

test("Hai chu kỳ ẩn và mất mạng, khi quay lại chỉ bù một lần và giữ loại phiếu",async({page,context})=>{
  const s=await open(page,"/admin/phieu","SUB_ADMIN");
  await page.getByLabel("Loại phiếu").selectOption("SUPPORT");
  await expect(page.getByText("2 phiếu",{exact:true})).toBeVisible();
  const start=s.feed.length;
  const before=s.reads;
  await visibility(page,true);
  await context.setOffline(true);
  await page.clock.fastForward(120000);
  expect(s.feed).toHaveLength(start);
  expect(s.reads).toBe(before);
  s.changes.push({id:1,kind:"ticket",code:"HT-0003"});
  await context.setOffline(false);
  await visibility(page,false);
  await expect(page.getByText("1 phiếu mới",{exact:true})).toBeVisible();
  await expect(page.getByLabel("Loại phiếu")).toHaveValue("SUPPORT");
  expect(s.feed).toHaveLength(start+1);
  expect(s.reads).toBe(before+1);
});

test("Customer theo dõi phiếu không có chuông hay API quản trị",async({page})=>{
  const s=await open(page,"/yeu-cau","CUSTOMER");
  await expect(page.getByText("Bạn chưa có yêu cầu nào.")).toBeVisible();
  await page.clock.fastForward(121000);
  expect(s.feed).toEqual([]);
  expect(s.reads).toBe(0);
  await expect(button(page,"Bật thông báo")).toHaveCount(0);
});
