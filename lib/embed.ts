/** Whether a site lets other sites show it in a frame, judged from its response headers. */
export function allowsEmbedding(headers: Headers) {
  const policy = /(?:^|[;,])\s*frame-ancestors([^;,]*)/i.exec(headers.get("content-security-policy") ?? "");
  // When both are sent, browsers follow frame-ancestors and ignore X-Frame-Options.
  if (policy) return policy[1]!.trim().split(/\s+/).some((source) => source === "*" || source.toLowerCase() === "https:");
  return !headers.has("x-frame-options");
}
