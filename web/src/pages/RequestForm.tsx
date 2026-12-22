import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { subjectLimit, validContactEmail, validReference, type Ticket, type TicketInput } from "../../../shared/requests";
import { submitTicket } from "../auth/client";
import { Icon, Received, type TicketProps } from "./TicketParts";

export function Contact({ user }: Pick<TicketProps,"user">) {
  return <div className="rq-contact">
    <label>Họ và tên<input name="name" required maxLength={100} autoComplete="off" defaultValue={user.fullName}/></label>
    <label>Email liên hệ<input name="email" required type="email" maxLength={254} autoComplete="off" defaultValue={user.email}/></label>
  </div>;
}

export function Description({ custom = false }: {custom?: boolean}) {
  return <>
    <label>{custom ? "Mô tả yêu cầu" : "Mô tả"}
      <textarea name="description" required maxLength={1600} rows={custom ? 4 : 3}
        placeholder={custom ? "Màu sắc, kích thước, chữ cần khắc…" : "Mục tiêu, vấn đề và những gì bạn đã thử…"}/>
    </label>
    <label>{custom ? "Liên kết mẫu (nếu có)" : "Liên kết ảnh hoặc tài liệu (nếu có)"}
      <span className="rq-url"><Icon name="link"/><input name="reference" type="url" maxLength={500} placeholder="https://…"
        onInput={e=>e.currentTarget.setCustomValidity(validReference(e.currentTarget.value.trim())
          ? "" : "Nhập liên kết HTTP hoặc HTTPS hợp lệ, không chứa tài khoản hoặc mật khẩu.")}/></span>
    </label>
  </>;
}

type FormProps = TicketProps & {
  custom?: boolean;
  heading: ReactNode;
  children: ReactNode;
  side: ReactNode;
};

export function RequestForm({ user, onDenied, custom = false, heading, children, side }: FormProps) {
  const [ticket, setTicket] = useState<Ticket>();
  const [sending, setSending] = useState(false);
  const [retry, setRetry] = useState<TicketInput>();
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || ticket) return;
    const fields = new FormData(event.currentTarget);
    const read = (field: string) => String(fields.get(field) ?? "").trim();
    const input: TicketInput = retry ?? {
      requestId: crypto.randomUUID(), type: custom ? "CUSTOM" : "SUPPORT",
      name: read("name"), email: read("email"), subject: read("subject"),
      description: read("description"), reference: read("reference"),
      topic: custom ? null : read("topic") as TicketInput["topic"], quantity: custom ? Number(read("quantity")) : null,
    };
    if (!validContactEmail(input.email)) {
      setError("Kiểm tra lại địa chỉ email liên hệ.");
      return;
    }
    if (input.subject.length > subjectLimit(input.topic)) {
      setError("Vui lòng rút ngắn tiêu đề còn " + subjectLimit(input.topic) + " ký tự.");
      return;
    }
    if (!input.name || !input.subject || !input.description) {
      setError("Vui lòng điền đủ họ tên, tiêu đề và mô tả.");
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setSending(true);
    setError("");
    // Nếu tab ẩn hoặc mất phản hồi sau khi máy chủ đã ghi, chỉ gửi lại đúng lần này.
    setRetry(input);
    try {
      const result = await submitTicket(user.id, input, controller.signal);
      if (controller.signal.aborted) return;
      if (!result) return onDenied();
      setRetry(undefined);
      if ("error" in result) setError(result.error);
      else setTicket(result);
    } catch {
      // Giữ mã và nội dung lần gửi để kiểm tra lại sau khi kết nối được khôi phục.
    } finally {
      pending.current = null;
      setSending(false);
    }
  }

  if (ticket) return <Received ticket={ticket}/>;
  return <div className="requests">
    {heading}
    <form onSubmit={submit} autoComplete="off">
      <div className={"rq-grid " + (custom ? "rq-custom" : "rq-support")}>
        <fieldset disabled={sending || !!retry}>{side}</fieldset>
        <section className="rq-card rq-form">
          <fieldset disabled={sending || !!retry} className="rq-fields">{children}</fieldset>
          <div className="rq-submit">
            {error && <p role="alert">{error}</p>}
            {retry && !sending && <p role="alert">Chưa rõ kết quả gửi. Hãy thử gửi lại để kiểm tra cùng phiếu.</p>}
            <button type="submit" className="rq-btn hot" disabled={sending}>
              {sending ? "Đang gửi…" : retry ? "Thử gửi lại" : custom ? "Gửi yêu cầu" : "Gửi phiếu"}<span aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      </div>
    </form>
    <small className="rq-demo">Bản dùng thử · Chỉ dùng dữ liệu mẫu</small>
  </div>;
}
