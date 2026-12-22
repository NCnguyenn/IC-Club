import { test, expect, type Page } from "@playwright/test";
import type { TicketStatus, ThreadMessage } from "../../shared/requests";

const account = {id:"owner", role:"CUSTOMER", email:"an@example.com", fullName:"Minh An", emailVerified:true};
const key = "11223344-1122-4455-aabb-123456789012";
const path = "/admin/phieu";
const mine = (code = "HT-0002") => "/yeu-cau?ma=" + code + "#khoa=" + key;
const button = (page:Page, name:string) => page.getByRole("button",{name,exact:true});
const time = (hm:string) => "2026-12-20T" + hm + ":00+07:00";
const rows = [
  {code:"HT-0003",subject:"Robot mini vỏ xám",type:"SUPPORT",status:"NEW",updatedAt:time("15:38")},
  {code:"HT-0002",subject:"LED không sáng",type:"SUPPORT",status:"IN_PROGRESS",updatedAt:time("15:35")},
  {code:"YC-0001",subject:"Móc khóa vi mạch",type:"CUSTOM",status:"COMPLETED",updatedAt:time("14:20")},
];

async function setup(page: Page, role="CUSTOMER") {
  const state = {
    user:{...account,role}, deny:false, missing:false, lost:false, stale:false, older:false, version:1,
    reads:0, writes:[] as {body:string;requestId:string}[], deletes:[] as number[], status:"" as TicketStatus | "",
    filters:[] as URLSearchParams[], extra:[] as ThreadMessage[],
  };
  await page.route("**/api/me",r=>r.fulfill({json:{user:state.user,expiresAt:new Date(Date.now()+3600000).toISOString()}}));
  await page.route("**/api/admin-changes?**",route=>route.fulfill({json:{cursor:0,changes:[],more:false}}));
  await page.route(/\/api\/(messages|admin-requests|requests)(\?|$)/,route=>{
    const req=route.request();
    const url = new URL(req.url());
    const staff=url.pathname.endsWith("admin-requests") || url.searchParams.get("admin")==="1";
    expect(req.headers()["x-account-id"]).toBe(state.user.id);
    expect(req.url()).not.toContain(key);
    const fail=(status:number)=>route.fulfill({status,json:{error:"Thông báo chung."}});
    if(state.deny)return fail(403);
    const method=req.method();
    const body=method==="GET"?null:req.postDataJSON();
    const code=url.searchParams.get("code") ?? body?.code;
    if(!code){
      state.filters.push(url.searchParams);
      const tickets=rows.filter(row=>(!url.searchParams.has("type")||url.searchParams.get("type")===row.type)
        &&(!url.searchParams.has("status")||url.searchParams.get("status")===row.status))
        .map(row=>({...row,key,createdAt:row.updatedAt}));
      return route.fulfill({json:{tickets,total:tickets.length,page:1,pageSize:10,...(staff ? {cursor:0} : {})}});
    }
    if(staff)expect(req.headers()["x-tracking-key"]).toBeUndefined();
    else expect(req.headers()["x-tracking-key"]).toBe(key);
    if(state.missing)return fail(404);
    const row=rows.find(r=>r.code===code)!;
    const custom=row.type==="CUSTOM";
    const robot=code==="HT-0003";
    if(method==="GET")state.reads++;
    if(method==="DELETE"){
      state.deletes.push(body.version);
      if(state.stale){state.version++;return fail(409)}
      state.missing=true;
      return route.fulfill({json:{ok:true}});
    }
    if(method==="PATCH"){
      expect(body.version).toBe(state.version);
      state.status=body.status;
      state.version++;
    }
    if(method==="POST"){
      state.writes.push(body);
      expect(Object.keys(body).sort()).toEqual(["body","requestId"]);
      if(!state.extra.length){
        state.status="IN_PROGRESS";
        state.extra.push({id:10,body:body.body,createdAt:time("15:39"),staff});
        state.version++;
      }
      if(state.lost)return route.abort();
    }
    const ticket={...row,status:state.status||row.status,version:state.version,createdAt:time(robot?"15:38":"15:26"),
      name:account.fullName,email:account.email,quantity:custom?2:null,reference:custom?"https://example.com/mau":"",
      topic:custom?null:robot?"Thông tin và giá sản phẩm":"Bài thực hành môn học",
      description:custom?"Khắc chữ BTEC ở mặt trước.":robot?"Mình muốn hỏi giá và thời gian nhận robot.":"Mình đã nối mạch nhưng LED không sáng."};
    const before=url.searchParams.get("before");
    const messages=before ? [{id:1,staff:false,body:"Tin đầu tiên",createdAt:time("13:01")}] : [
      ...(robot?[]:custom?[{id:3,staff:true,body:"CLB đã gửi mẫu cho bạn.",createdAt:time("14:20")}]:[
        {id:3,staff:true,body:"Bạn thử kiểm tra chiều của đèn LED nhé.",createdAt:time("15:32")},
        {id:4,staff:false,body:"Mình đảo chân LED thì đèn đã sáng.",createdAt:time("15:35")},
      ]),...state.extra];
    return route.fulfill({json:{ticket,messages,hasOlder:!before&&state.older}});
  });
  return state;
}

async function capture(page:Page, n:number){
  const dir=process.env.BTEC_THREAD_SHOTS;
  for(const width of [320,390,768,1366]){
    await page.setViewportSize({width,height:width===1366?990:880});
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    if(dir){
      await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
      await page.screenshot({path:dir+"/ui-"+n+"-"+width+".png",fullPage:n!==6});
    }
    if ((n===2 || n===3) && width<=390) {
      const info=await page.locator(".rq-summary").boundingBox();
      const conversation=await page.locator(".rq-conversation").boundingBox();
      expect(info!.y).toBeLessThan(conversation!.y);
    }
  }
}

async function hide(page:Page,value:boolean){
  await page.evaluate(hidden=>{
    Object.defineProperty(document,"hidden",{configurable:true,value:hidden});
    document.dispatchEvent(new Event("visibilitychange"));
  },value);
}

test("Ba trạng thái, liên kết riêng, lịch sử cũ và làm mới thủ công",async({page})=>{
  const s=await setup(page);
  await page.goto("/yeu-cau");
  const main=page.locator("main");
  await expect(main).toContainText("Đang trao đổi");
  await expect(main).toContainText("Hoàn tất");
  await capture(page,1);
  await page.getByText("LED không sáng",{exact:true}).click();
  await expect(main).toContainText("Mình đảo chân LED");
  await capture(page,2);
  await expect(button(page,"Xóa phiếu")).toHaveCount(0);
  s.older=true;
  await button(page,"Làm mới").click();
  await button(page,"Xem tin trước").click();
  await expect(main).toContainText("Tin đầu tiên");
  await expect(main).toContainText("Mình đảo chân LED");
  await expect(button(page,"Xem tin trước")).toHaveCount(0);
  await page.clock.install();
  const count=s.reads;
  await page.clock.fastForward(61000);
  expect(s.reads).toBe(count);
});

test("Mở lại phiếu, không gửi trùng kể cả khi mất phản hồi và đổi tab",async({page})=>{
  const s=await setup(page);
  await page.goto(mine("YC-0001"));
  await expect(page.locator("main")).toContainText("Gửi tin mới để mở lại");
  const field=page.getByRole("textbox",{name:"Tin nhắn"});
  const draft="Mình muốn đổi màu dây sang cam.";
  await field.fill("  ");
  await expect(button(page,"Gửi tin")).toBeDisabled();
  await field.fill(draft);
  s.lost=true;
  await button(page,"Gửi tin").click();
  await expect(button(page,"Thử gửi lại")).toBeVisible();
  await capture(page,3);
  await hide(page,true);
  await expect(field).not.toBeVisible();
  await hide(page,false);
  await expect(field).toHaveValue(draft);
  s.lost=false;
  await button(page,"Thử gửi lại").click();
  await expect(field).toHaveValue("");
  expect(s.writes).toHaveLength(2);
  expect(s.writes[1]).toEqual(s.writes[0]);
  await expect(page.getByText(draft,{exact:true})).toHaveCount(1);
  await expect(page.locator("main")).toContainText("Đang trao đổi");
});

test("Khung quản trị phiếu giữ bộ lọc, thu gọn thông tin và bảo vệ thao tác xóa", async ({page})=>{
  await setup(page,"SUB_ADMIN");
  await page.goto(path);
  const current=page.getByRole("navigation",{name:"Quản lý",exact:true}).getByRole("link",{name:"Quản lý phiếu"});
  await expect(current).toHaveAttribute("aria-current","page");
  await expect(page.locator('a[href="/admin/khach-hang"]')).toHaveCount(0);
  await page.getByLabel("Loại phiếu").selectOption("CUSTOM");
  await page.getByLabel("Trạng thái").selectOption("NEW");
  await button(page,"Bỏ bộ lọc").click();
  await expect(page.getByText("3 phiếu",{exact:true})).toBeVisible();
  await page.getByText(rows[1].subject,{exact:true}).click();
  await expect(page.getByRole("heading",{name:rows[1].subject})).toBeVisible();
  const log=page.getByRole("log");
  const email=page.getByText(account.email,{exact:true});
  await expect(email).toBeVisible();
  expect((await log.boundingBox())!.x).toBeLessThan((await email.boundingBox())!.x);
  await page.setViewportSize({width:390,height:844});
  await expect(email).not.toBeVisible();
  await page.getByText("Thông tin và trạng thái",{exact:true}).click();
  await expect(email).toBeVisible();
  await page.setViewportSize({width:768,height:1024});
  expect((await page.getByLabel("Trạng thái",{exact:true}).boundingBox())!.x).toBeGreaterThan((await email.boundingBox())!.x);
  await page.setViewportSize({width:390,height:844});
  await expect(button(page,"Xóa phiếu")).toHaveCount(0);
  await page.getByRole("textbox",{name:"Tin nhắn"}).fill("Cảm ơn");
  await expect(page.getByText("6 / 1.600")).toBeVisible();
  const counter = await page.getByText("6 / 1.600").boundingBox();
  const send = await button(page,"Gửi phản hồi").boundingBox();
  expect(counter!.y).toBeGreaterThanOrEqual(send!.y);
  expect(counter!.y + counter!.height).toBeLessThanOrEqual(send!.y + send!.height);
  await button(page,"Mở menu").click();
  await expect(current).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("textbox")).toHaveValue("Cảm ơn");
});

test("Phó Admin lọc, trả lời, đổi trạng thái và bị thu hồi quyền",async({page})=>{
  const s=await setup(page,"SUB_ADMIN");
  await page.goto("/tai-khoan");
  await page.locator('main a[href="/admin/phieu"]').click();
  await expect(page.getByText("3 phiếu",{exact:true})).toBeVisible();
  await capture(page,4);
  await page.getByLabel("Loại phiếu").selectOption("SUPPORT");
  await expect(page.getByText("2 phiếu",{exact:true})).toBeVisible();
  await page.getByLabel("Trạng thái").selectOption("NEW");
  await expect(page.getByText("1 phiếu",{exact:true})).toBeVisible();
  expect(s.filters.at(-1)?.get("type")).toBe("SUPPORT");
  await page.getByText("Robot mini vỏ xám",{exact:true}).click();
  const field=page.getByRole("textbox",{name:"Tin nhắn"});
  await field.fill("Bạn cần nhận robot vào ngày nào?");
  await capture(page,5);
  await expect(button(page,"Xóa phiếu")).toHaveCount(0);
  await button(page,"Gửi phản hồi").click();
  await expect(field).toHaveValue("");
  await expect(page.getByLabel("Trạng thái")).toHaveValue("IN_PROGRESS");
  await page.getByLabel("Trạng thái").selectOption("COMPLETED");
  await button(page,"Cập nhật trạng thái").click();
  await expect(page.locator(".rq-heading")).toContainText("Hoàn tất");
  s.deny=true;
  s.user.role="CUSTOMER";
  await button(page,"Làm mới").click();
  await expect(page).toHaveURL(/tai-khoan/);
  await expect(page.locator("body")).not.toContainText("Robot mini");
  await expect(field).toHaveCount(0);
  await page.goto(path);
  await expect(page).toHaveURL(/tai-khoan/);
});

test("Xóa đúng mã, hủy, xung đột phiên bản rồi xác nhận lại",async({page})=>{
  const s=await setup(page,"ADMIN");
  await page.goto(path+"?ma=HT-0003");
  const dialog=page.getByRole("dialog");
  const remove=page.locator("main").getByRole("button",{name:"Xóa phiếu",exact:true}).first();
  await remove.click();
  await expect(dialog).toContainText("Xóa phiếu HT-0003?");
  await expect(dialog.getByRole("button",{name:"Hủy"})).toBeFocused();
  await page.setViewportSize({width:390,height:844});
  await expect(dialog.getByRole("heading",{name:"Xóa phiếu HT-0003?"})).toBeVisible();
  await capture(page,6);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await remove.click();
  await button(page,"Hủy").click();
  expect(s.deletes).toHaveLength(0);
  s.stale=true;
  await remove.click();
  await dialog.getByRole("button",{name:"Xóa phiếu"}).click();
  await expect(page.getByRole("alert")).toContainText("đã thay đổi");
  await expect(dialog).toHaveCount(0);
  s.stale=false;
  await remove.click();
  await dialog.getByRole("button",{name:"Xóa phiếu"}).click();
  await expect(page.locator("main")).toContainText("Không thể mở phiếu");
  expect(s.deletes).toEqual([1,2]);
  await expect(page.locator("body")).not.toContainText("Robot mini");
});

test("Chỉ quản trị đang hiện có lịch 60 giây, giữ bản nháp rồi ẩn phiếu đã xóa",async({page})=>{
  const s=await setup(page,"SUB_ADMIN");
  await page.clock.install();
  await page.goto(path+"?ma=HT-0003");
  const field=page.getByRole("textbox",{name:"Tin nhắn"});
  await field.fill("Bản nháp");
  expect(s.reads).toBe(1);
  await page.clock.fastForward(61000);
  await expect.poll(()=>s.reads).toBe(2);
  await expect(field).toHaveValue("Bản nháp");
  await hide(page,true);
  await page.clock.fastForward(61000);
  expect(s.reads).toBe(2);
  s.missing=true;
  await hide(page,false);
  await expect(page.locator("main")).toContainText("Không thể mở phiếu");
  await expect(page.locator("body")).not.toContainText("Robot mini");
  await expect(field).toHaveCount(0);
});

test("Không lộ bản nháp nếu đổi người hoặc khi gửi đến phiếu đã xóa",async({page})=>{
  const s=await setup(page);
  await page.goto(mine());
  const field=page.getByRole("textbox",{name:"Tin nhắn"});
  await field.fill("Ghi chú riêng");
  await hide(page,true);
  s.user.id="different";
  s.missing=true;
  await hide(page,false);
  await expect(page.locator("main")).toContainText("Không thể mở phiếu");
  await expect(field).toHaveCount(0);
  s.missing=false;
  s.user.id="owner";
  await page.goto(mine());
  await field.fill("Xin chào");
  s.missing=true;
  await button(page,"Gửi tin").click();
  await expect(page.locator("main")).toContainText("Không thể mở phiếu");
  await expect(page.locator("body")).not.toContainText("LED không sáng");
});

test("Không nuốt xác nhận lúc đang đồng bộ và đọc lại khi mất phản hồi xóa",async({page})=>{
  await setup(page,"ADMIN");
  await page.clock.install();
  await page.goto(path+"?ma=HT-0003");
  await button(page,"Xóa phiếu").click();
  const confirm=page.getByRole("dialog").getByRole("button",{name:"Xóa phiếu"});
  let release!:()=>void;
  const hold=new Promise<void>(resolve=>{release=resolve});
  let deleted=false;
  await page.route("**/api/messages?*",async route=>{
    if(deleted)return route.fulfill({status:404,json:{error:"Không tìm thấy yêu cầu."}});
    await hold;
    return route.fallback();
  });
  await page.route("**/api/admin-requests",route=>{
    deleted=true;
    return route.abort();
  });
  const syncing=page.waitForRequest("**/api/messages?*");
  await page.clock.fastForward(61000);
  await syncing;
  await expect(confirm).toBeDisabled();
  release();
  await expect(confirm).toBeEnabled();
  await confirm.click();
  await expect(page.getByRole("alert")).toContainText("Không thể mở phiếu");
  await expect(page.locator("body")).not.toContainText("Robot mini");
});

test("Mất phản hồi xóa thì ẩn nội dung trước khi kiểm tra lại",async({page})=>{
  await setup(page,"ADMIN");
  await page.goto(path+"?ma=HT-0003");
  await button(page,"Xóa phiếu").click();
  await page.route("**/api/admin-requests",route=>route.abort());
  await page.route("**/api/messages?*",route=>route.abort());
  await page.getByRole("dialog").getByRole("button",{name:"Xóa phiếu"}).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Robot mini");
  await expect(page.getByRole("textbox")).toHaveCount(0);
});

test("Bỏ kết quả cũ khi vừa mất mạng rồi trực tuyến lại",async({page})=>{
  await setup(page);
  await page.goto(mine());
  await page.getByRole("textbox").fill("Tin riêng");
  let release!:()=>void;
  const hold=new Promise<void>(resolve=>{release=resolve});
  let count=0;
  await page.route("**/api/messages?*",async route=>{
    if(++count===1){await hold;return route.fallback()}
    return route.fulfill({status:404,json:{error:"Không tìm thấy yêu cầu."}});
  });
  const read=page.waitForRequest("**/api/messages?*");
  await button(page,"Làm mới").click();
  await read;
  await page.evaluate(()=>{
    window.dispatchEvent(new Event("offline"));
    window.dispatchEvent(new Event("online"));
  });
  release();
  await expect(page.locator("main")).toContainText("Không thể mở phiếu");
  expect(count).toBe(2);
  await expect(page.locator("body")).not.toContainText("LED không sáng");
});

test("Thử lại cùng nội dung sau 429 phải giữ mã gửi",async({page})=>{
  const s=await setup(page);
  await page.goto(mine());
  await page.getByRole("textbox").fill("Câu hỏi");
  let id="";
  await page.route("**/api/messages?*",route=>{
    id=route.request().postDataJSON().requestId;
    return route.fulfill({status:429,json:{error:"Chờ một phút."}});
  },{times:1});
  await button(page,"Gửi tin").click();
  await expect(page.getByText("Chờ một phút.")).toBeVisible();
  await page.getByRole("button",{name:/Gửi tin|Thử gửi lại/}).click();
  await expect(page.getByRole("textbox")).toHaveValue("");
  expect(s.writes[0].requestId).toBe(id);
});
