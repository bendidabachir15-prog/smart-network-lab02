// Network topology model, analysis and deliverables generation (pure functions, covered by tests).
import type { L } from './i18n';
import { calculate, inSameNetwork, parseIPv4 } from './ip';

export type DevType = 'pc' | 'router' | 'switch' | 'server' | 'printer' | 'ap' | 'internet';
export interface Dev { id: string; type: DevType; name: string; x: number; y: number; ip?: string }
export interface Link { id: string; a: string; b: string }
export interface Design { devs: Dev[]; links: Link[] }

export const TYPES: DevType[] = ['pc', 'router', 'switch', 'server', 'printer', 'ap', 'internet'];
export const TYPE_META: Record<DevType, { prefix: string; color: string; icon: string; label: L; spec: L }> = {
  pc: { prefix: 'PC', color: '#38bdf8', icon: 'Monitor', label: { fr: 'Poste de travail', ar: 'محطة عمل' }, spec: { fr: 'PC bureautique (Ethernet 1 Gb/s, Windows/Linux à jour)', ar: 'حاسوب مكتبي (Ethernet بسرعة 1 غ.ب/ث، نظام محدَّث)' } },
  router: { prefix: 'R', color: '#f59e0b', icon: 'Router', label: { fr: 'Routeur / pare-feu', ar: 'موجّه / جدار حماية' }, spec: { fr: 'Routeur pare-feu (NAT, DHCP, VPN, ports Gigabit)', ar: 'موجّه بجدار حماية (NAT وDHCP وVPN ومنافذ Gigabit)' } },
  switch: { prefix: 'SW', color: '#34d399', icon: 'Split', label: { fr: 'Commutateur', ar: 'مبدّل' }, spec: { fr: 'Commutateur Gigabit administrable 24 ports (VLAN, STP)', ar: 'مبدّل Gigabit قابل للإدارة بـ24 منفذًا (VLAN وSTP)' } },
  server: { prefix: 'SRV', color: '#a78bfa', icon: 'Server', label: { fr: 'Serveur de stockage', ar: 'خادم التخزين' }, spec: { fr: 'Serveur / NAS avec RAID 1 et sauvegarde externe', ar: 'خادم / NAS مع RAID 1 ونسخ احتياطي خارجي' } },
  printer: { prefix: 'PRN', color: '#f472b6', icon: 'Printer', label: { fr: 'Imprimante réseau', ar: 'طابعة شبكية' }, spec: { fr: 'Imprimante laser réseau (Ethernet, IP réservée)', ar: 'طابعة ليزر شبكية (Ethernet وعنوان IP محجوز)' } },
  ap: { prefix: 'AP', color: '#22d3ee', icon: 'Wifi', label: { fr: 'Point d’accès Wi-Fi', ar: 'نقطة وصول Wi-Fi' }, spec: { fr: 'Point d’accès Wi-Fi 6 (WPA3, alimentation PoE)', ar: 'نقطة وصول Wi-Fi 6 (WPA3 وتغذية PoE)' } },
  internet: { prefix: 'WAN', color: '#94a3b8', icon: 'Cloud', label: { fr: 'Internet (FAI)', ar: 'الإنترنت (مزوّد الخدمة)' }, spec: { fr: 'Accès Internet (fibre/ADSL) fourni par le FAI', ar: 'اتصال إنترنت (ألياف/ADSL) من مزوّد الخدمة' } },
};

/* ------------------------------------------------------------- editing */
export function nextName(d: Design, type: DevType): string {
  const prefix = TYPE_META[type].prefix;
  if (type === 'internet') return d.devs.some((x) => x.type === 'internet') ? 'WAN' + (d.devs.filter((x) => x.type === 'internet').length + 1) : 'Internet';
  const used = new Set(d.devs.map((x) => x.name));
  for (let n = 1; ; n++) if (!used.has(prefix + n)) return prefix + n;
}
let uid = 0;
export const newId = (p: string) => `${p}${Date.now().toString(36)}${(uid++).toString(36)}`;

export function addDevice(d: Design, type: DevType, x: number, y: number): Design {
  return { ...d, devs: [...d.devs, { id: newId('d'), type, name: nextName(d, type), x, y }] };
}
export function removeDevice(d: Design, id: string): Design {
  return { devs: d.devs.filter((x) => x.id !== id), links: d.links.filter((l) => l.a !== id && l.b !== id) };
}
export function linkStatus(d: Design, a: string, b: string): 'ok' | 'self' | 'dup' | 'missing' {
  if (a === b) return 'self';
  if (!d.devs.some((x) => x.id === a) || !d.devs.some((x) => x.id === b)) return 'missing';
  if (d.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))) return 'dup';
  return 'ok';
}
export function addLink(d: Design, a: string, b: string): Design {
  return linkStatus(d, a, b) === 'ok' ? { ...d, links: [...d.links, { id: newId('l'), a, b }] } : d;
}

/* ------------------------------------------------------------ analysis */
export interface Analysis {
  counts: Record<DevType, number>;
  nodes: number;
  edges: number;
  components: number;
  cycles: number;
  topology: 'empty' | 'single' | 'partial' | 'star' | 'tree' | 'mesh';
  checks: { id: string; ok: boolean }[];
  loop: boolean;
}

export function degree(d: Design, id: string): number {
  return d.links.filter((l) => l.a === id || l.b === id).length;
}
function neighbours(d: Design, id: string): Dev[] {
  return d.links.filter((l) => l.a === id || l.b === id).map((l) => d.devs.find((x) => x.id === (l.a === id ? l.b : l.a))!).filter(Boolean);
}
function componentsOf(d: Design): string[][] {
  const seen = new Set<string>();
  const out: string[][] = [];
  for (const dev of d.devs) {
    if (seen.has(dev.id)) continue;
    const comp: string[] = [];
    const stack = [dev.id];
    seen.add(dev.id);
    while (stack.length) {
      const cur = stack.pop()!;
      comp.push(cur);
      for (const n of neighbours(d, cur)) if (!seen.has(n.id)) { seen.add(n.id); stack.push(n.id); }
    }
    out.push(comp);
  }
  return out;
}

export function analyse(d: Design): Analysis {
  const counts = Object.fromEntries(TYPES.map((t) => [t, d.devs.filter((x) => x.type === t).length])) as Record<DevType, number>;
  const nodes = d.devs.length;
  const edges = d.links.length;
  const comps = componentsOf(d);
  const components = comps.length;
  const cycles = nodes === 0 ? 0 : edges - nodes + components;
  let topology: Analysis['topology'];
  if (nodes === 0) topology = 'empty';
  else if (nodes === 1) topology = 'single';
  else if (components > 1) topology = 'partial';
  else if (cycles > 0) topology = 'mesh';
  else if (nodes > 2 && d.devs.some((x) => degree(d, x.id) === nodes - 1)) topology = 'star';
  else topology = 'tree';

  // Internet reachability: an Internet cloud linked to a router, in the same component as at least one switch or device.
  const internetOk = d.devs.some((x) => x.type === 'internet' && neighbours(d, x.id).some((n) => n.type === 'router'));
  const pcRouterDirect = d.devs.some((x) => x.type === 'pc' && neighbours(d, x.id).some((n) => n.type === 'router'));
  const checks = [
    { id: 'router', ok: counts.router >= 1 },
    { id: 'switch', ok: counts.switch >= 1 },
    { id: 'internet', ok: internetOk },
    { id: 'connected', ok: nodes > 0 && components === 1 },
    { id: 'pcs', ok: counts.pc >= 10 && counts.pc <= 15 },
    { id: 'printer', ok: counts.printer >= 1 },
    { id: 'server', ok: counts.server >= 1 },
    { id: 'wifi', ok: counts.ap >= 1 && d.devs.filter((x) => x.type === 'ap').some((a) => degree(d, a.id) > 0) },
    { id: 'nopc_router', ok: !pcRouterDirect },
  ];
  return { counts, nodes, edges, components, cycles, topology, checks, loop: cycles > 0 };
}

/* ---------------------------------------------------------- addressing */
export interface AddrRow { dev: Dev; ip: string; mode: 'static' | 'dhcp' | 'public'; issue?: 'invalid' | 'duplicate' | 'outside' }
export const LAN = { base: '192.168.1', prefix: 24, gateway: '192.168.1.1', dhcpFrom: '192.168.1.100', dhcpTo: '192.168.1.199', wifiFrom: '192.168.1.200', wifiTo: '192.168.1.240' };

export function addressingPlan(d: Design): AddrRow[] {
  const idx: Record<DevType, number> = { pc: 0, router: 0, switch: 0, server: 0, printer: 0, ap: 0, internet: 0 };
  const start: Record<DevType, number> = { router: 1, switch: 2, server: 10, printer: 20, ap: 30, pc: 101, internet: 0 };
  const rows: AddrRow[] = d.devs.map((dev) => {
    const i = idx[dev.type]++;
    if (dev.type === 'internet') return { dev, ip: '—', mode: 'public' as const };
    const auto = `${LAN.base}.${Math.min(254, start[dev.type] + i)}`;
    return { dev, ip: dev.ip?.trim() ? dev.ip.trim() : auto, mode: dev.type === 'pc' ? ('dhcp' as const) : ('static' as const) };
  });
  const count = new Map<string, number>();
  rows.forEach((r) => { if (r.mode !== 'public') count.set(r.ip, (count.get(r.ip) ?? 0) + 1); });
  return rows.map((r) => {
    if (r.mode === 'public') return r;
    if (parseIPv4(r.ip) === null) return { ...r, issue: 'invalid' as const };
    if ((count.get(r.ip) ?? 0) > 1) return { ...r, issue: 'duplicate' as const };
    if (!inSameNetwork(r.ip, LAN.gateway, LAN.prefix)) return { ...r, issue: 'outside' as const };
    return r;
  });
}
export const lanInfo = () => calculate(parseIPv4(LAN.base + '.0')!, LAN.prefix);

/* ------------------------------------------------------ connection plan */
export interface ConnRow { link: Link; from: Dev; to: Dev; fromPort: string; toPort: string; cable: L }
export function connectionPlan(d: Design): ConnRow[] {
  const used: Record<string, number> = {};
  const port = (dev: Dev) => {
    const n = (used[dev.id] = (used[dev.id] ?? 0) + 1);
    return dev.type === 'switch' ? `Gi0/${n}` : dev.type === 'router' ? `Gi${n - 1}` : dev.type === 'internet' ? 'WAN' : dev.type === 'ap' ? 'LAN/PoE' : 'eth0';
  };
  return d.links.map((link) => {
    const from = d.devs.find((x) => x.id === link.a)!;
    const to = d.devs.find((x) => x.id === link.b)!;
    const types = [from.type, to.type];
    let cable: L = { fr: 'Câble Ethernet UTP Cat 6 (RJ45), ≤ 100 m', ar: 'كبل Ethernet UTP من الفئة Cat 6 ‏(RJ45) بطول ≤ 100 م' };
    if (types.includes('internet')) cable = { fr: 'Liaison opérateur (fibre ou ADSL) vers le port WAN', ar: 'وصلة المشغّل (ألياف أو ADSL) نحو منفذ WAN' };
    else if (types.includes('ap')) cable = { fr: 'Câble Cat 6 avec alimentation PoE', ar: 'كبل Cat 6 مع تغذية PoE' };
    else if (types[0] === 'switch' && types[1] === 'switch') cable = { fr: 'Câble Cat 6 – liaison inter-commutateurs (uplink)', ar: 'كبل Cat 6 – وصلة بين المبدّلات (Uplink)' };
    return { link, from, to, fromPort: port(from), toPort: port(to), cable };
  });
}

/* ----------------------------------------------------------- inventory */
export interface InvRow { type: DevType; qty: number; spec: L }
export function inventory(d: Design): InvRow[] {
  const a = analyse(d);
  const rows: InvRow[] = TYPES.filter((t) => a.counts[t] > 0).map((t) => ({ type: t, qty: a.counts[t], spec: TYPE_META[t].spec }));
  return rows;
}
export const cableCount = (d: Design) => d.links.filter((l) => {
  const t = [d.devs.find((x) => x.id === l.a)?.type, d.devs.find((x) => x.id === l.b)?.type];
  return !t.includes('internet');
}).length;

/* -------------------------------------------------------- sample network */
export function sampleDesign(): Design {
  const devs: Dev[] = [];
  const links: Link[] = [];
  const add = (id: string, type: DevType, name: string, x: number, y: number) => devs.push({ id, type, name, x, y });
  const link = (a: string, b: string) => links.push({ id: `l-${a}-${b}`, a, b });
  add('wan', 'internet', 'Internet', 470, 40);
  add('r1', 'router', 'R1', 470, 125);
  add('sw1', 'switch', 'SW1', 270, 240);
  add('sw2', 'switch', 'SW2', 670, 240);
  add('srv1', 'server', 'SRV1', 110, 150);
  add('prn1', 'printer', 'PRN1', 110, 240);
  add('ap1', 'ap', 'AP1', 110, 330);
  link('wan', 'r1'); link('r1', 'sw1'); link('sw1', 'sw2'); link('sw1', 'srv1'); link('sw1', 'prn1'); link('sw1', 'ap1');
  for (let i = 1; i <= 6; i++) { add('pc' + i, 'pc', 'PC' + i, 70 + (i - 1) * 75, 440); link('sw1', 'pc' + i); }
  for (let i = 7; i <= 12; i++) { add('pc' + i, 'pc', 'PC' + i, 520 + (i - 7) * 75, 440); link('sw2', 'pc' + i); }
  return { devs, links };
}
