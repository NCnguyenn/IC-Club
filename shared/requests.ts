export const topics = [
  "Tìm hiểu điện tử", "Bài thực hành môn học", "Đồ án và sản phẩm", "Thông tin và giá sản phẩm",
] as const;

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

export type Ticket = Omit<TicketInput, "requestId"> & {
  code: string;
  key: string;
  status: "NEW";
  createdAt: string;
};

export type TicketPage = {
  tickets: Pick<Ticket, "code" | "key" | "subject" | "type" | "createdAt" | "status" | "topic">[];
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
