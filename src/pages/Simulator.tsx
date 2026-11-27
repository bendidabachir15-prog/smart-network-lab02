import { useEffect, useMemo, useRef, useState } from 'react';
import { useLang, type L } from '../lib/i18n';
import { OSI } from '../data/osi';
import { Icon, PageHeader, ProgressBar } from '../components/ui';
import { markVisited } from '../lib/progress';

/* ---------------------------------------------------------------- model */
interface Host { id: string; name: string; ip: string; mac: string; wan?: boolean; x: number; y: number; icon: string }
const GW_LAN_MAC = 'AA:BB:CC:00:00:01';
const GW_WAN_MAC = 'AA:BB:CC:FF:00:02';
const ISP_MAC = '00:1A:2B:3C:4D:5E';

export const HOSTS: Host[] = [
  { id: 'pc1', name: 'PC-Ahmed', ip: '192.168.1.10', mac: 'AA:BB:CC:00:00:10', x: 70, y: 60, icon: 'Monitor' },
  { id: 'pc2', name: 'PC-Sara', ip: '192.168.1.11', mac: 'AA:BB:CC:00:00:11', x: 70, y: 160, icon: 'Monitor' },
  { id: 'pc3', name: 'PC-Karim', ip: '192.168.1.12', mac: 'AA:BB:CC:00:00:12', x: 70, y: 260, icon: 'Monitor' },
  { id: 'srv', name: 'Serveur-Fichiers', ip: '192.168.1.50', mac: 'AA:BB:CC:00:00:50', x: 290, y: 272, icon: 'Server' },
  { id: 'web', name: 'Serveur-Web (Internet)', ip: '93.184.216.34', mac: 'DE:AD:BE:EF:00:34', wan: true, x: 750, y: 160, icon: 'Server' },
];
const FIXED = {
  sw: { id: 'sw', x: 290, y: 160, icon: 'Split', label: { fr: 'Commutateur', ar: 'المبدّل' } },
  router: { id: 'router', x: 490, y: 160, icon: 'Router', label: { fr: 'Routeur', ar: 'الموجّه' } },
  cloud: { id: 'cloud', x: 625, y: 160, icon: 'Cloud', label: { fr: 'Internet', ar: 'الإنترنت' } },
} as const;
const LINKS: [string, string][] = [['pc1', 'sw'], ['pc2', 'sw'], ['pc3', 'sw'], ['srv', 'sw'], ['sw', 'router'], ['router', 'cloud'], ['cloud', 'web']];

const SERVICES = [
  { id: 'http', name: 'HTTP', port: 80, app: 'POST /message HTTP/1.1' },
  { id: 'https', name: 'HTTPS', port: 443, app: 'POST /message HTTP/1.1 (TLS)' },
  { id: 'ftp', name: 'FTP', port: 21, app: 'STOR message.txt' },
  { id: 'ssh', name: 'SSH', port: 22, app: 'SSH-2.0 channel data' },
];

const phaseOf = { encap: 'sim_encap', transit: 'sim_transit', decap: 'sim_decap' } as const;
const PDU: Record<number, L> = {
  7: { fr: 'Données', ar: 'بيانات' }, 6: { fr: 'Données', ar: 'بيانات' }, 5: { fr: 'Données', ar: 'بيانات' },
  4: { fr: 'Segment', ar: 'مقطع (Segment)' }, 3: { fr: 'Paquet', ar: 'حزمة (Packet)' }, 2: { fr: 'Trame', ar: 'إطار (Frame)' }, 1: { fr: 'Bits', ar: 'بتات (Bits)' },
};
const ENCAP: Record<number, L> = {
  7: { fr: 'L’application prépare les données à envoyer : ici votre message, présenté comme une requête applicative.', ar: 'يجهّز التطبيق البيانات المراد إرسالها: هنا رسالتك على شكل طلب تطبيقي.' },
  6: { fr: 'La couche Présentation encode le message en UTF-8 et peut le compresser et le chiffrer (TLS).', ar: 'تقوم طبقة العرض بترميز الرسالة بصيغة UTF-8 ويمكنها ضغطها وتشفيرها (TLS).' },
  5: { fr: 'La couche Session ouvre et maintient le dialogue entre les deux machines (identifiant de session).', ar: 'تفتح طبقة الجلسة الحوار بين الجهازين وتحافظ عليه (معرّف الجلسة).' },
  4: { fr: 'La couche Transport ajoute l’en-tête TCP : ports source et destination, numéro de séquence, indicateurs. Les données deviennent un segment.', ar: 'تضيف طبقة النقل ترويسة TCP: منفذا المصدر والوجهة ورقم التسلسل والأعلام. تصبح البيانات مقطعًا (Segment).' },
  3: { fr: 'La couche Réseau ajoute l’en-tête IP : adresses IP source et destination, TTL. Le segment devient un paquet.', ar: 'تضيف طبقة الشبكة ترويسة IP: عنواني IP للمصدر والوجهة وTTL. يصبح المقطع حزمة (Packet).' },
  2: { fr: 'La couche Liaison de données ajoute l’en-tête Ethernet (adresses MAC) et le FCS en fin de trame. Le paquet devient une trame.', ar: 'تضيف طبقة ارتباط البيانات ترويسة Ethernet (عناوين MAC) وحقل FCS في النهاية. تصبح الحزمة إطارًا (Frame).' },
  1: { fr: 'La couche Physique convertit la trame en bits (signaux électriques, optiques ou radio) émis sur le support.', ar: 'تحوّل الطبقة الفيزيائية الإطار إلى بتات (إشارات كهربائية أو ضوئية أو راديوية) تُرسل عبر الوسط.' },
};
const DECAP: Record<number, L> = {
  1: { fr: 'La carte réseau de destination reçoit les signaux et reconstitue la suite de bits, donc la trame.', ar: 'تستقبل بطاقة الشبكة في الوجهة الإشارات وتعيد بناء سلسلة البتات أي الإطار.' },
  2: { fr: 'La couche Liaison vérifie que l’adresse MAC de destination est la sienne et contrôle le FCS, puis retire l’en-tête Ethernet.', ar: 'تتحقق طبقة ارتباط البيانات من أن عنوان MAC للوجهة هو عنوانها وتفحص FCS ثم تزيل ترويسة Ethernet.' },
  3: { fr: 'La couche Réseau vérifie l’adresse IP de destination puis retire l’en-tête IP.', ar: 'تتحقق طبقة الشبكة من عنوان IP للوجهة ثم تزيل ترويسة IP.' },
  4: { fr: 'La couche Transport lit le port de destination pour choisir l’application, contrôle la séquence puis retire l’en-tête TCP.', ar: 'تقرأ طبقة النقل منفذ الوجهة لاختيار التطبيق وتفحص التسلسل ثم تزيل ترويسة TCP.' },
  5: { fr: 'La couche Session rattache les données à la session ouverte entre les deux machines.', ar: 'تربط طبقة الجلسة البيانات بالجلسة المفتوحة بين الجهازين.' },
  6: { fr: 'La couche Présentation déchiffre, décompresse et décode l’UTF-8.', ar: 'تفك طبقة العرض التشفير والضغط وتفكّ ترميز UTF-8.' },
  7: { fr: 'L’application reçoit le message d’origine : la communication a réussi.', ar: 'يستلم التطبيق الرسالة الأصلية: نجح الاتصال.' },
};
const TRANSIT: Record<string, L> = {
  sw: { fr: 'Le commutateur (couche 2) lit l’adresse MAC de destination dans la trame et la transmet uniquement vers le port concerné. Il ne regarde pas l’IP.', ar: 'يقرأ المبدّل (الطبقة 2) عنوان MAC للوجهة في الإطار ويحوّله إلى المنفذ المعني فقط. لا ينظر إلى عنوان IP.' },
  router: { fr: 'Le routeur (couche 3) retire l’en-tête Ethernet, lit l’adresse IP de destination, décrémente le TTL, choisit la route puis encapsule le paquet dans une nouvelle trame avec de nouvelles adresses MAC.', ar: 'ينزع الموجّه (الطبقة 3) ترويسة Ethernet ويقرأ عنوان IP للوجهة وينقص TTL ويختار المسار ثم يغلّف الحزمة في إطار جديد بعناوين MAC جديدة.' },
  cloud: { fr: 'Le paquet traverse Internet : plusieurs routeurs le relaient de proche en proche. Les adresses IP ne changent pas, le TTL diminue à chaque saut.', ar: 'تعبر الحزمة الإنترنت: تنقلها عدة موجّهات قفزة بعد أخرى. لا تتغير عناوين IP بينما ينقص TTL عند كل قفزة.' },
  host: { fr: 'Le signal arrive sur la carte réseau de la machine de destination.', ar: 'تصل الإشارة إلى بطاقة الشبكة في جهاز الوجهة.' },
};

function crc32(bytes: Uint8Array): string {
  let c, crc = 0xffffffff;
  for (let n = 0; n < bytes.length; n++) {
    c = (crc ^ bytes[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return '0x' + ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0').toUpperCase();
}

interface Ctx { msg: string; srcIp: string; dstIp: string; srcMac: string; dstMac: string; ttl: number; port: number; app: string; fcs: string; bits: string; bytes: number }
function headerFields(layer: number, c: Ctx): { name: string; fields: [string, string][] } {
  switch (layer) {
    case 7: return { name: 'Application', fields: [['Requête', c.app], ['Message', c.msg]] };
    case 6: return { name: 'Présentation', fields: [['Encodage', 'UTF-8'], ['Taille', c.bytes + ' octets'], ['Compression', 'aucune'], ['Chiffrement', c.port === 443 || c.port === 22 ? 'TLS/SSH (simulé)' : 'aucun']] };
    case 5: return { name: 'Session', fields: [['ID session', '0x5A1E'], ['État', 'ESTABLISHED']] };
    case 4: return { name: 'TCP', fields: [['Port source', '50432'], ['Port destination', String(c.port)], ['N° séquence', '1000'], ['Indicateurs', 'PSH, ACK'], ['Fenêtre', '64240']] };
    case 3: return { name: 'IPv4', fields: [['Version', '4'], ['TTL', String(c.ttl)], ['Protocole', '6 (TCP)'], ['IP source', c.srcIp], ['IP destination', c.dstIp]] };
    case 2: return { name: 'Ethernet II', fields: [['MAC destination', c.dstMac], ['MAC source', c.srcMac], ['EtherType', '0x0800 (IPv4)'], ['FCS (CRC-32)', c.fcs]] };
    default: return { name: 'Bits', fields: [['Signal', 'NRZ / PAM-5 / OFDM'], ['Premiers bits', c.bits]] };
  }
}

interface Step { phase: 'encap' | 'transit' | 'decap'; layer?: number; node: string; nodeIdx: number; title: L; text: L; present: number[]; ctx: Ctx; focus?: number }

function buildSteps(src: Host, dst: Host, msg: string, svc: (typeof SERVICES)[number]): { steps: Step[]; path: string[] } {
  const wanDst = !!dst.wan;
  const wanSrc = !!src.wan;
  let path: string[];
  let macs: [string, string][];
  let ttls: number[];
  if (!wanDst && !wanSrc) {
    path = [src.id, 'sw', dst.id];
    macs = [[src.mac, dst.mac], [src.mac, dst.mac], [src.mac, dst.mac]];
    ttls = [64, 64, 64];
  } else if (wanDst) {
    path = [src.id, 'sw', 'router', 'cloud', dst.id];
    macs = [[src.mac, GW_LAN_MAC], [src.mac, GW_LAN_MAC], [src.mac, GW_LAN_MAC], [GW_WAN_MAC, ISP_MAC], [ISP_MAC, dst.mac]];
    ttls = [64, 64, 64, 63, 55];
  } else {
    path = [src.id, 'cloud', 'router', 'sw', dst.id];
    macs = [[src.mac, ISP_MAC], [ISP_MAC, GW_WAN_MAC], [ISP_MAC, GW_WAN_MAC], [GW_LAN_MAC, dst.mac], [GW_LAN_MAC, dst.mac]];
    ttls = [64, 56, 56, 55, 55];
  }
  const bytesArr = new TextEncoder().encode(msg);
  const bits = Array.from(bytesArr.slice(0, 4)).map((b) => b.toString(2).padStart(8, '0')).join(' ') + (bytesArr.length > 4 ? ' …' : '');
  const mk = (i: number): Ctx => ({ msg, srcIp: src.ip, dstIp: dst.ip, srcMac: macs[i][0], dstMac: macs[i][1], ttl: ttls[i], port: svc.port, app: svc.app, fcs: crc32(bytesArr), bits, bytes: bytesArr.length });
  const range = (from: number, to: number) => { const r: number[] = []; for (let n = from; n >= to; n--) r.push(n); return r; };
  const steps: Step[] = [];
  const last = path.length - 1;
  for (let L = 7; L >= 1; L--) {
    steps.push({ phase: 'encap', layer: L, node: path[0], nodeIdx: 0, title: { fr: `Encapsulation — couche ${L}`, ar: `التغليف — الطبقة ${L}` }, text: ENCAP[L], present: range(7, L), ctx: mk(0), focus: L });
  }
  for (let i = 1; i <= last; i++) {
    const id = path[i];
    const kind = id === 'sw' ? 'sw' : id === 'router' ? 'router' : id === 'cloud' ? 'cloud' : 'host';
    const label = kind === 'host' ? dst.name : (FIXED as Record<string, { label: L }>)[id].label[kind === 'sw' ? 'fr' : 'fr'];
    const labelAr = kind === 'host' ? dst.name : (FIXED as Record<string, { label: L }>)[id].label.ar;
    steps.push({ phase: 'transit', node: id, nodeIdx: i, title: { fr: `Transit — ${label}`, ar: `العبور — ${labelAr}` }, text: TRANSIT[kind], present: range(7, 1), ctx: mk(i), focus: kind === 'sw' ? 2 : kind === 'router' ? 3 : undefined });
  }
  for (let L = 1; L <= 7; L++) {
    steps.push({ phase: 'decap', layer: L, node: path[last], nodeIdx: last, title: { fr: `Décapsulation — couche ${L}`, ar: `فك التغليف — الطبقة ${L}` }, text: DECAP[L], present: range(7, L), ctx: mk(last), focus: L });
  }
  return { steps, path };
}

/* ------------------------------------------------------------ rendering */
function posOf(id: string): { x: number; y: number } {
  const h = HOSTS.find((x) => x.id === id);
  if (h) return { x: h.x, y: h.y };
  const f = (FIXED as Record<string, { x: number; y: number }>)[id];
  return { x: f.x, y: f.y };
}

function Topology({ step, path, srcId, dstId }: { step: Step | null; path: string[]; srcId: string; dstId: string }) {
  const { tr, lang } = useLang();
  const onPath = new Set<string>();
  for (let i = 0; i < path.length - 1; i++) onPath.add([path[i], path[i + 1]].sort().join('|'));
  const pk = step ? posOf(step.node) : posOf(srcId);
  const color = step?.layer ? OSI.find((o) => o.n === step.layer)!.color : '#22d3ee';
  const nodeBox = (id: string, label: string, icon: string, active: boolean, role?: string) => {
    const p = posOf(id);
    return (
      <g key={id} transform={`translate(${p.x},${p.y})`}>
        <rect x={-30} y={-24} width={60} height={48} rx={12} fill={active ? '#12335f' : '#0f1b3d'} stroke={active ? '#22d3ee' : '#475b8a'} strokeWidth={active ? 2.5 : 1.5} />
        <g transform="translate(-14,-14)" style={{ color: active ? '#22d3ee' : '#94a3b8' }}><Icon name={icon} size={28} /></g>
        <text y={42} textAnchor="middle" fontSize="11.5" fill="#e2e8f0" fontWeight="600">{label}</text>
        {role && <text y={-30} textAnchor="middle" fontSize="10" fill="#22d3ee" fontWeight="700">{role}</text>}
      </g>
    );
  };
  return (
    <svg viewBox="0 0 810 330" className="w-full rounded-xl bg-navy-950/60" role="img" aria-label="network" dir="ltr" data-testid="sim-topology">
      {LINKS.map(([a, b]) => {
        const A = posOf(a), B = posOf(b);
        const act = onPath.has([a, b].sort().join('|'));
        return <line key={a + b} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={act ? '#22d3ee' : '#334777'} strokeWidth={act ? 3 : 2} className={act ? 'flow-line' : ''} />;
      })}
      {HOSTS.map((h) => nodeBox(h.id, h.name.replace(' (Internet)', ''), h.icon, path.includes(h.id), h.id === srcId ? (lang === 'ar' ? 'المصدر' : 'SOURCE') : h.id === dstId ? (lang === 'ar' ? 'الوجهة' : 'DEST.') : undefined))}
      {Object.values(FIXED).map((f) => nodeBox(f.id, tr(f.label), f.icon, path.includes(f.id)))}
      {step && (
        <g style={{ transform: `translate(${pk.x}px, ${pk.y - 44}px)`, transition: 'transform .8s ease-in-out' }} data-testid="sim-packet">
          <circle r={13} fill={color} opacity={0.25} className="pulse-glow" />
          <rect x={-10} y={-7} width={20} height={14} rx={3} fill={color} stroke="#fff" strokeWidth={1.5} />
          <path d="M-10 -7 L0 1 L10 -7" fill="none" stroke="#04122e" strokeWidth={1.4} />
        </g>
      )}
    </svg>
  );
}

function PacketBar({ step }: { step: Step }) {
  const present = new Set(step.present);
  const cell = (layer: number, label: string) => {
    const o = OSI.find((x) => x.n === layer)!;
    const on = present.has(layer);
    return (
      <div key={layer} className={'rounded-md border px-2 py-2 text-center text-[11px] font-bold transition-all ' + (on ? '' : 'opacity-20')} style={{ background: o.color + (step.focus === layer ? '66' : '26'), borderColor: o.color, color: '#fff', outline: step.focus === layer ? '2px solid #fff' : 'none' }}>{label}</div>
    );
  };
  return (
    <div className="flex items-stretch gap-1 overflow-x-auto" dir="ltr" aria-label="packet structure">
      {cell(2, 'ETH')}{cell(3, 'IP')}{cell(4, 'TCP')}{cell(5, 'SESS')}{cell(6, 'PRES')}
      <div className="min-w-[4.5rem] flex-1 rounded-md border px-2 py-2 text-center text-[11px] font-bold" style={{ background: '#0ea5e933', borderColor: '#0ea5e9' }}>DATA</div>
      {cell(2, 'FCS')}
    </div>
  );
}

export function SimulatorPanel({ compact = false }: { compact?: boolean }) {
  const { t, tr, lang } = useLang();
  const [srcId, setSrcId] = useState('pc1');
  const [dstId, setDstId] = useState('web');
  const [msg, setMsg] = useState('Bonjour réseau !');
  const [svcId, setSvcId] = useState('http');
  const [speed, setSpeed] = useState(1800);
  const [run, setRun] = useState<{ steps: Step[]; path: string[] } | null>(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const src = HOSTS.find((h) => h.id === srcId)!;
  const dst = HOSTS.find((h) => h.id === dstId)!;
  const svc = SERVICES.find((s) => s.id === svcId)!;

  useEffect(() => {
    if (!playing || !run) return;
    if (i >= run.steps.length - 1) { setPlaying(false); return; }
    timer.current = window.setTimeout(() => setI((x) => x + 1), speed);
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, [playing, i, run, speed]);

  const start = () => {
    if (srcId === dstId) return setErr(t('sim_same'));
    if (src.wan && dst.wan) return setErr(t('sim_same'));
    if (!msg.trim()) return setErr(t('sim_empty'));
    setErr(null);
    const built = buildSteps(src, dst, msg.trim(), svc);
    setRun(built);
    setI(0);
    setPlaying(true);
    markVisited('simulator');
  };
  const reset = () => { setRun(null); setPlaying(false); setI(0); };
  const restart = () => { if (run) { setI(0); setPlaying(true); } };

  const step = run ? run.steps[Math.min(i, run.steps.length - 1)] : null;
  const finished = !!run && i >= run.steps.length - 1;
  const shown = step ? step.present.slice().sort((a, b) => a - b) : [];

  return (
    <div className="space-y-5">
      <div className="card grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div><label className="label" htmlFor="sim-src">{t('sim_source')}</label>
          <select id="sim-src" className="select" value={srcId} onChange={(e) => { setSrcId(e.target.value); reset(); }} data-testid="sim-src">
            {HOSTS.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.ip})</option>)}
          </select></div>
        <div><label className="label" htmlFor="sim-dst">{t('sim_dest')}</label>
          <select id="sim-dst" className="select" value={dstId} onChange={(e) => { setDstId(e.target.value); reset(); }} data-testid="sim-dst">
            {HOSTS.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.ip})</option>)}
          </select></div>
        <div><label className="label" htmlFor="sim-svc">{t('sim_service')}</label>
          <select id="sim-svc" className="select" value={svcId} onChange={(e) => { setSvcId(e.target.value); reset(); }}>
            {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.port}</option>)}
          </select></div>
        <div><label className="label" htmlFor="sim-msg">{t('sim_message')}</label>
          <input id="sim-msg" className="input" value={msg} maxLength={60} placeholder={t('sim_message_ph')} onChange={(e) => { setMsg(e.target.value); reset(); }} data-testid="sim-msg" /></div>
        <div className="flex flex-wrap items-center gap-2 md:col-span-2 xl:col-span-4">
          {!run && <button className="btn btn-primary" onClick={start} data-testid="sim-start"><Icon name="Play" size={16} />{t('sim_start')}</button>}
          {run && !finished && (
            <button className="btn btn-primary" onClick={() => setPlaying(!playing)} data-testid="sim-pause">
              <Icon name={playing ? 'Pause' : 'Play'} size={16} />{playing ? t('pause') : t('resume')}
            </button>
          )}
          {run && <button className="btn btn-ghost" onClick={restart} data-testid="sim-restart"><Icon name="Restart" size={16} />{t('restart')}</button>}
          {run && <button className="btn btn-ghost btn-sm" disabled={i === 0} onClick={() => { setPlaying(false); setI(i - 1); }} data-testid="sim-prev"><Icon name="Prev" size={14} className="rtl:rotate-180" />{t('previous')}</button>}
          {run && <button className="btn btn-ghost btn-sm" disabled={finished} onClick={() => { setPlaying(false); setI(i + 1); }} data-testid="sim-next">{t('next')}<Icon name="Next" size={14} className="rtl:rotate-180" /></button>}
          {run && <button className="btn btn-ghost btn-sm" onClick={reset}>{t('reset')}</button>}
          <label className="ms-auto flex items-center gap-2 text-sm text-slate-300">{t('sim_speed')}
            <input type="range" min={600} max={3500} step={100} value={4100 - speed} onChange={(e) => setSpeed(4100 - Number(e.target.value))} aria-label={t('sim_speed')} />
          </label>
        </div>
        {err && <p className="text-sm font-semibold text-bad md:col-span-2 xl:col-span-4" role="alert">{err}</p>}
        <p className="muted text-xs md:col-span-2 xl:col-span-4">{t('sim_intro')}</p>
      </div>

      <Topology step={step} path={run?.path ?? []} srcId={srcId} dstId={dstId} />

      {!step && (
        <div className="card text-center text-slate-400"><Icon name="Send" size={30} className="mx-auto mb-2 text-cyan-glow" />{t('sim_press_start')}</div>
      )}

      {step && run && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2" data-testid="sim-step">
          <div className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={'badge ' + (step.phase === 'encap' ? 'badge-info' : step.phase === 'decap' ? 'badge-ok' : 'badge-warn')}>{t(phaseOf[step.phase])}</span>
              <span className="muted text-sm">{t('sim_step')} {i + 1}/{run.steps.length}</span>
            </div>
            <ProgressBar value={((i + 1) / run.steps.length) * 100} />
            <h3 className="h2" data-testid="sim-title">{tr(step.title)}</h3>
            {step.layer && <p className="muted text-sm">{tr(OSI.find((o) => o.n === step.layer)!.name)} · PDU : <b className="text-white">{tr(PDU[step.layer])}</b></p>}
            <div><div className="label">{t('sim_explain')}</div><p>{tr(step.text)}</p></div>
            <PacketBar step={step} />
            {finished && <p className="rounded-lg border border-ok/40 bg-ok/10 p-3 font-semibold text-ok" data-testid="sim-done">{t('sim_done')} « {step.ctx.msg} »</p>}
          </div>
          <div className="card space-y-2">
            <div className="label">{t('sim_headers')}</div>
            <div className="space-y-2" data-testid="sim-headers">
              {shown.map((L) => {
                const h = headerFields(L, step.ctx);
                const o = OSI.find((x) => x.n === L)!;
                const focus = step.focus === L;
                return (
                  <div key={L} className="rounded-lg border p-2 text-sm" style={{ borderColor: o.color + (focus ? '' : '66'), background: o.color + (focus ? '30' : '12') }}>
                    <div className="mb-1 flex items-center justify-between font-bold"><span style={{ color: o.color }}>L{L} · {h.name}</span>{focus && <span className="badge badge-info">{step.phase === 'decap' ? '−' : '+'}</span>}</div>
                    {!compact || focus ? (
                      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
                        {h.fields.map(([k, v]) => (<div key={k} className="contents"><dt className="text-slate-400">{lang === 'ar' ? (FIELD_AR[k] ?? k) : k}</dt><dd className="mono">{v}</dd></div>))}
                      </dl>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {run && !compact && (
        <div className="flex flex-wrap gap-1.5" role="list">
          {run.steps.map((s, k) => (
            <button key={k} role="listitem" className={'rounded-md border px-2 py-1 text-[11px] font-bold ' + (k === i ? 'border-cyan-glow bg-cyan-glow/20 text-white' : 'border-slate-600/40 text-slate-400')} onClick={() => { setPlaying(false); setI(k); }}>
              {s.phase === 'encap' ? '↓' : s.phase === 'decap' ? '↑' : '→'} {s.layer ?? k - 6}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const FIELD_AR: Record<string, string> = {
  'Requête': 'الطلب', 'Message': 'الرسالة', 'Encodage': 'الترميز', 'Taille': 'الحجم', 'Compression': 'الضغط', 'Chiffrement': 'التشفير',
  'ID session': 'معرّف الجلسة', 'État': 'الحالة', 'Port source': 'منفذ المصدر', 'Port destination': 'منفذ الوجهة', 'N° séquence': 'رقم التسلسل',
  'Indicateurs': 'الأعلام', 'Fenêtre': 'النافذة', 'Version': 'الإصدار', 'Protocole': 'البروتوكول', 'IP source': 'IP المصدر', 'IP destination': 'IP الوجهة',
  'MAC destination': 'MAC الوجهة', 'MAC source': 'MAC المصدر', 'Signal': 'الإشارة', 'Premiers bits': 'أول البتات',
};

export default function Simulator() {
  const { t } = useLang();
  return (
    <div>
      <PageHeader icon="Send" title={t('sim_title')} subtitle={t('sim_intro')} />
      <SimulatorPanel />
    </div>
  );
}
