/**
 * Client IP for the login rate limit (ponytail audit #3). X-Forwarded-For is only trusted when the
 * request comes from a private address (Caddy on the Docker network); then the last entry is the
 * one Caddy set. A request straight from the internet uses its socket address, so a forged header
 * cannot buy unlimited code guesses.
 */
export function isPrivateAddress(addr) {
  const a = String(addr || '').replace(/^::ffff:/, '');
  return (
    a === '::1' ||
    /^127\./.test(a) ||
    /^10\./.test(a) ||
    /^192\.168\./.test(a) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(a) ||
    /^f[cd][0-9a-f]{2}:/i.test(a)
  );
}

export function getClientIp(req) {
  const remote = req.socket?.remoteAddress || 'unknown';
  const fwd = req.headers['x-forwarded-for'];
  if (isPrivateAddress(remote) && typeof fwd === 'string' && fwd.trim()) {
    const parts = fwd.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return remote;
}
