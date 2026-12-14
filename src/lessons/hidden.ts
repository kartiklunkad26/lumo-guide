// Lessons that aren't shipping yet (pm, v1). Hidden in production only, so they stay
// viewable locally and in preview deployments. Plain code: next.config.ts imports it.
const HIDDEN_IN_PRODUCTION = ["hashing"];

export function isHiddenLesson(id: string): boolean {
  return process.env.VERCEL_ENV === "production" && HIDDEN_IN_PRODUCTION.includes(id);
}
