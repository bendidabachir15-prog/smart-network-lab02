// IPv4 arithmetic. Pure functions, covered by tests/ip.test.ts.

export type IpClass = 'A' | 'B' | 'C' | 'D' | 'E';

export interface IpResult {
  ip: string;
  prefix: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string | null;
  lastHost: string | null;
  usableHosts: number;
  totalAddresses: number;
  ipClass: IpClass;
  isPrivate: boolean;
  special: string | null; // loopback, link-local, multicast, ...
  binaryIp: string;
  binaryMask: string;
  binaryNetwork: string;
}

/** Parse a dotted quad. Rejects leading zeros, out-of-range, wrong octet count. */
export function parseIPv4(s: string): number | null {
  const parts = s.trim().split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}

export function toDotted(n: number): string {
  n = n >>> 0;
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export function maskFromPrefix(prefix: number): number {
  if (prefix <= 0) return 0;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

/** Returns prefix length if mask is a valid contiguous mask, otherwise null. */
export function prefixFromMask(mask: string): number | null {
  const m = parseIPv4(mask);
  if (m === null) return null;
  for (let p = 0; p <= 32; p++) if (maskFromPrefix(p) === m) return p;
  return null;
}

export function toBinary(n: number): string {
  return [24, 16, 8, 0].map((s) => (((n >>> s) & 255).toString(2).padStart(8, '0'))).join('.');
}

export function ipClassOf(n: number): IpClass {
  const first = n >>> 24;
  if (first < 128) return 'A';
  if (first < 192) return 'B';
  if (first < 224) return 'C';
  if (first < 240) return 'D';
  return 'E';
}

export function isPrivate(n: number): boolean {
  const a = n >>> 24;
  const b = (n >>> 16) & 255;
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

export function specialRange(n: number): string | null {
  const a = n >>> 24;
  const b = (n >>> 16) & 255;
  if (a === 127) return 'loopback';
  if (a === 169 && b === 254) return 'link-local';
  if (a === 0) return 'this-network';
  if (a >= 224 && a <= 239) return 'multicast';
  if (a >= 240) return 'reserved';
  if (a === 100 && b >= 64 && b <= 127) return 'cgnat';
  return null;
}

export type Validation = { ok: true; ip: number; prefix: number } | { ok: false; error: 'ip' | 'prefix' | 'empty' };

export function validate(ipStr: string, prefixStr: string): Validation {
  if (!ipStr.trim() || !prefixStr.toString().trim()) return { ok: false, error: 'empty' };
  const ip = parseIPv4(ipStr);
  if (ip === null) return { ok: false, error: 'ip' };
  const ps = prefixStr.toString().trim().replace(/^\//, '');
  if (!/^\d{1,2}$/.test(ps)) return { ok: false, error: 'prefix' };
  const prefix = Number(ps);
  if (prefix < 0 || prefix > 32) return { ok: false, error: 'prefix' };
  return { ok: true, ip, prefix };
}

export function calculate(ip: number, prefix: number): IpResult {
  const mask = maskFromPrefix(prefix);
  const network = (ip & mask) >>> 0;
  const wildcard = (~mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const total = Math.pow(2, 32 - prefix);
  let first: number | null;
  let last: number | null;
  let usable: number;
  if (prefix === 32) {
    first = last = network;
    usable = 1; // single host route
  } else if (prefix === 31) {
    first = network;
    last = broadcast;
    usable = 2; // point-to-point link, RFC 3021
  } else {
    first = (network + 1) >>> 0;
    last = (broadcast - 1) >>> 0;
    usable = total - 2;
  }
  return {
    ip: toDotted(ip),
    prefix,
    mask: toDotted(mask),
    wildcard: toDotted(wildcard),
    network: toDotted(network),
    broadcast: toDotted(broadcast),
    firstHost: first === null ? null : toDotted(first),
    lastHost: last === null ? null : toDotted(last),
    usableHosts: usable,
    totalAddresses: total,
    ipClass: ipClassOf(ip),
    isPrivate: isPrivate(ip),
    special: specialRange(ip),
    binaryIp: toBinary(ip),
    binaryMask: toBinary(mask),
    binaryNetwork: toBinary(network),
  };
}

/** Split a network into 2^bits equal subnets. */
export function subnets(network: number, prefix: number, newPrefix: number, limit = 64): IpResult[] {
  if (newPrefix <= prefix || newPrefix > 32) return [];
  const count = Math.pow(2, newPrefix - prefix);
  const size = Math.pow(2, 32 - newPrefix);
  const base = (network & maskFromPrefix(prefix)) >>> 0;
  const out: IpResult[] = [];
  for (let i = 0; i < Math.min(count, limit); i++) out.push(calculate((base + i * size) >>> 0, newPrefix));
  return out;
}

/** Smallest prefix that holds `hosts` usable hosts. */
export function prefixForHosts(hosts: number): number {
  for (let p = 30; p >= 0; p--) if (Math.pow(2, 32 - p) - 2 >= hosts) return p;
  return 0;
}

export function inSameNetwork(a: string, b: string, prefix: number): boolean {
  const x = parseIPv4(a);
  const y = parseIPv4(b);
  if (x === null || y === null) return false;
  const m = maskFromPrefix(prefix);
  return ((x & m) >>> 0) === ((y & m) >>> 0);
}
