import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";
import { seedDemo } from "../scripts/seed-demo";
import * as schema from "../server/db/schema";
import handler from "../netlify/functions/admin-products";
import shop from "../netlify/functions/products";

const client = new PGlite();
const db = drizzle(client, { schema });
const actors = { ADMIN: randomUUID(), SUB_ADMIN: randomUUID(), CUSTOMER: randomUUID() };
let role: keyof typeof actors | null = "SUB_ADMIN";
const discard = vi.fn(async () => {});
const upload = vi.fn(async (id: string) => {
  const key = "products/" + id + "/" + randomUUID();
  return {objectKey: key + ".webp", thumbKey: key + "-thumb.webp", discard};
});
vi.mock("../server/db/client", () => ({ createDbClient: () => ({db, close: async () => {}}) }));
vi.mock("../server/auth/session", () => ({
  sameOrigin: (r: Request) => r.headers.get("origin") === new URL(r.url).origin,
  currentSession: async () => role && { user: { role, id: actors[role] }, authVersion: 0,
    expiresAt: new Date(Date.now()+60_000).toISOString() },
  withSessionCookie: (r: Response) => r,
}));
vi.mock("../server/storage/product-upload", () => ({
  prepareProductImage: async (file: File) => file.type === "image/png" && file.size < 100 ? {} : null,
  uploadProductImage: (id: string) => upload(id),
}));

const origin = "https://example.test";
const url = origin + "/api/admin-products";
const get = (query = "") => handler(new Request(url + "?" + query));
const info = async (id: string) => (await get("id=" + id)).json();
const detail = (id: string) => shop(new Request(origin + "/api/products?id=" + id));
const image = new File(["fixture"], "sample.png", { type: "image/png" });
const fields = { name:"Mạch thử", summary:"Mô tả ngắn", details:"Mô tả dài", categoryId:"boards", price:"", isVisible:"false" };
function send(values: Record<string,string | File>, method = "PATCH", source = origin) {
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) body.append(key, value);
  return handler(new Request(url, {method, body, headers: {origin:source}}));
}
const add = (overrides = {}) => send({...fields, createId:randomUUID(), image, ...overrides}, "POST");
beforeAll(async () => {
  await migrate(db, { migrationsFolder: resolve("drizzle") });
  await seedDemo(db);
  for(const [roleCode, id] of Object.entries(actors)) {
    await db.insert(schema.users).values({id, roleCode, fullName: roleCode, neonAuthId: randomUUID(),
      email: roleCode + "@example.test", emailVerified:true});
  }
  vi.stubEnv("CLUB_STORAGE", JSON.stringify({endpoint:"https://test.storage.ap-southeast-1.aws.neon.tech",
    region:"ap-southeast-1", bucket:"test-images", accessKeyId:"fixture", secretAccessKey:"fixture"}));
});
afterAll(async () => { vi.unstubAllEnvs(); await client.close(); });
afterEach(() => { role = "SUB_ADMIN"; vi.clearAllMocks(); });

it("từ chối Guest, Customer trước khi đọc, sửa hay ký ảnh", async () => {
  for (role of [null, "CUSTOMER"] as const) {
    for(const r of [await get(), await get("id=esp32"), await add(), await send({})]) {
      expect(r.status).toBe(role ? 403 : 401);
      expect(r.headers.get("cache-control")).toBe("no-store");
      expect(Object.keys(await r.json())).toEqual(["error"]);
    }
  }
  expect(upload).not.toHaveBeenCalled();
});

it("chặn khác nguồn, xóa, JSON, sai bộ lọc, tham số trùng và dữ liệu ngoài biểu mẫu", async () => {
  expect((await send({}, "POST", "https://other.test")).status).toBe(403);
  expect((await handler(new Request(url, {method:"DELETE"}))).status).toBe(405);
  expect((await handler(new Request(url, {method:"POST", headers:{origin},body:"{}"}))).status).toBe(415);
  for(const q of ["page=0","status=bad","status=all&status=hidden","id=esp32&status=all","id=../club"]) {
    expect((await get(q)).status).toBe(400);
  }
  expect((await get("id=missing")).status).toBe(404);
  expect((await add({role:"ADMIN"})).status).toBe(400);
  const body = new FormData();
  body.append("price", "0");
  body.append("price", "10");
  expect((await handler(new Request(url, {method:"POST",headers:{origin},body}))).status).toBe(400);
});

it.each([{name:"  "},{summary:" "},{details:""},{price:"-1"},{price:"1.25"},{price:"1e3"},
  {price:"2147483648"},{isVisible:"yes"},{categoryId:"missing"},{image:new File(["bad"], "bad.gif", {type:"image/gif"})}])(
  "từ chối đầu vào sai %o", async bad => {
    const response = await add(bad);
    expect(response.status).toBe(400);
    expect((await response.json()).field).toBe(Object.keys(bad)[0]);
    expect(upload).not.toHaveBeenCalled();
  });

it("tạo cần ảnh, chặn tải quá giới hạn", async () => {
  expect((await send({...fields,createId:randomUUID()},"POST")).status).toBe(400);
  for (const size of [2097153, 3000000]) {
    expect((await add({image:new File([new Uint8Array(size)],"large.png",{type:"image/png"})})).status).toBe(413);
  }
  expect(upload).not.toHaveBeenCalled();
});

it("chỉ trả danh mục công bố, không cho dùng danh mục ẩn", async () => {
  await db.insert(schema.categories).values({id:"hidden",name:"Ẩn",sortOrder:99,isVisible:false});
  const list = await (await get("status=all&category=boards&q=bo+mach&pageSize=1")).json();
  expect(list).toMatchObject({total:2,page:1,pageSize:1});
  expect(list.categories).toHaveLength(4);
  expect(list.products).toHaveLength(1);
  expect(list.products[0]).not.toHaveProperty("details");
  expect((await add({categoryId:"hidden"})).status).toBe(400);
  expect(upload).not.toHaveBeenCalled();
});

it("Phó Admin tạo báo giá ẩn, hiện lại, đổi sang 0, thay ảnh rồi ẩn mà cửa hàng không đọc được", async () => {
  const r = await add();
  expect(r.status).toBe(201);
  const result = await r.json();
  expect(result).toMatchObject({name:fields.name,version:1,priceVersion:1,isVisible:false,price:null});
  const {id} = result;
  expect(await info(id)).toMatchObject({price:null,version:1,priceVersion:1,isVisible:false});
  expect((await detail(id)).status).toBe(404);
  expect((await (await get("status=hidden&q=mach+thu")).json()).products[0].id).toBe(id);
  expect((await send({id,version:"1",isVisible:"true"})).status).toBe(200);
  expect(await (await detail(id)).json()).toMatchObject({price:null,priceVersion:1});
  expect((await send({...fields,id,version:"2",price:"0",isVisible:"true"})).status).toBe(200);
  const after = await info(id);
  expect(after).toMatchObject({price:0,version:3,priceVersion:2});
  expect(upload).toHaveBeenCalledTimes(1);
  expect((await send({...fields,id,version:"3",image,price:"0",isVisible:"true"})).status).toBe(200);
  const changed = await info(id);
  expect(changed).toMatchObject({price:0,version:4,priceVersion:2,isIllustrative:false});
  expect(new URL(changed.image).pathname).not.toBe(new URL(after.image).pathname);
  expect((await send({id,version:"4",isVisible:"false"})).status).toBe(200);
  expect((await detail(id)).status).toBe(404);
  expect(discard).not.toHaveBeenCalled();
});

it("hai người cùng sửa, chỉ một lần ghi, dọn ảnh chưa dùng và chặn ẩn bằng bản cũ", async () => {
  const update = { ...fields,id:"esp32",version:"1",image,isVisible:"true" };
  const first = send({...update,price:"135000"});
  role = "ADMIN";
  const second = send({...update,price:"140000"});
  const results = await Promise.all([first,second]);
  expect(results.map(r=>r.status).sort()).toEqual([200,409]);
  expect(discard).toHaveBeenCalledTimes(upload.mock.calls.length-1);
  expect((await send({id:"esp32",version:"1",isVisible:"false"})).status).toBe(409);
  expect(await info("esp32")).toMatchObject({version:2,priceVersion:2,isVisible:true,
    price:results[0].status===200 ? 135000 : 140000});
});

it("lỗi tải ảnh giữ nguyên giá, phiên bản và khóa cũ", async () => {
  const before = await info("uno");
  upload.mockRejectedValueOnce(new Error("no access"));
  const r = await send({...fields,id:"uno",version:"1",image});
  expect(r.status).toBe(503);
  const after = await info("uno");
  expect(after).toMatchObject({price:145000,version:1,priceVersion:1});
  expect(new URL(after.image).pathname).toBe(new URL(before.image).pathname);
});

it("không nén và tải ảnh cho mã không tồn tại hoặc phiên bản cũ", async () => {
  expect((await send({...fields,id:"missing",version:"1",image})).status).toBe(404);
  expect((await send({...fields,id:"uno",version:"80",image})).status).toBe(409);
  expect(upload).not.toHaveBeenCalled();
});

it("không xóa ảnh khi chưa biết kết quả COMMIT", async () => {
  const transaction = db.transaction.bind(db);
  const interrupted = vi.spyOn(db,"transaction").mockImplementationOnce(callback =>
    transaction(async tx => {
      await callback(tx);
      throw new Error("Mất kết nối lúc COMMIT");
    }));
  try {
    expect((await add()).status).toBe(503);
    expect(upload).toHaveBeenCalledOnce();
    expect(discard).not.toHaveBeenCalled();
  } finally {
    interrupted.mockRestore();
  }
});

it("thất bại sau khi tải lên phải rollback sản phẩm và dọn tệp mới", async () => {
  upload.mockResolvedValueOnce({objectKey:"products/uno/v1.webp",thumbKey:"products/uno/v1-thumb.webp",discard});
  const r = await send({...fields,id:"breadboard",version:"1",image});
  expect(r.status).toBe(503);
  expect(await info("breadboard")).toMatchObject({price:89000,version:1,isVisible:true});
  expect(discard).toHaveBeenCalledOnce();
});

it("hết phiên trong khi tải ảnh thì dọn ảnh mới và không tạo sản phẩm", async () => {
  const now = Date.now();
  const clock = vi.spyOn(Date, "now").mockReturnValue(now);
  const id = randomUUID();
  upload.mockImplementationOnce(async () => {
    clock.mockReturnValue(now + 60_000);
    return {objectKey:id+"-new",thumbKey:id+"-small",discard};
  });
  try {
    const response = await add({createId:id});
    expect(response.status).toBe(401);
    expect(discard).toHaveBeenCalledOnce();
    expect(await db.select().from(schema.products).where(eq(schema.products.id,id))).toHaveLength(0);
  } finally {
    clock.mockRestore();
  }
});

it("thu hồi quyền trong lúc tải ảnh chặn ghi và dọn ảnh", async () => {
  upload.mockImplementationOnce(async id => {
    await db.update(schema.users).set({authVersion:1,roleCode:"CUSTOMER"}).where(eq(schema.users.id,actors.SUB_ADMIN));
    return {objectKey:id+"-new",thumbKey:id+"-small",discard};
  });
  try {
    expect((await send({...fields,id:"uno",version:"1",image})).status).toBe(401);
    expect((await get("id=uno")).status).toBe(401);
    expect((await get()).status).toBe(401);
    role = "ADMIN";
    expect(await info("uno")).toMatchObject({version:1});
    expect(discard).toHaveBeenCalledOnce();
  } finally {
    await db.update(schema.users).set({authVersion:0,roleCode:"SUB_ADMIN"}).where(eq(schema.users.id,actors.SUB_ADMIN));
  }
});

it("gửi lại sau khi mất phản hồi tạo không thêm trùng hoặc ghi đè", async () => {
  const payload = {createId:randomUUID(), name:"Kiểm tra trùng"};
  const results = await Promise.all([add(payload),add(payload)]);
  expect(results.map(r => r.status).sort()).toEqual([201,409]);
  expect((await add({...payload, price:"17"})).status).toBe(409);
  const data = await (await get("q=kiem+tra+trung")).json();
  expect(data.total).toBe(1);
  expect(data.products[0].price).toBeNull();
  expect(discard).toHaveBeenCalledTimes(upload.mock.calls.length-1);
});

it("đổi giá giữ URL ảnh và bản thu nhỏ trong cùng cửa sổ cache", async () => {
  vi.useFakeTimers({toFake:["Date"]});
  try {
    vi.setSystemTime(new Date("2026-12-20T00:00:00Z"));
    const url = async () => (await (await get("q=dong+ho")).json()).products[0].image;
    const thumb = await url();
    const before = await info("multimeter");
    const saved = await send({...fields,id:"multimeter",version:"1",name:before.name,price:"180000"});
    expect(await saved.json()).toMatchObject({price:180000,version:2,priceVersion:2});
    vi.setSystemTime(new Date("2026-12-20T00:01:00Z"));
    expect(await url()).toBe(thumb);
    expect((await info("multimeter")).image).toBe(before.image);
    expect(upload).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
  }
});
