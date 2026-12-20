export const topics = [
  "Tìm hiểu điện tử", "Bài thực hành môn học", "Đồ án và sản phẩm", "Thông tin và giá sản phẩm",
] as const;

// Tên sản phẩm của cửa hàng có thể dài hơn tiêu đề các loại phiếu khác.
export function subjectLimit(topic: unknown) {
  return topic === "Thông tin và giá sản phẩm" ? 160 : 120;
}

export function validContactEmail(value: string) {
  const [local, domain, extra] = value.split("@");
  return value.length <= 254 && extra === undefined && !!local && local.length <= 64
    && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) && !/(^\.|\.\.|\.$)/.test(local)
    && !!domain?.includes(".")
    && domain.split(".").every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part));
}

export type TicketInput = {
  requestId: string;
  type: "CUSTOM" | "SUPPORT";
  name: string;
  email: string;
  subject: string;
  description: string;
  reference: string;
  quantity: number | null;
  topic: typeof topics[number] | null;
};

export const ticketStatuses = ["NEW", "IN_PROGRESS", "COMPLETED"] as const;
export type TicketStatus = typeof ticketStatuses[number];

export type Ticket = Omit<TicketInput, "requestId"> & {
  code: string;
  key: string;
  status: TicketStatus;
  createdAt: string;
};

export type TicketPage = {
  tickets: Pick<Ticket, "code" | "key" | "subject" | "type" | "createdAt" | "status" | "topic">[];
  page: number;
  pageSize: number;
  total: number;
};

export type ThreadTicket = Omit<Ticket, "key"> & { version: number; updatedAt: string };
export type ThreadMessage = { id: number; body: string; staff: boolean; createdAt: string };
export type ThreadData = { ticket: ThreadTicket; messages: ThreadMessage[]; hasOlder: boolean };

export type AdminTicketPage = {
  tickets: Pick<ThreadTicket, "code" | "type" | "subject" | "updatedAt" | "status">[];
  cursor: number;
  page: number;
  pageSize: number;
  total: number;
};

export function validReference(value: string) {
  if (!value) return true;
  if (value.length > 500 || !/^https?:\/\/[^/]/i.test(value) || /[\s\\\p{Cc}\p{Cs}]/u.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}
