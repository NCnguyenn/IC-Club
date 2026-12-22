import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schedulePolling, syncAdminPage } from "../web/src/admin/useAdminPolling";
import type { AdminChange, AdminChanges } from "../shared/changes";

it("Tổng quan chỉ gọi thêm luồng thông báo khi mốc đổi, vẫn làm mới giá và dừng khi mất quyền", async () => {
  const cached = {cursor:7, quotes:3};
  const read = vi.fn(async () => ({cursor:7, quotes:2}));
  const feed = vi.fn(async (): Promise<AdminChanges> => ({
    cursor:8, more:false, changes:[{id:8, kind:"message", code:"HT-0001"}],
  }));
  expect((await syncAdminPage("overview",7,cached,read,feed))?.data.quotes).toBe(2);
  expect(await syncAdminPage("overview",7,cached,async()=>null,feed)).toBeNull();
  expect(feed).not.toHaveBeenCalled();
  read.mockResolvedValue({cursor:8, quotes:2});
  expect((await syncAdminPage("overview",7,cached,read,feed))?.notice?.text).toBe("1 tin nhắn mới");
  expect(feed).toHaveBeenCalledTimes(1);
  expect(read).toHaveBeenCalledTimes(2);
});

describe("Lịch quản trị khi có phiên", () => {
  const network = { onLine: true };
  const tab = Object.assign(new EventTarget(), { hidden: false });
  const run = vi.fn(async (_manual: boolean, signal: AbortSignal) => !signal.aborted);
  const pause = vi.fn();
  let poll: ReturnType<typeof schedulePolling>;
  const advance = (ms: number) => vi.advanceTimersByTimeAsync(ms);
  const hide = (value: boolean) => {
    tab.hidden = value;
    tab.dispatchEvent(new Event("visibilitychange"));
  };
  const online = (value: boolean) => {
    network.onLine = value;
    window.dispatchEvent(new Event(value ? "online" : "offline"));
  };

  beforeEach(() => {
    vi.useFakeTimers();
    network.onLine = true;
    tab.hidden = false;
    vi.stubGlobal("document", tab);
    vi.stubGlobal("navigator", network);
    vi.stubGlobal("window", Object.assign(new EventTarget(), { setTimeout, clearTimeout }));
    poll = schedulePolling(run, pause);
  });
  afterEach(() => {
    poll.dispose();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("một lần lúc vào, không gọi ở 59 giây, đúng một lần ở giây 60 và 120", async () => {
    await advance(0);
    expect(run).toHaveBeenCalledTimes(1);
    await advance(59000);
    expect(run).toHaveBeenCalledTimes(1);
    await advance(1000);
    expect(run).toHaveBeenCalledTimes(2);
    await advance(60000);
    expect(run).toHaveBeenCalledTimes(3);
  });
  it("Làm mới ngay, tính 60 giây lại từ khi hoàn tất", async () => {
    await advance(59000);
    poll.refresh();
    expect(run).toHaveBeenLastCalledWith(true, expect.any(AbortSignal));
    await advance(59999);
    expect(run).toHaveBeenCalledTimes(2);
    await advance(1);
    expect(run).toHaveBeenCalledTimes(3);
  });
  it.each(["ẩn tab", "mất mạng"])("dừng 120 giây khi %s, gộp hai tín hiệu quay lại", async mode => {
    await advance(0);
    if (mode === "ẩn tab") hide(true);
    else online(false);
    poll.refresh();
    await advance(120000);
    expect(run).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    hide(false);
    online(true);
    await advance(1);
    expect(run).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(1);
  });
  it("không chồng truy vấn chậm, hủy khi ẩn và bỏ qua kết quả muộn", async () => {
    let finish!: (ok: boolean) => void;
    run.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    await advance(120000);
    poll.refresh();
    expect(run).toHaveBeenCalledTimes(1);
    hide(true);
    expect(run.mock.calls[0][1].aborted).toBe(true);
    hide(false);
    await advance(100);
    finish(false);
    await advance(60000);
    expect(run).toHaveBeenCalledTimes(3);
  });
  it("dừng khi thu hồi quyền, không tự khởi động lại", async () => {
    run.mockResolvedValueOnce(false);
    await advance(1);
    online(true);
    poll.refresh();
    await advance(120000);
    expect(run).toHaveBeenCalledTimes(1);
  });
  it("rời trang hoặc đăng xuất hủy luôn cả lượt đang chờ", async () => {
    run.mockImplementationOnce(() => new Promise(() => {}));
    await advance(0);
    poll.dispose();
    expect(run.mock.calls[0][1].aborted).toBe(true);
    hide(false);
    await advance(120000);
    expect(run).toHaveBeenCalledTimes(1);
  });
});

const first = { cursor: 9, page: 2, total: 11 };
const fresh = { cursor: 14, page: 2, total: 12 };
const change = (id: number, kind: AdminChange["kind"], code = "HT-0002") => ({id,kind,code});
function page(cursor: number, changes: AdminChange[] = [], more = false): AdminChanges {
  return { cursor, changes, more };
}
describe("Chỉ cập nhật mốc sau khi xử lý xong", () => {
  it("lần đầu lấy luôn mốc trong trang, không gọi thêm API", async () => {
    const feed = vi.fn();
    const result = await syncAdminPage("tickets", undefined, undefined, async () => first, feed);
    expect(result).toEqual({ data: first, cursor: 9 });
    expect(feed).not.toHaveBeenCalled();
  });
  it("không tải lại bảng nếu không đổi hoặc thay đổi thuộc bảng khác", async () => {
    const read = vi.fn();
    const sync = (delta: AdminChanges) => syncAdminPage("orders", 9, first, read, async () => delta);
    expect((await sync(page(9)))?.data).toBe(first);
    expect((await sync(page(10,[change(10,"message")])))?.notice?.text).toBe("1 tin nhắn mới");
    expect(read).not.toHaveBeenCalled();
  });
  it("gộp nhiều trang, đánh dấu đúng dòng, không nhảy qua mốc mới của trang tải lại", async () => {
    const feed = vi.fn().mockResolvedValueOnce(page(10,[change(10,"ticket","HT-0003")],true))
      .mockResolvedValueOnce(page(11,[change(11,"message")]));
    const read = vi.fn(async () => fresh);
    const result = await syncAdminPage("tickets",9,first,read,feed);
    expect(feed.mock.calls).toEqual([[9],[10]]);
    expect(read).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({cursor:11,data:fresh,notice:{text:"1 phiếu mới · 1 tin nhắn mới",cursor:11}});
    expect(result?.notice?.codes).toEqual(new Set(["HT-0003","HT-0002"]));
  });
  it("không báo lại phiếu khi tab sau nhận kèm thay đổi trạng thái", async () => {
    const result = await syncAdminPage("tickets",9,first,async () => fresh,
      async () => page(11,[change(10,"ticket"),change(11,"ticket-status")]));
    expect(result).toMatchObject({cursor:11,notice:{cursor:10,text:"1 phiếu mới"}});
  });
  it("bù lỗi đúng mốc, mất quyền không trả lại trang cũ", async () => {
    const feed = vi.fn(async () => page(10,[change(10,"order","DH-0001")]));
    const read = vi.fn().mockRejectedValueOnce(new Error("lỗi")).mockResolvedValueOnce(fresh);
    await expect(syncAdminPage("orders",9,first,read,feed)).rejects.toThrow();
    const result = await syncAdminPage("orders",9,first,read,feed);
    expect(result?.notice?.text).toEqual("1 đơn hàng mới");
    expect(feed.mock.calls).toEqual([[9],[9]]);
    expect(await syncAdminPage("orders",9,first,read,async () => null)).toBeNull();
    expect(await syncAdminPage("orders",9,first,async () => null,feed)).toBeNull();
  });
  it("xóa phiếu buộc nạp lại, không báo tin của phiếu vừa xóa", async () => {
    const result = await syncAdminPage("tickets",9,first,async () => fresh,
      async () => page(11,[change(10,"message"),change(11,"delete")]));
    expect(result).toEqual({ data:fresh, cursor:11 });
  });
  it("từ chối trang thay đổi không tiến mốc, tránh lặp vô hạn", async () => {
    await expect(syncAdminPage("tickets",9,first,async () => fresh,async () => page(9,[],true))).rejects.toThrow();
  });
});
