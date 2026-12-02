/** Hostnames that always resolve to the local machine. */
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1"]);

/** Private, loopback, link-local and "this network" IPv4 ranges, tested on the first two octets. */
const PRIVATE_IPV4_RANGES: ((a: number, b: number) => boolean)[] = [
  (a) => a === 10,
  (a) => a === 127,
  (a, b) => a === 192 && b === 168,
  (a, b) => a === 169 && b === 254,
  (a, b) => a === 172 && b >= 16 && b <= 31,
  (a) => a === 0,
];

/** Loopback names and mDNS (.local) hosts that only exist on the server's own network. */
function isLocalName(host: string): boolean {
  return LOCAL_HOSTNAMES.has(host) || host.endsWith(".local");
}

/** True for dotted-quad IPv4 literals inside a private or reserved range. */
function isPrivateIpv4(host: string): boolean {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!match) return false;
  const a = Number(match[1]);
  const b = Number(match[2]);
  return PRIVATE_IPV4_RANGES.some((inRange) => inRange(a, b));
}

/** Rejects links that would point users or the server at internal hosts. */
function isPrivateOrLocalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return isLocalName(host) || isPrivateIpv4(host);
}

export function isSafeHttpsUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    if (!parsed.hostname || isPrivateOrLocalHost(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}
