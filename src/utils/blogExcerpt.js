/** Plain-text preview for listing cards when `excerpt` is empty. */
export function blogShortDescription(post, maxLen = 160) {
  const ex = post.excerpt?.trim();
  if (ex) return ex;
  const raw = post.content;
  if (!raw || typeof raw !== "string") return "";
  const oneLine = raw.replace(/\s+/g, " ").trim();
  if (oneLine.length <= maxLen) return oneLine;
  return `${oneLine.slice(0, maxLen).trim()}…`;
}
