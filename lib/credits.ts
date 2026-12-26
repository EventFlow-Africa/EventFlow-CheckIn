/**
 * Attendee credits. One pool per account:
 *   available = FREE_CREDITS + purchased - used
 * A credit is used once per guest: when they register (open and invitation events) or when the organizer
 * first approves them (approval events). Pure, so it is shared by the server and the screens.
 */

export const FREE_CREDITS = 50;

export type CreditDoc = { purchased?: unknown; used?: unknown } | null | undefined;

const whole = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));

export function creditState(d: CreditDoc) {
  const purchased = whole(d?.purchased);
  const used = whole(d?.used);
  const allowance = FREE_CREDITS + purchased;
  return { free: FREE_CREDITS, purchased, used, allowance, available: Math.max(0, allowance - used) };
}