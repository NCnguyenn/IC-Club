export const changeKinds = ["order", "order-status", "ticket", "ticket-status", "message", "reply", "delete"] as const;
export type AdminChange = { id: number; kind: typeof changeKinds[number]; code: string };
export type AdminChanges = { cursor: number; changes: AdminChange[]; more: boolean };
