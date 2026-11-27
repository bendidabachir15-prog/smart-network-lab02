import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useLang, type L } from '../lib/i18n';
import { Link } from '../lib/router';
import { IP_LESSONS } from '../data/lessons';
import { calculate, inSameNetwork, maskFromPrefix, parseIPv4, prefixForHosts, subnets, toDotted, validate, type IpResult } from '../lib/ip';
import { Bullets, Icon, Mono, PageHeader, Tabs } from '../components/ui';
import { markVisited } from '../lib/progress';

type Tab = 'lessons' | 'calc' | 'subnet' | 'exercises';
const fmt = (n: number) => n.toLocaleString('fr-FR');

function BinaryRow({ bits, prefix, label }: { bits: string; prefix: number; label: string }) {
  const chars = bits.replace(/\./g, '').split('');
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="w-24 shrink-0 text-xs font-semibold uppercase text-slate-400">{label}</span>
      <span className="mono text-sm tracking-wide" dir="ltr">
        {chars.map((c, i) => (
          <span key={i} className={i < prefix ? 'text-cyan-glow' : 'text-slate-400'}>{c}{(i + 1) % 8 === 0 && i < 31 ? '.' : ''}</span>
        ))}
      </span>
    </div>
  );
}

function Row({ label, value, testId }: { label: string; value: ReactNode; testId?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-slate-600/20 py-2 last:border-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-end font-semibold text-white" data-testid={testId}>{value}</span>
    </div>
  );
}

/** The IPv4 calculator (also embedded in presentation mode). */
export function IpCalculator() {
  const { t } = useLang();
  const [ip, setIp] = useState('192.168.1.10');
  const [prefix, setPrefix] = useState('24');
  const [applied, setApplied] = useState<{ ip: string; prefix: string }>({ ip: '192.168.1.10', prefix: '24' });
  const v = useMemo(() => validate(applied.ip, applied.prefix), [applied]);
  const r: IpResult | null = v.ok ? calculate(v.ip, v.prefix) : null;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    setApplied({ ip, prefix });
    markVisited('ip-calc');
  };
  const errMsg = !v.ok ? (v.error === 'ip' ? t('ip_err_ip') : v.error === 'prefix' ? t('ip_err_prefix') : t('ip_err_empty')) : null;
  const specialKey = r?.special ? (('ip_special_' + r.special.replace(/-/g, '_')) as 'ip_special_loopback') : null;
  const presets: [string, string][] = [['192.168.1.10', '24'], ['10.0.0.5', '8'], ['172.16.45.9', '20'], ['200.10.20.130', '26'], ['8.8.8.8', '32'], ['192.168.1.5', '31']];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <form className="card space-y-4" onSubmit={submit} noValidate>
        <div>
          <label className="label" htmlFor="ip-in">{t('ip_address')}</label>
          <input id="ip-in" className="input mono" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="192.168.1.10" inputMode="decimal" autoComplete="off" data-testid="ip-input" />
        </div>
        <div>
          <label className="label" htmlFor="ip-prefix">{t('ip_prefix')}</label>
          <input id="ip-prefix" className="input mono" value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="24" inputMode="numeric" autoComplete="off" data-testid="prefix-input" />
        </div>
        <button type="submit" className="btn btn-primary w-full" data-testid="ip-calc"><Icon name="Calculator" size={16} />{t('ip_calculate')}</button>
        <div>
          <div className="label">{t('ip_presets')}</div>
          <div className="flex flex-wrap gap-1.5">
            {presets.map(([a, p]) => (
              <button type="button" key={a + p} className="badge hover:border-cyan-glow" onClick={() => { setIp(a); setPrefix(p); setApplied({ ip: a, prefix: p }); markVisited('ip-calc'); }}>{a}/{p}</button>
            ))}
          </div>
        </div>
      </form>
      <div className="card" data-testid="ip-result">
        {errMsg && <p className="rounded-lg border border-bad/40 bg-bad/10 p-3 font-semibold text-bad" role="alert" data-testid="ip-error">{errMsg}</p>}
        {r && (
          <div className="space-y-4">
            <div className="grid gap-x-8 md:grid-cols-2">
              <div>
                <Row label={t('ip_mask')} value={<Mono>{r.mask}</Mono>} testId="r-mask" />
                <Row label={t('ip_wildcard')} value={<Mono>{r.wildcard}</Mono>} />
                <Row label={t('ip_network')} value={<Mono>{r.network}</Mono>} testId="r-network" />
                <Row label={t('ip_broadcast')} value={<Mono>{r.broadcast}</Mono>} testId="r-broadcast" />
              </div>
              <div>
                <Row label={t('ip_first')} value={<Mono>{r.firstHost}</Mono>} testId="r-first" />
                <Row label={t('ip_last')} value={<Mono>{r.lastHost}</Mono>} testId="r-last" />
                <Row label={t('ip_hosts')} value={fmt(r.usableHosts)} testId="r-hosts" />
                <Row label={t('ip_total')} value={fmt(r.totalAddresses)} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-info" data-testid="r-class">{t('ip_class')} {r.ipClass}{r.ipClass === 'D' ? ' · multicast' : r.ipClass === 'E' ? ' · reserved' : ''}</span>
              <span className={'badge ' + (r.isPrivate ? 'badge-warn' : 'badge-ok')} data-testid="r-scope">{r.isPrivate ? t('ip_private') : t('ip_public')}</span>
              {specialKey && <span className="badge badge-bad">{t('ip_note_special')} : {t(specialKey)}</span>}
            </div>
            {r.prefix === 31 && <p className="text-sm text-warn">{t('ip_note_31')}</p>}
            {r.prefix === 32 && <p className="text-sm text-warn">{t('ip_note_32')}</p>}
            <div className="space-y-1.5 rounded-xl bg-navy-950/60 p-3">
              <div className="label">{t('ip_binary')} <span className="normal-case text-cyan-glow">({t('ip_net_bits')} /{r.prefix})</span></div>
              <BinaryRow bits={r.binaryIp} prefix={r.prefix} label="IP" />
              <BinaryRow bits={r.binaryMask} prefix={r.prefix} label={t('ip_mask')} />
              <BinaryRow bits={r.binaryNetwork} prefix={r.prefix} label={t('ip_network')} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SubnetTab() {
  const { t } = useLang();
  const [ip, setIp] = useState('192.168.1.0');
  const [prefix, setPrefix] = useState('24');
  const [np, setNp] = useState(26);
  const [hosts, setHosts] = useState('50');
  const v = validate(ip, prefix);
  const base = v.ok ? calculate(v.ip, v.prefix) : null;
  const list = v.ok && np > v.prefix ? subnets(v.ip, v.prefix, np) : [];
  const total = v.ok && np > v.prefix ? Math.pow(2, np - v.prefix) : 0;
  const h = Number(hosts);
  const hostsOk = /^\d+$/.test(hosts) && h >= 1 && h <= 4294967294;
  const p = hostsOk ? prefixForHosts(h) : null;

  useEffect(() => { if (v.ok && np <= v.prefix) setNp(Math.min(30, v.prefix + 1)); }, [v.ok && v.prefix]); // eslint-disable-line

  return (
    <div className="space-y-5">
      <div className="card grid gap-4 md:grid-cols-3">
        <div><label className="label" htmlFor="sn-ip">{t('ip_network')}</label><input id="sn-ip" className="input mono" value={ip} onChange={(e) => setIp(e.target.value)} data-testid="sn-ip" /></div>
        <div><label className="label" htmlFor="sn-p">{t('ip_prefix')}</label><input id="sn-p" className="input mono" value={prefix} onChange={(e) => setPrefix(e.target.value)} data-testid="sn-prefix" /></div>
        <div><label className="label" htmlFor="sn-np">{t('ip_split_to')}</label>
          <select id="sn-np" className="select" value={np} onChange={(e) => setNp(Number(e.target.value))} data-testid="sn-new">
            {Array.from({ length: 31 - (v.ok ? v.prefix + 1 : 1) }, (_, k) => (v.ok ? v.prefix + 1 : 1) + k).filter((x) => x <= 30).map((x) => <option key={x} value={x}>/{x}</option>)}
          </select></div>
        {!v.ok && <p className="text-sm font-semibold text-bad md:col-span-3" role="alert">{v.error === 'ip' ? t('ip_err_ip') : v.error === 'prefix' ? t('ip_err_prefix') : t('ip_err_empty')}</p>}
      </div>
      {base && list.length > 0 && (
        <div className="card overflow-x-auto" data-testid="sn-table">
          <p className="mb-2 text-sm text-slate-300"><b className="text-white">{fmt(total)}</b> {t('ip_subnet_count')} · {fmt(list[0].usableHosts)} {t('ip_hosts').toLowerCase()} / {t('ip_mask').toLowerCase()} <Mono>{list[0].mask}</Mono>{total > list.length ? ` · (${list.length}/${fmt(total)})` : ''}</p>
          <table className="tbl">
            <thead><tr><th>#</th><th>{t('ip_network')}</th><th>{t('ip_first')}</th><th>{t('ip_last')}</th><th>{t('ip_broadcast')}</th></tr></thead>
            <tbody>{list.map((s, k) => <tr key={s.network}><td>{k + 1}</td><td><Mono>{s.network}/{s.prefix}</Mono></td><td><Mono>{s.firstHost}</Mono></td><td><Mono>{s.lastHost}</Mono></td><td><Mono>{s.broadcast}</Mono></td></tr>)}</tbody>
          </table>
        </div>
      )}
      <div className="card">
        <h3 className="h3 mb-3">{t('ip_vlsm_title')}</h3>
        <div className="grid items-end gap-4 md:grid-cols-[14rem_1fr]">
          <div><label className="label" htmlFor="vl-h">{t('ip_hosts_needed')}</label><input id="vl-h" className="input mono" value={hosts} onChange={(e) => setHosts(e.target.value)} inputMode="numeric" data-testid="vl-hosts" /></div>
          <div className="text-slate-200" data-testid="vl-result" aria-live="polite">
            {p !== null ? (() => {
              const r = calculate(0, p);
              return <span>{t('ip_suggested')} : <b className="text-cyan-glow">/{p}</b> → <Mono>{r.mask}</Mono> · {fmt(r.usableHosts)} {t('ip_hosts').toLowerCase()} · {32 - p} {t('ip_host_bits')}</span>;
            })() : <span className="text-bad">{t('ip_err_prefix')}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- lessons */
function LessonsTab() {
  const { t, tr, trl } = useLang();
  const [id, setId] = useState(IP_LESSONS[0].id);
  const lesson = IP_LESSONS.find((l) => l.id === id)!;
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <nav className="card h-fit space-y-1 p-2" aria-label={t('ip_tab_lessons')}>
        {IP_LESSONS.map((l, i) => (
          <button key={l.id} className="navlink w-full text-start" aria-current={id === l.id ? 'page' : undefined} onClick={() => setId(l.id)} data-testid={'ip-lesson-' + l.id}>
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-cyan-glow/10 text-xs font-bold text-cyan-glow">{i + 1}</span><span>{tr(l.title)}</span>
          </button>
        ))}
      </nav>
      <article className="card space-y-4 fade-up" key={id} data-testid="ip-lesson">
        <h2 className="h2">{tr(lesson.title)}</h2>
        <p className="text-slate-200">{tr(lesson.body)}</p>
        <Bullets items={trl(lesson.points)} />
        {id === 'classes' && <ClassTable />}
        {id === 'public-private' && <PrivateTable />}
        {id === 'mask' && <MaskTable />}
        {lesson.example && <div className="rounded-xl border border-cyan-glow/30 bg-cyan-glow/5 p-3"><div className="label">{t('practical_example')}</div>{tr(lesson.example)}</div>}
        {lesson.tip && <div className="rounded-xl border border-warn/30 bg-warn/5 p-3 text-sm">💡 {tr(lesson.tip)}</div>}
        {['mask', 'cidr', 'subnetting', 'network-address', 'broadcast'].includes(id) && <p><button className="btn btn-ghost btn-sm" onClick={() => window.dispatchEvent(new CustomEvent('snl-ip-tab', { detail: 'calc' }))}><Icon name="Calculator" size={15} />{t('ip_open_calc')}</button></p>}
      </article>
    </div>
  );
}
function SimpleTable({ head, rows }: { head: string[]; rows: (string | L)[][] }) {
  const { tr } = useLang();
  return (
    <div className="overflow-x-auto"><table className="tbl"><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{typeof c === 'string' ? <Mono>{c}</Mono> : tr(c)}</td>)}</tr>)}</tbody></table></div>
  );
}
function ClassTable() {
  const { t } = useLang();
  return <SimpleTable head={[t('ip_class'), t('ip_range'), t('ip_default_mask'), t('ip_usage')]} rows={[
    ['A', '1.0.0.0 – 126.255.255.255', '255.0.0.0 (/8)', { fr: 'Très grands réseaux (16 777 214 hôtes)', ar: 'شبكات ضخمة (16 777 214 مضيفًا)' }],
    ['B', '128.0.0.0 – 191.255.255.255', '255.255.0.0 (/16)', { fr: 'Réseaux moyens (65 534 hôtes)', ar: 'شبكات متوسطة (65 534 مضيفًا)' }],
    ['C', '192.0.0.0 – 223.255.255.255', '255.255.255.0 (/24)', { fr: 'Petits réseaux (254 hôtes)', ar: 'شبكات صغيرة (254 مضيفًا)' }],
    ['D', '224.0.0.0 – 239.255.255.255', '—', { fr: 'Multidiffusion (multicast)', ar: 'البث المتعدد (multicast)' }],
    ['E', '240.0.0.0 – 255.255.255.255', '—', { fr: 'Réservée / expérimentale', ar: 'محجوزة / تجريبية' }],
  ]} />;
}
function PrivateTable() {
  const { t } = useLang();
  return <SimpleTable head={[t('ip_range'), 'CIDR', t('ip_class')]} rows={[
    ['10.0.0.0 – 10.255.255.255', '10.0.0.0/8', 'A'], ['172.16.0.0 – 172.31.255.255', '172.16.0.0/12', 'B'], ['192.168.0.0 – 192.168.255.255', '192.168.0.0/16', 'C'],
  ]} />;
}
function MaskTable() {
  const { t } = useLang();
  return <SimpleTable head={['CIDR', t('ip_mask'), t('ip_hosts')]} rows={[8, 16, 20, 24, 25, 26, 27, 28, 29, 30].map((p) => ['/' + p, toDotted(maskFromPrefix(p)), fmt(Math.pow(2, 32 - p) - 2)])} />;
}

/* ------------------------------------------------------------- exercises */
type ExKind = 'network' | 'broadcast' | 'hosts' | 'first' | 'last' | 'mask' | 'prefix' | 'same';
interface Ex { kind: ExKind; ip: string; ip2?: string; prefix: number; hosts?: number; answer: string }
const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const KINDS: ExKind[] = ['network', 'broadcast', 'hosts', 'first', 'last', 'mask', 'prefix', 'same'];

function makeExercise(kind?: ExKind): Ex {
  const k = kind ?? KINDS[rnd(0, KINDS.length - 1)];
  const prefix = rnd(16, 29);
  const bases = [() => `192.168.${rnd(0, 255)}.${rnd(1, 254)}`, () => `10.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(1, 254)}`, () => `172.${rnd(16, 31)}.${rnd(0, 255)}.${rnd(1, 254)}`];
  const ip = bases[rnd(0, 2)]();
  const r = calculate(parseIPv4(ip)!, prefix);
  switch (k) {
    case 'network': return { kind: k, ip, prefix, answer: r.network };
    case 'broadcast': return { kind: k, ip, prefix, answer: r.broadcast };
    case 'hosts': return { kind: k, ip, prefix, answer: String(r.usableHosts) };
    case 'first': return { kind: k, ip, prefix, answer: r.firstHost! };
    case 'last': return { kind: k, ip, prefix, answer: r.lastHost! };
    case 'mask': return { kind: k, ip, prefix, answer: r.mask };
    case 'prefix': { const hosts = rnd(5, 900); return { kind: k, ip, prefix, hosts, answer: '/' + prefixForHosts(hosts) }; }
    default: {
      const n = parseIPv4(r.network)!; const size = Math.pow(2, 32 - prefix);
      const same = Math.random() < 0.5;
      const other = same ? toDotted(n + rnd(1, size - 2)) : toDotted((n + size + rnd(1, Math.min(size - 2, 200))) >>> 0);
      return { kind: k, ip, ip2: other, prefix, answer: inSameNetwork(ip, other, prefix) ? 'yes' : 'no' };
    }
  }
}

function checkAnswer(ex: Ex, raw: string): boolean {
  const a = raw.trim().replace(/\s+/g, '');
  if (ex.kind === 'prefix') return a.replace(/^\//, '') === ex.answer.replace('/', '');
  if (ex.kind === 'hosts') return a.replace(/[ ., ]/g, '') === ex.answer;
  return a === ex.answer;
}

function ExercisesTab() {
  const { t, lang } = useLang();
  const [ex, setEx] = useState<Ex>(() => makeExercise());
  const [ans, setAns] = useState('');
  const [res, setRes] = useState<null | boolean>(null);
  const [score, setScore] = useState({ ok: 0, n: 0 });

  const question: Record<ExKind, L> = {
    network: { fr: `Quelle est l’adresse réseau de ${ex.ip}/${ex.prefix} ?`, ar: `ما هو عنوان الشبكة للعنوان ${ex.ip}/${ex.prefix}؟` },
    broadcast: { fr: `Quelle est l’adresse de diffusion de ${ex.ip}/${ex.prefix} ?`, ar: `ما هو عنوان البث للعنوان ${ex.ip}/${ex.prefix}؟` },
    hosts: { fr: `Combien d’hôtes utilisables dans le réseau ${ex.ip}/${ex.prefix} ?`, ar: `كم عدد المضيفين القابلين للاستخدام في الشبكة ${ex.ip}/${ex.prefix}؟` },
    first: { fr: `Quelle est la première adresse utilisable de ${ex.ip}/${ex.prefix} ?`, ar: `ما هو أول عنوان قابل للاستخدام في ${ex.ip}/${ex.prefix}؟` },
    last: { fr: `Quelle est la dernière adresse utilisable de ${ex.ip}/${ex.prefix} ?`, ar: `ما هو آخر عنوان قابل للاستخدام في ${ex.ip}/${ex.prefix}؟` },
    mask: { fr: `Donnez le masque en notation décimale pointée du préfixe /${ex.prefix}.`, ar: `اكتب القناع بالصيغة العشرية المنقوطة للبادئة /${ex.prefix}.` },
    prefix: { fr: `Quel est le plus petit préfixe (ex. /26) permettant de connecter ${ex.hosts} machines ?`, ar: `ما أصغر بادئة (مثل /26) تسمح بربط ${ex.hosts} جهازًا؟` },
    same: { fr: `${ex.ip} et ${ex.ip2} sont-elles dans le même réseau /${ex.prefix} ? (oui / non)`, ar: `هل العنوانان ${ex.ip} و${ex.ip2} في الشبكة نفسها /${ex.prefix}؟ (نعم / لا)` },
  };

  const explain = (): string => {
    const r = calculate(parseIPv4(ex.ip)!, ex.prefix);
    const f = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);
    switch (ex.kind) {
      case 'network': return f(`IP ET masque (${r.mask}), bit à bit : ${r.binaryIp} ET ${r.binaryMask} = ${r.binaryNetwork} → ${r.network}.`, `نطبّق AND بين العنوان والقناع (${r.mask}): ${r.binaryIp} AND ${r.binaryMask} = ${r.binaryNetwork} ← ${r.network}.`);
      case 'broadcast': return f(`On met tous les bits d’hôte à 1 : ${32 - ex.prefix} bits d’hôte à partir de ${r.network} → ${r.broadcast}.`, `نجعل كل بتات المضيف 1: ${32 - ex.prefix} بتًا انطلاقًا من ${r.network} ← ${r.broadcast}.`);
      case 'hosts': return f(`2^${32 - ex.prefix} − 2 = ${fmt(r.totalAddresses)} − 2 = ${fmt(r.usableHosts)} (on retire l’adresse réseau et la diffusion).`, `2^${32 - ex.prefix} − 2 = ${fmt(r.totalAddresses)} − 2 = ${fmt(r.usableHosts)} (نطرح عنوان الشبكة وعنوان البث).`);
      case 'first': return f(`Première adresse utilisable = adresse réseau + 1 = ${r.network} + 1 = ${r.firstHost}.`, `أول عنوان = عنوان الشبكة + 1 = ${r.network} + 1 = ${r.firstHost}.`);
      case 'last': return f(`Dernière adresse utilisable = diffusion − 1 = ${r.broadcast} − 1 = ${r.lastHost}.`, `آخر عنوان = عنوان البث − 1 = ${r.broadcast} − 1 = ${r.lastHost}.`);
      case 'mask': return f(`/${ex.prefix} = ${ex.prefix} bits à 1 : ${r.binaryMask} = ${r.mask}.`, `/${ex.prefix} = ${ex.prefix} بتًا بقيمة 1: ${r.binaryMask} = ${r.mask}.`);
      case 'prefix': { const p = prefixForHosts(ex.hosts!); return f(`Il faut 2^n − 2 ≥ ${ex.hosts} : n = ${32 - p} bits d’hôte (2^${32 - p} − 2 = ${fmt(Math.pow(2, 32 - p) - 2)}), donc /${p}.`, `نحتاج 2^n − 2 ≥ ${ex.hosts}: n = ${32 - p} بتًا للمضيف (2^${32 - p} − 2 = ${fmt(Math.pow(2, 32 - p) - 2)}) إذن /${p}.`); }
      default: return f(`Réseau de ${ex.ip} : ${r.network} ; réseau de ${ex.ip2} : ${calculate(parseIPv4(ex.ip2!)!, ex.prefix).network} → ${ex.answer === 'yes' ? 'identiques' : 'différents'}.`, `شبكة ${ex.ip}: ${r.network}؛ شبكة ${ex.ip2}: ${calculate(parseIPv4(ex.ip2!)!, ex.prefix).network} ← ${ex.answer === 'yes' ? 'متطابقتان' : 'مختلفتان'}.`);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (res !== null || !ans.trim()) return;
    let a = ans;
    if (ex.kind === 'same') a = /^(oui|yes|y|o|نعم)$/i.test(ans.trim()) ? 'yes' : /^(non|no|n|لا)$/i.test(ans.trim()) ? 'no' : '?';
    const ok = checkAnswer(ex, a);
    setRes(ok);
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }));
    markVisited('ip-exercises');
  };
  const next = () => { setEx(makeExercise()); setAns(''); setRes(null); };
  const expectedLabel = ex.kind === 'same' ? (ex.answer === 'yes' ? t('yes') : t('no')) : ex.answer;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_18rem]">
      <form className="card space-y-4" onSubmit={submit} data-testid="ex-form">
        <span className="badge badge-info">{t('ip_ex_auto')}</span>
        <p className="text-lg font-semibold text-white" data-testid="ex-question">{question[ex.kind][lang]}</p>
        <div className="flex flex-wrap gap-2">
          <input className="input mono max-w-xs" value={ans} onChange={(e) => setAns(e.target.value)} disabled={res !== null} placeholder={t('quiz_answer_ph')} aria-label={t('your_answer')} data-testid="ex-answer" autoComplete="off" />
          {res === null ? <button className="btn btn-primary" type="submit" data-testid="ex-check"><Icon name="Check" size={16} />{t('check')}</button>
            : <button className="btn btn-ghost" type="button" onClick={next} data-testid="ex-next"><Icon name="Restart" size={16} />{t('new_exercise')}</button>}
        </div>
        {res !== null && (
          <div className={'rounded-xl border p-3 ' + (res ? 'border-ok/50 bg-ok/10' : 'border-bad/50 bg-bad/10')} data-testid="ex-feedback">
            <p className={'font-bold ' + (res ? 'text-ok' : 'text-bad')}>{res ? t('correct') : t('incorrect')}</p>
            {!res && <p className="text-sm">{t('expected')} : <Mono className="font-bold">{expectedLabel}</Mono></p>}
            <p className="mt-1 text-sm text-slate-200">{explain()}</p>
          </div>
        )}
      </form>
      <aside className="card h-fit space-y-3 text-center">
        <div className="label">{t('score')}</div>
        <div className="text-4xl font-extrabold text-white" data-testid="ex-score">{score.ok}/{score.n}</div>
        <Link to="/quiz/m84" className="btn btn-ghost w-full"><Icon name="Clipboard" size={16} />{t('ip_graded_quiz')}</Link>
      </aside>
    </div>
  );
}

export default function IpLab() {
  const { t } = useLang();
  const [tab, setTab] = useState<Tab>('lessons');
  useEffect(() => { markVisited({ lessons: 'ip-lessons', calc: 'ip-calc', subnet: 'ip-subnet', exercises: 'ip-exercises' }[tab]); }, [tab]);
  useEffect(() => {
    const on = (e: Event) => setTab((e as CustomEvent).detail as Tab);
    window.addEventListener('snl-ip-tab', on);
    return () => window.removeEventListener('snl-ip-tab', on);
  }, []);
  return (
    <div>
      <PageHeader icon="Calculator" title={t('ip_title')} subtitle={t('ip_page_sub')} />
      <Tabs<Tab> tabs={[
        { id: 'lessons', label: t('ip_tab_lessons'), icon: 'BookOpen' }, { id: 'calc', label: t('ip_tab_calc'), icon: 'Calculator' },
        { id: 'subnet', label: t('ip_tab_subnet'), icon: 'Split' }, { id: 'exercises', label: t('ip_tab_exercises'), icon: 'Check' },
      ]} value={tab} onChange={setTab} />
      {tab === 'lessons' && <LessonsTab />}
      {tab === 'calc' && <IpCalculator />}
      {tab === 'subnet' && <SubnetTab />}
      {tab === 'exercises' && <ExercisesTab />}
    </div>
  );
}
