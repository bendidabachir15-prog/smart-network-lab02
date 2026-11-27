import { useEffect, useMemo, useState } from 'react';
import { useLang, type L } from '../lib/i18n';
import { Link } from '../lib/router';
import { SEC_LESSONS } from '../data/lessons';
import { Bullets, Icon, Mono, PageHeader, Tabs } from '../components/ui';
import { markVisited } from '../lib/progress';

type Tab = 'lessons' | 'firewall' | 'exercises';

/* ===================================================== firewall engine */
export type Proto = 'TCP' | 'UDP' | 'ICMP' | 'ANY';
export type Dir = 'in' | 'out' | 'any';
export interface Rule { id: number; action: 'allow' | 'deny'; proto: Proto; port: number | 'any'; dir: Dir }
export interface Packet { proto: Exclude<Proto, 'ANY'>; port: number; dir: 'in' | 'out' }
export interface Verdict { allowed: boolean; rule: Rule | null }

export function evaluate(rules: Rule[], policy: 'allow' | 'deny', p: Packet): Verdict {
  for (const r of rules) {
    if (r.proto !== 'ANY' && r.proto !== p.proto) continue;
    if (r.dir !== 'any' && r.dir !== p.dir) continue;
    if (r.proto !== 'ICMP' && r.port !== 'any' && r.port !== p.port) continue;
    return { allowed: r.action === 'allow', rule: r };
  }
  return { allowed: policy === 'allow', rule: null };
}

export const DEFAULT_RULES: Rule[] = [
  { id: 1, action: 'allow', proto: 'TCP', port: 80, dir: 'out' },
  { id: 2, action: 'allow', proto: 'TCP', port: 443, dir: 'out' },
  { id: 3, action: 'allow', proto: 'UDP', port: 53, dir: 'out' },
  { id: 4, action: 'deny', proto: 'TCP', port: 23, dir: 'in' },
  { id: 5, action: 'deny', proto: 'TCP', port: 3389, dir: 'in' },
  { id: 6, action: 'deny', proto: 'ICMP', port: 'any', dir: 'in' },
];

const PRESETS: { id: string; label: L; p: Packet }[] = [
  { id: 'http', label: { fr: 'Navigation web HTTP (sortant)', ar: 'تصفح ويب HTTP (صادر)' }, p: { proto: 'TCP', port: 80, dir: 'out' } },
  { id: 'https', label: { fr: 'Navigation sécurisée HTTPS (sortant)', ar: 'تصفح آمن HTTPS (صادر)' }, p: { proto: 'TCP', port: 443, dir: 'out' } },
  { id: 'dns', label: { fr: 'Requête DNS (sortant)', ar: 'استعلام DNS (صادر)' }, p: { proto: 'UDP', port: 53, dir: 'out' } },
  { id: 'smtp', label: { fr: 'Envoi de courriel SMTP (sortant)', ar: 'إرسال بريد SMTP (صادر)' }, p: { proto: 'TCP', port: 25, dir: 'out' } },
  { id: 'telnet', label: { fr: 'Telnet depuis Internet (entrant)', ar: 'Telnet من الإنترنت (وارد)' }, p: { proto: 'TCP', port: 23, dir: 'in' } },
  { id: 'rdp', label: { fr: 'Bureau à distance RDP depuis Internet (entrant)', ar: 'سطح المكتب البعيد RDP من الإنترنت (وارد)' }, p: { proto: 'TCP', port: 3389, dir: 'in' } },
  { id: 'ssh', label: { fr: 'SSH depuis Internet (entrant)', ar: 'SSH من الإنترنت (وارد)' }, p: { proto: 'TCP', port: 22, dir: 'in' } },
  { id: 'ping', label: { fr: 'Ping ICMP depuis Internet (entrant)', ar: 'ping ‏ICMP من الإنترنت (وارد)' }, p: { proto: 'ICMP', port: 0, dir: 'in' } },
];

interface LogEntry { n: number; text: string; allowed: boolean; rule: string }

export function FirewallDemo({ compact = false }: { compact?: boolean }) {
  const { t, tr } = useLang();
  const [rules, setRules] = useState<Rule[]>(DEFAULT_RULES);
  const [policy, setPolicy] = useState<'allow' | 'deny'>('deny');
  const [log, setLog] = useState<LogEntry[]>([]);
  const [anim, setAnim] = useState<{ key: number; p: Packet; v: Verdict } | null>(null);
  const [custom, setCustom] = useState<{ proto: Exclude<Proto, 'ANY'>; port: string; dir: 'in' | 'out' }>({ proto: 'TCP', port: '8080', dir: 'in' });
  const [nr, setNr] = useState<{ action: 'allow' | 'deny'; proto: Proto; port: string; dir: Dir }>({ action: 'allow', proto: 'TCP', port: '22', dir: 'in' });
  const [counter, setCounter] = useState(1);

  const ruleText = (r: Rule) => `#${rules.indexOf(r) + 1} ${r.action === 'allow' ? t('fw_allow') : t('fw_deny')} ${r.proto}${r.proto === 'ICMP' ? '' : ' ' + (r.port === 'any' ? '*' : r.port)} ${r.dir === 'in' ? t('fw_in') : r.dir === 'out' ? t('fw_out') : '*'}`;

  const send = (p: Packet) => {
    const v = evaluate(rules, policy, p);
    const n = counter;
    setCounter(n + 1);
    setAnim({ key: n, p, v });
    const label = `${p.proto}${p.proto === 'ICMP' ? '' : '/' + p.port} ${p.dir === 'in' ? t('fw_in') : t('fw_out')}`;
    setLog((l) => [{ n, text: label, allowed: v.allowed, rule: v.rule ? ruleText(v.rule) : t('fw_no_match') }, ...l].slice(0, 8));
    markVisited('firewall');
  };

  const move = (i: number, d: number) => setRules((rs) => {
    const j = i + d;
    if (j < 0 || j >= rs.length) return rs;
    const c = rs.slice();
    [c[i], c[j]] = [c[j], c[i]];
    return c;
  });
  const addRule = () => {
    const port = nr.port.trim() === '*' || nr.proto === 'ICMP' ? 'any' : Number(nr.port);
    if (port !== 'any' && (!Number.isInteger(port) || port < 0 || port > 65535)) return;
    setRules((rs) => [...rs, { id: Date.now(), action: nr.action, proto: nr.proto, port, dir: nr.dir }]);
  };
  const customPacket = (): Packet | null => {
    const port = Number(custom.port);
    if (custom.proto !== 'ICMP' && (!Number.isInteger(port) || port < 0 || port > 65535)) return null;
    return { proto: custom.proto, port: custom.proto === 'ICMP' ? 0 : port, dir: custom.dir };
  };

  // geometry: internet (left) ... wall ... LAN (right)
  const wallX = 300;
  const a = anim;
  const fromLeft = a ? a.p.dir === 'in' : true;
  const sx = fromLeft ? 70 : 530;
  const ex = fromLeft ? 530 : 70;
  const hitX = fromLeft ? wallX - 24 : wallX + 24;

  return (
    <div className="space-y-5" data-testid="firewall">
      <p className="muted">{t('fw_intro')}</p>
      <div className={'grid grid-cols-1 gap-5 ' + (compact ? 'lg:grid-cols-2' : 'xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]')}>
        <div className="space-y-4">
          <svg viewBox="0 0 600 190" className="w-full rounded-xl bg-navy-950/60" dir="ltr" role="img" aria-label="firewall" data-testid="fw-svg">
            <text x="70" y="40" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="700">{t('fw_internet')}</text>
            <text x="530" y="40" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="700">{t('fw_lan')}</text>
            <rect x="30" y="60" width="80" height="90" rx="12" fill="#0f1b3d" stroke="#38bdf8" /><g transform="translate(52,87)" style={{ color: '#38bdf8' }}><Icon name="Cloud" size={36} /></g>
            <rect x="490" y="60" width="80" height="90" rx="12" fill="#0f1b3d" stroke="#34d399" /><g transform="translate(512,87)" style={{ color: '#34d399' }}><Icon name="Monitor" size={36} /></g>
            <rect x={wallX - 14} y="38" width="28" height="124" rx="6" fill="#7c2d12" stroke="#fb923c" strokeWidth="2" />
            {[0, 1, 2, 3, 4].map((r) => <line key={r} x1={wallX - 14} x2={wallX + 14} y1={56 + r * 24} y2={56 + r * 24} stroke="#fb923c" opacity=".6" />)}
            <text x={wallX} y="182" textAnchor="middle" fill="#fdba74" fontSize="12" fontWeight="700">FIREWALL</text>
            <line x1="110" y1="105" x2="490" y2="105" stroke="#334777" strokeDasharray="5 5" />
            {a && (
              <g key={a.key} data-testid="fw-packet">
                <circle r="11" cy="105" fill={a.v.allowed ? '#34d399' : '#f87171'} stroke="#fff" strokeWidth="2">
                  {a.v.allowed ? (
                    <animate attributeName="cx" values={`${sx};${ex}`} dur="1.2s" fill="freeze" />
                  ) : (
                    <animate attributeName="cx" values={`${sx};${hitX};${sx}`} keyTimes="0;0.55;1" dur="1.2s" fill="freeze" />
                  )}
                </circle>
                {!a.v.allowed && <text x={wallX} y="100" textAnchor="middle" fontSize="26" fill="#f87171" fontWeight="800">✕</text>}
              </g>
            )}
          </svg>

          {a && (
            <div className={'rounded-xl border p-3 font-semibold ' + (a.v.allowed ? 'border-ok/50 bg-ok/10 text-ok' : 'border-bad/50 bg-bad/10 text-bad')} data-testid="fw-verdict" role="status">
              {a.v.allowed ? '✔ ' + t('fw_allow') : '✖ ' + t('fw_deny')} — {a.v.rule ? `${t('fw_matched')} : ${ruleText(a.v.rule)}` : t('fw_no_match')}
            </div>
          )}

          <div className="card space-y-3">
            <h3 className="h3">{t('fw_traffic')}</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {PRESETS.map((p) => <button key={p.id} className="btn btn-ghost justify-start text-start" onClick={() => send(p.p)} data-testid={'fw-send-' + p.id}><Icon name="Send" size={15} /><span>{tr(p.label)}</span></button>)}
            </div>
            <div className="flex flex-wrap items-end gap-2 border-t border-slate-600/30 pt-3">
              <div><label className="label">{t('fw_protocol')}</label>
                <select className="select" value={custom.proto} onChange={(e) => setCustom({ ...custom, proto: e.target.value as 'TCP' })}><option>TCP</option><option>UDP</option><option>ICMP</option></select></div>
              <div className="w-24"><label className="label">{t('fw_port')}</label><input className="input mono" value={custom.port} onChange={(e) => setCustom({ ...custom, port: e.target.value })} disabled={custom.proto === 'ICMP'} data-testid="fw-cport" /></div>
              <div><label className="label">{t('fw_direction')}</label>
                <select className="select" value={custom.dir} onChange={(e) => setCustom({ ...custom, dir: e.target.value as 'in' })}><option value="in">{t('fw_in')}</option><option value="out">{t('fw_out')}</option></select></div>
              <button className="btn btn-primary" disabled={!customPacket()} onClick={() => { const p = customPacket(); if (p) send(p); }} data-testid="fw-csend"><Icon name="Send" size={15} />{t('fw_send')}</button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="h3">{t('fw_rules')}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => { setRules(DEFAULT_RULES); setPolicy('deny'); }}><Icon name="Restart" size={14} />{t('fw_reset_rules')}</button>
            </div>
            <ol className="space-y-1.5" data-testid="fw-rules">
              {rules.map((r, i) => (
                <li key={r.id} className="flex items-center gap-2 rounded-lg border border-slate-600/30 bg-navy-950/40 px-2 py-1.5 text-sm">
                  <span className="w-5 text-center text-xs text-slate-500">{i + 1}</span>
                  <button className={'badge ' + (r.action === 'allow' ? 'badge-ok' : 'badge-bad')} onClick={() => setRules((rs) => rs.map((x) => x.id === r.id ? { ...x, action: x.action === 'allow' ? 'deny' : 'allow' } : x))} title={t('fw_toggle')}>{r.action === 'allow' ? t('fw_allow') : t('fw_deny')}</button>
                  <Mono className="flex-1">{r.proto}{r.proto === 'ICMP' ? '' : ' ' + (r.port === 'any' ? '*' : r.port)}</Mono>
                  <span className="badge">{r.dir === 'in' ? t('fw_in') : r.dir === 'out' ? t('fw_out') : '*'}</span>
                  <button className="btn btn-ghost btn-sm !px-1.5" disabled={i === 0} onClick={() => move(i, -1)} aria-label="up">↑</button>
                  <button className="btn btn-ghost btn-sm !px-1.5" disabled={i === rules.length - 1} onClick={() => move(i, 1)} aria-label="down">↓</button>
                  <button className="btn btn-danger btn-sm !px-1.5" onClick={() => setRules((rs) => rs.filter((x) => x.id !== r.id))} aria-label={t('delete')}><Icon name="Trash" size={13} /></button>
                </li>
              ))}
              {rules.length === 0 && <li className="muted text-sm">—</li>}
            </ol>
            <div className="flex flex-wrap items-end gap-2 border-t border-slate-600/30 pt-3">
              <select className="select !w-auto" value={nr.action} onChange={(e) => setNr({ ...nr, action: e.target.value as 'allow' })} aria-label={t('fw_action')}><option value="allow">{t('fw_allow')}</option><option value="deny">{t('fw_deny')}</option></select>
              <select className="select !w-auto" value={nr.proto} onChange={(e) => setNr({ ...nr, proto: e.target.value as Proto })} aria-label={t('fw_protocol')}><option>TCP</option><option>UDP</option><option>ICMP</option><option>ANY</option></select>
              <input className="input mono !w-20" value={nr.port} onChange={(e) => setNr({ ...nr, port: e.target.value })} aria-label={t('fw_port')} data-testid="fw-nport" />
              <select className="select !w-auto" value={nr.dir} onChange={(e) => setNr({ ...nr, dir: e.target.value as Dir })} aria-label={t('fw_direction')}><option value="in">{t('fw_in')}</option><option value="out">{t('fw_out')}</option><option value="any">*</option></select>
              <button className="btn btn-primary btn-sm" onClick={addRule} data-testid="fw-add"><Icon name="Plus" size={14} />{t('add')}</button>
            </div>
            <div className="flex items-center gap-2 border-t border-slate-600/30 pt-3">
              <span className="label !mb-0">{t('fw_default')}</span>
              <select className="select !w-auto" value={policy} onChange={(e) => setPolicy(e.target.value as 'allow')} data-testid="fw-policy"><option value="deny">{t('fw_deny')}</option><option value="allow">{t('fw_allow')}</option></select>
            </div>
          </div>
          <div className="card">
            <h3 className="h3 mb-2">{t('fw_log')}</h3>
            <ul className="space-y-1 text-sm" data-testid="fw-log">
              {log.length === 0 && <li className="muted">—</li>}
              {log.map((e) => (
                <li key={e.n} className="flex flex-wrap items-center gap-2"><span className={'badge ' + (e.allowed ? 'badge-ok' : 'badge-bad')}>{e.allowed ? t('fw_allow') : t('fw_deny')}</span><Mono>{e.text}</Mono><span className="muted text-xs">{e.rule}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="muted text-xs">{t('fw_demo_note')}</p>
    </div>
  );
}

/* ================================================= password lab (local) */
const COMMON = ['123456', 'password', '12345678', 'qwerty', 'azerty', '111111', 'abc123', 'motdepasse', 'admin', 'letmein', 'iloveyou', '000000', 'bonjour', 'algerie', 'azerty123', 'welcome'];

export function analysePassword(pw: string) {
  const lower = pw.toLowerCase();
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  let bits = pw.length * (pool ? Math.log2(pool) : 0);
  const common = COMMON.some((c) => lower === c || (lower.includes(c) && pw.length < c.length + 4));
  const repeated = /(.)\1{2,}/.test(pw);
  const sequence = /(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|azer)/i.test(pw);
  if (common) bits = Math.min(bits, 10);
  if (repeated) bits *= 0.75;
  if (sequence) bits *= 0.8;
  bits = Math.round(bits);
  const level = bits < 28 ? 0 : bits < 50 ? 1 : bits < 70 ? 2 : 3;
  return { bits, level, common, repeated, sequence, length: pw.length, lower: /[a-z]/.test(pw), upper: /[A-Z]/.test(pw), digit: /\d/.test(pw), symbol: /[^A-Za-z0-9]/.test(pw) };
}

function PasswordLab() {
  const { t, lang } = useLang();
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const a = useMemo(() => analysePassword(pw), [pw]);
  const labels = [t('pw_weak'), t('pw_medium'), t('pw_good'), t('pw_strong')];
  const colors = ['#f87171', '#fbbf24', '#38bdf8', '#34d399'];
  const chk = (ok: boolean, label: string) => <li className={'flex items-center gap-2 text-sm ' + (ok ? 'text-ok' : 'text-slate-400')}><Icon name={ok ? 'Ok' : 'Bad'} size={15} />{label}</li>;
  return (
    <div className="card space-y-3" data-testid="pw-lab">
      <h3 className="h3">{t('pw_title')}</h3>
      <p className="rounded-lg border border-warn/30 bg-warn/5 p-2 text-sm text-warn">{t('pw_warning')}</p>
      <div className="flex gap-2">
        <input className="input mono" type={show ? 'text' : 'password'} value={pw} onChange={(e) => { setPw(e.target.value); markVisited('sec-exercises'); }} placeholder={t('pw_ph')} autoComplete="off" spellCheck={false} data-testid="pw-input" aria-label={t('pw_title')} />
        <button className="btn btn-ghost" onClick={() => setShow(!show)} type="button">{show ? t('pw_hide') : t('pw_show')}</button>
      </div>
      {pw && (
        <div className="space-y-2" data-testid="pw-result">
          <div className="bar"><span style={{ width: Math.min(100, (a.bits / 80) * 100) + '%', background: colors[a.level] }} /></div>
          <p className="font-bold" style={{ color: colors[a.level] }}>{labels[a.level]} · ≈ {a.bits} bits</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {chk(a.length >= 12, t('pw_c_len'))}{chk(a.lower && a.upper, t('pw_c_case'))}{chk(a.digit, t('pw_c_digit'))}{chk(a.symbol, t('pw_c_symbol'))}
            {chk(!a.common, t('pw_c_common'))}{chk(!a.repeated && !a.sequence, t('pw_c_pattern'))}
          </ul>
          <p className="muted text-xs">{lang === 'ar' ? 'التقدير تعليمي ولا يغني عن مدير كلمات المرور وMFA.' : 'Estimation pédagogique : utilisez un gestionnaire de mots de passe et la double authentification.'}</p>
        </div>
      )}
    </div>
  );
}

/* =================================================== phishing spotting */
interface Mail { id: string; from: string; subject: L; body: L; phishing: boolean; why: L }
const MAILS: Mail[] = [
  { id: 'm1', from: 'support@paypa1-secure.com', subject: { fr: 'URGENT : compte suspendu', ar: 'عاجل: تم تعليق حسابك' }, body: { fr: 'Votre compte sera fermé dans 24 h. Cliquez sur le lien ci-dessous et saisissez vos identifiants pour le réactiver.', ar: 'سيُغلق حسابك خلال 24 ساعة. اضغط على الرابط أدناه وأدخل بيانات الدخول لإعادة تفعيله.' }, phishing: true, why: { fr: 'Nom de domaine imitant une marque (paypa1 avec le chiffre 1), urgence artificielle et demande d’identifiants par lien.', ar: 'نطاق يقلّد علامة معروفة (paypa1 بالرقم 1) مع استعجال مصطنع وطلب بيانات الدخول عبر رابط.' } },
  { id: 'm2', from: 'direction@etablissement.example', subject: { fr: 'Calendrier des examens publié', ar: 'نشر جدول الامتحانات' }, body: { fr: 'Le calendrier est disponible sur l’espace numérique de l’établissement, que vous utilisez déjà (saisissez vous-même l’adresse habituelle).', ar: 'جدول الامتحانات متاح على الفضاء الرقمي للمؤسسة الذي تستخدمه أصلًا (اكتب العنوان المعتاد بنفسك).' }, phishing: false, why: { fr: 'Expéditeur attendu, aucune demande d’informations personnelles, aucun lien suspect : renvoie vers un site connu.', ar: 'مرسل متوقع ولا طلب لمعلومات شخصية ولا رابط مشبوه: يحيل إلى موقع معروف.' } },
  { id: 'm3', from: 'it-helpdesk@societe-support.net', subject: { fr: 'Réinitialisation obligatoire', ar: 'إعادة تعيين إلزامية' }, body: { fr: 'Répondez à ce message avec votre mot de passe actuel afin que nous puissions migrer votre messagerie.', ar: 'ردّ على هذه الرسالة بكلمة مرورك الحالية كي نتمكن من ترحيل بريدك.' }, phishing: true, why: { fr: 'Aucun service informatique sérieux ne demande jamais un mot de passe par courriel.', ar: 'لا تطلب أي مصلحة معلوماتية جادة كلمة المرور عبر البريد الإلكتروني أبدًا.' } },
  { id: 'm4', from: 'livraison@colis-info.top', subject: { fr: 'Colis en attente : 1,99 € à payer', ar: 'طرد في الانتظار: 1.99 € للدفع' }, body: { fr: 'Votre colis ne peut être livré. Réglez les frais sur http://bit.ly/xxxx pour reprogrammer la livraison.', ar: 'تعذّر تسليم طردك. ادفع الرسوم عبر http://bit.ly/xxxx لإعادة جدولة التسليم.' }, phishing: true, why: { fr: 'Colis non attendu, lien raccourci, domaine suspect et petit paiement pour récupérer des données bancaires.', ar: 'طرد غير متوقع ورابط مختصر ونطاق مشبوه ودفع صغير لسرقة بيانات البطاقة.' } },
];

function PhishingLab() {
  const { t, tr } = useLang();
  const [ans, setAns] = useState<Record<string, boolean>>({});
  const score = MAILS.filter((m) => ans[m.id] === m.phishing).length;
  const done = Object.keys(ans).length;
  return (
    <div className="card space-y-3" data-testid="phish-lab">
      <h3 className="h3">{t('ph_title')}</h3>
      <p className="muted text-sm">{t('ph_intro')}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {MAILS.map((m) => {
          const a = ans[m.id];
          return (
            <div key={m.id} className="rounded-xl border border-slate-600/30 bg-navy-950/40 p-3 text-sm">
              <div className="mono text-xs text-slate-400">{m.from}</div>
              <div className="font-bold text-white">{tr(m.subject)}</div>
              <p className="my-2 text-slate-300">{tr(m.body)}</p>
              {a === undefined ? (
                <div className="flex gap-2">
                  <button className="btn btn-danger btn-sm" onClick={() => setAns({ ...ans, [m.id]: true })} data-testid={'ph-yes-' + m.id}>{t('ph_phishing')}</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setAns({ ...ans, [m.id]: false })} data-testid={'ph-no-' + m.id}>{t('ph_legit')}</button>
                </div>
              ) : (
                <p className={a === m.phishing ? 'text-ok' : 'text-bad'}><b>{a === m.phishing ? t('correct') : t('incorrect')}</b> — {m.phishing ? t('ph_phishing') : t('ph_legit')}. {tr(m.why)}</p>
              )}
            </div>
          );
        })}
      </div>
      {done > 0 && <p className="font-semibold text-white" data-testid="ph-score">{t('score')} : {score}/{MAILS.length}</p>}
    </div>
  );
}

export default function Security() {
  const { t, tr, trl } = useLang();
  const [tab, setTab] = useState<Tab>('lessons');
  const [id, setId] = useState(SEC_LESSONS[0].id);
  useEffect(() => { markVisited({ lessons: 'sec-lessons', firewall: 'fw-tab', exercises: 'sec-exercises' }[tab]); }, [tab]);
  const lesson = SEC_LESSONS.find((l) => l.id === id)!;
  return (
    <div>
      <PageHeader icon="ShieldCheck" title={t('sec_title')} subtitle={t('sec_page_sub')} />
      <Tabs<Tab> tabs={[{ id: 'lessons', label: t('sec_tab_lessons'), icon: 'BookOpen' }, { id: 'firewall', label: t('sec_tab_firewall'), icon: 'Shield' }, { id: 'exercises', label: t('sec_tab_exercises'), icon: 'Check' }]} value={tab} onChange={setTab} />
      {tab === 'lessons' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <nav className="card h-fit space-y-1 p-2" aria-label={t('sec_tab_lessons')}>
            {SEC_LESSONS.map((l, i) => (
              <button key={l.id} className="navlink w-full text-start" aria-current={id === l.id ? 'page' : undefined} onClick={() => setId(l.id)} data-testid={'sec-lesson-' + l.id}>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-cyan-glow/10 text-xs font-bold text-cyan-glow">{i + 1}</span><span>{tr(l.title)}</span>
              </button>
            ))}
          </nav>
          <article className="card space-y-4 fade-up" key={id} data-testid="sec-lesson">
            <h2 className="h2">{tr(lesson.title)}</h2>
            <p className="text-slate-200">{tr(lesson.body)}</p>
            <Bullets items={trl(lesson.points)} />
            {lesson.example && <div className="rounded-xl border border-cyan-glow/30 bg-cyan-glow/5 p-3"><div className="label">{t('practical_example')}</div>{tr(lesson.example)}</div>}
            {lesson.tip && <div className="rounded-xl border border-warn/30 bg-warn/5 p-3 text-sm">💡 {tr(lesson.tip)}</div>}
            {id === 'firewall' && <button className="btn btn-primary btn-sm" onClick={() => setTab('firewall')}><Icon name="Shield" size={15} />{t('sec_tab_firewall')}</button>}
          </article>
        </div>
      )}
      {tab === 'firewall' && <FirewallDemo />}
      {tab === 'exercises' && (
        <div className="space-y-5">
          <PasswordLab />
          <PhishingLab />
          <div className="card flex flex-wrap items-center justify-between gap-3">
            <p>{t('sec_graded_hint')}</p>
            <Link to="/quiz/m85" className="btn btn-primary"><Icon name="Clipboard" size={16} />{t('ip_graded_quiz')}</Link>
          </div>
        </div>
      )}
    </div>
  );
}
