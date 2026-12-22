import { useState } from "react";

type StaffPasswordProps = {
  reset: boolean;
  error?: { field?: string; text: string };
};

export function StaffPassword({ reset, error }: StaffPasswordProps) {
  const [visible, setVisible] = useState(false);
  const fields = reset ? ["password", "confirm"] : ["password"];
  return (
    <>
      {fields.map(field => {
        const invalid = error?.field === field;
        const label = field === "confirm" ? "Nhập lại mật khẩu" : reset ? "Mật khẩu mới" : "Mật khẩu";
        return (
          <div key={field}>
            <label className="mb-1.5 block font-bold" htmlFor={field}>{label}</label>
            <div className="relative">
              <input className="w-full rounded-lg border border-muted bg-surface px-4 py-3 pr-12 aria-invalid:border-red-700"
                id={field} name={field} autoComplete={reset ? "new-password" : "current-password"} required
                type={visible ? "text" : "password"} minLength={8} maxLength={128}
                aria-invalid={invalid} aria-describedby={invalid ? "error" : reset ? "password-hint" : undefined} />
              {!reset && <button type="button" className="absolute inset-y-0 right-0 w-12 rounded-lg text-muted hover:text-ink"
                aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setVisible(!visible)}>
                <svg className="mx-auto size-5" aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M2 12Q12-4 22 12 12 28 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {visible && <path d="M3 3l18 18" />}
                </svg>
              </button>}
            </div>
            {invalid && <p role="alert" id="error" className="mt-1 text-sm text-red-800">{error.text}</p>}
          </div>
        );
      })}
      {reset && <p id="password-hint" className="text-sm text-muted">Từ 8 đến 128 ký tự</p>}
    </>
  );
}
