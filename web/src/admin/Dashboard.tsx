import { useRef, useState, type ReactNode } from "react";
import type { AdminOverview } from "../../../shared/overview";
import { adminOrdersPath, adminOverview, adminProductsPath, adminRequestsPath, type AccountInfo } from "../auth/client";
import { currency } from "../components/ShoppingControls";
import { AdminWorkspace, initials } from "./AdminWorkspace";
import { PollActions, PollMessage, PollNotice } from "./NotificationToggle";
import { useAdminPolling } from "./useAdminPolling";
import chip from "./ATmega32U4.png";
import credit from "./ATmega32U4.txt?url&no-inline";
import "./dashboard.css";

const routes = {
  pending: adminOrdersPath + "?status=PENDING",
  fresh: adminRequestsPath + "?status=NEW",
  waiting: adminRequestsPath + "?status=WAITING",
  quotes: adminProductsPath + "?status=quote",
};
const metrics = [
  ["pending","Đơn chờ xác nhận"], ["fresh","Phiếu mới"],
  ["waiting","Chờ CLB trả lời"], ["quotes","Sản phẩm cần báo giá"],
] as const;
const timeZone = "Asia/Ho_Chi_Minh";
const clock = new Intl.DateTimeFormat("vi-VN", {hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone});
const day = new Intl.DateTimeFormat("vi-VN", {day:"2-digit",month:"2-digit",year:"numeric",timeZone});
const weekday = new Intl.DateTimeFormat("vi-VN", {weekday:"long",timeZone});

function Stamp({at, today}: {at:string; today:string}) {
  const date = new Date(at);
  const dateText = day.format(date);
  return <time dateTime={at} title={dateText+" · "+clock.format(date)}>
    {dateText === today ? clock.format(date) : dateText.slice(0,5)}
  </time>;
}

function Arrow({diagonal=false}: {diagonal?:boolean}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d={diagonal ? "M5 19 19 5M5 5h14v14" : "M3 12h17m-7-7 7 7-7 7"}/>
  </svg>;
}

function Chip() {
  return <>
    <svg className="dash-traces" aria-hidden="true" viewBox="0 0 820 310" preserveAspectRatio="none">
      <path d="M84 183h90l67-66h134M153 213h27l74-75h117M275 0v28l63 61h74M320 310v-35l-57-56v-28l29-29h48M564 142h105l70-69h81M580 167h99l73-69h68M588 188h124l40 39h68"/>
      {[[80,183],[150,213],[338,89],[679,167],[712,188]].map(([cx,cy])=>
        <circle key={cx} cx={cx} cy={cy} r="3.5"/>)}
    </svg>
    <div className="dash-photo">
      <svg aria-hidden="true" viewBox="0 0 410 305"><path d="M25 39h12m-6-6v12m342-6h12m-6-6v12M25 268h12m-6-6v12m340-6h12m-6-6v12"/></svg>
      <div className="dash-shadow" />
      <img className="dash-chip" src={chip} alt="" width="552" height="408"/>
      <a href={credit} target="_blank" rel="noopener noreferrer" title="Nguồn ảnh và giấy phép">
        ATmega32U4 <i/> TQFP-44
      </a>
    </div>
  </>;
}

function Welcome({name, now, counts}: {name:string; now:Date; counts:AdminOverview["counts"]}) {
  const hour = Number(clock.format(now).slice(0,2));
  const greeting = hour < 5 || hour >= 18 ? "tối" : hour < 11 ? "sáng" : hour < 13 ? "trưa" : "chiều";
  const [date, month, year] = day.format(now).split("/");
  return <section className="dash-hero">
    <Chip/>
    <div className="dash-intro">
      <p className="dash-date">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m4 0h1M7 17h1m4 0h1"/></svg>
        {weekday.format(now)}, {Number(date)} tháng {Number(month)} năm {year}
      </p>
      <h1>Chào buổi {greeting},<br/><strong>{name.trim().split(/\s+/).slice(-2).join(" ")}<span>.</span></strong></h1>
      <p className="dash-summary">{counts.waiting ? <>Có <b>{counts.waiting} phiếu</b> đang chờ CLB phản hồi.</>
        : counts.fresh ? <>Có <b>{counts.fresh} phiếu mới</b> cần tiếp nhận.</> : "Không có phiếu cần phản hồi."}</p>
      <a className="dash-cta" href={counts.waiting ? routes.waiting : counts.fresh ? routes.fresh : adminRequestsPath}>
        {counts.waiting || counts.fresh ? "Xem phiếu cần xử lý" : "Xem tất cả phiếu"} <Arrow diagonal/>
      </a>
    </div>
  </section>;
}

function Title({children, href, tools}: {children:string; href:string; tools?:ReactNode}) {
  return <div className="dash-title"><h2>{children}</h2>
    <a href={href} aria-label={"Xem tất cả " + children.toLowerCase()}>Xem tất cả <Arrow/></a>
    {tools}
  </div>;
}

function Quotes({products}: Pick<AdminOverview,"products">) {
  const rail = useRef<HTMLDivElement>(null);
  function slide(steps: number) {
    const el = rail.current!;
    // Tab có thể chỉ cuộn tới nút mũi tên, để ảnh và tên sản phẩm nằm dưới mép màn hình.
    el.scrollIntoView({block:"nearest"});
    const distance = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
    const next = el.scrollLeft + steps * distance;
    el.scrollLeft = next < -1 ? el.scrollWidth : next > el.scrollWidth - el.clientWidth + 1 ? 0 : next;
  }
  return <section className="dash-quotes">
    <Title href={routes.quotes} tools={products.length > 4 && <div className="dash-steps">
      <button onClick={()=>slide(-1)} aria-label="Sản phẩm trước"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
      <button onClick={()=>slide(1)} aria-label="Sản phẩm sau"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
    </div>}>Sản phẩm cần báo giá</Title>
    {!products.length ? <p className="dash-empty">Không có sản phẩm cần báo giá.</p> :
      <div className="dash-rail" ref={rail}>
        {products.map(product=><a key={product.id} href={routes.quotes+"&"+new URLSearchParams({q:product.name.slice(0,100)})}>
          <div data-model={product.id}>
            {product.image && <img key={product.image} src={product.image} loading="lazy" alt=""
              onError={event=>{ event.currentTarget.hidden = true; }}/>}
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10"/></svg>
          </div>
          <strong>{product.name}</strong><small>Chưa có giá</small>
        </a>)}
      </div>}
  </section>;
}

function Overview({name, data}: {name:string; data:AdminOverview}) {
  const now = new Date();
  const today = day.format(now);
  return <>
    <Welcome name={name} now={now} counts={data.counts}/>
    <div className="dash-metrics">
      {metrics.map(([key,label])=><a key={key} href={routes[key]}>
        <b>{String(data.counts[key]).padStart(2,"0")}</b>{label}<Arrow diagonal/>
      </a>)}
    </div>
    <div className="dash-columns">
      <section className="dash-feed">
        <Title href={routes.waiting}>Phiếu cần phản hồi</Title>
        {!data.tickets.length && <p className="dash-empty">Không có phiếu chờ CLB trả lời.</p>}
        {data.tickets.map(ticket=><a key={ticket.code} className="dash-ticket" href={adminRequestsPath+"?ma="+ticket.code}>
          <span aria-hidden="true">{initials(ticket.name)}</span>
          <div>
            <div className="dash-by"><b>{ticket.name}</b><small>{ticket.code}</small><Stamp at={ticket.updatedAt} today={today}/></div>
            <strong>{ticket.subject}</strong><p>{ticket.excerpt}</p>
          </div>
        </a>)}
      </section>
      <section className="dash-orders">
        <Title href={routes.pending}>Đơn chờ xác nhận</Title>
        {!data.orders.length && <p className="dash-empty">Không có đơn chờ xác nhận.</p>}
        {data.orders.map(order=><a key={order.code} className="dash-order" href={routes.pending+"&ma="+order.code}>
          <div><b>{order.code}</b><p>
            {order.method === "pickup" ? <>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              Nhận tại CLB</> : <>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 17H2V5h12v12H9m5-9h4l4 5v4h-2m-4 0h-2"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/></svg>
              Giao tận nơi</>}
          </p></div>
          <div><b>{currency(order.total)}</b><Stamp at={order.createdAt} today={today}/></div>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>
        </a>)}
      </section>
    </div>
    <Quotes products={data.products}/>
  </>;
}

export function Dashboard({account, onLogout, onDenied}: {account:AccountInfo; onLogout:()=>void; onDenied:()=>void}) {
  const [collapsed,setCollapsed] = useState(false);
  const {data, error, offline, busy, updated, notice, refresh, dismiss} =
    useAdminPolling("overview", account.id, account.id, adminOverview, onDenied);
  return <AdminWorkspace dashboard account={account} onLogout={onLogout} collapsed={collapsed} toggle={()=>setCollapsed(!collapsed)}
    online={!offline && !error} controls={<PollActions account={account.id} busy={busy} offline={offline} refresh={refresh} notice={notice}/>}>
    {notice && <PollNotice text={notice.text} dismiss={dismiss}/>}
    {error || offline ? <PollMessage offline={offline} error={error} resource="tổng quan" updated={updated} retry={refresh}/>
      : data ? <Overview name={account.fullName} data={data}/> : <p className="dash-empty" role="status">Đang tải tổng quan…</p>}
  </AdminWorkspace>;
}
