export { cn } from "cn";
export type { ClassValue } from "cn";

/**
 * Two decimals: plenty for a coordinate. The last digits of sin and cos differ between Node and browsers,
 * so drawing with them unrounded makes the server's markup disagree with the client's.
 */
export const round2 = (n: number) => Math.round(n * 100) / 100
