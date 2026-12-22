/**
 * Quota identity only. This value is never an authentication credential.
 * Downloads are authorized solely by the unguessable artifact capability token.
 */
export function resolveVisitorId(request: Request, fallback = 'local') {
  const connectingIp = request.headers.get('CF-Connecting-IP')?.trim()
  if (connectingIp) return connectingIp
  return fallback
}
