import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type RefObject } from 'react';
import { useLang } from '../lib/i18n';
import { Bullets, Icon, Mono, PageHeader, Tabs } from '../components/ui';
import { markVisited } from '../lib/progress';
import {
  TYPES, TYPE_META, addDevice, addLink, addressingPlan, analyse, cableCount, connectionPlan, inventory, lanInfo, linkStatus, removeDevice, sampleDesign, LAN,
  type Design, type Dev, type DevType,
} from '../lib/topology';
import { BRIEF, CONFIG_RECS, SECURITY_RECS } from '../data/project';

type Tab = 'designer' | 'brief' | 'sample' | 'docs';
const KEY = 'snl.designer.v1';
const W = 950;
const H = 520;

function loadDesign(): Design {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Design;
      if (Array.isArray(d.devs) && Array.isArray(d.links)) return d;
    }
  } catch {}
  return sampleDesign();
}

const typeKey = { pc: 'des_pc', router: 'des_router', switch: 'des_switch', server: 'des_server', printer: 'des_printer', ap: 'des_ap', internet: 'des_internet' } as const;

/* ------------------------------------------------------------ SVG view */
export function NetworkView({
  design, selDev, selLink, pending, onNodeDown, onLinkClick, svgRef, onBackground, interactive = false, labels = true,
}: {
  design: Design; selDev?: string | null; selLink?: string | null; pending?: string | null;
  onNodeDown?: (e: RPointerEvent, d: Dev) => void; onLinkClick?: (id: string) => void; svgRef?: RefObject<SVGSVGElement | null>;
  onBackground?: () => void; interactive?: boolean; labels?: boolean;
}) {
  const byId = new Map(design.devs.map((d) => [d.id, d]));
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-navy-950/70 select-none" style={{ touchAction: interactive ? 'none' : 'auto' }} dir="ltr" role="img" aria-label="network topology"
      onPointerDown={(e) => { if (e.target === e.currentTarget) onBackground?.(); }} data-testid="topology-svg">
      <defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#16264f" strokeWidth="1" /></pattern></defs>
      <rect width={W} height={H} fill="url(#grid)" pointerEvents="none" />
      {design.links.map((l) => {
        const a = byId.get(l.a), b = byId.get(l.b);
        if (!a || !b) return null;
        const sel = selLink === l.id;
        const wan = a.type === 'internet' || b.type === 'internet';
        return (
          <g key={l.id} onClick={() => onLinkClick?.(l.id)} style={{ cursor: onLinkClick ? 'pointer' : 'default' }} data-testid={'link-' + l.id}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth={14} />
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={sel ? '#f87171' : wan ? '#f59e0b' : '#3b82f6'} strokeWidth={sel ? 3.5 : 2.2} strokeDasharray={wan ? '7 5' : undefined} opacity={0.9} />
          </g>
        );
      })}
      {design.devs.map((d) => {
        const m = TYPE_META[d.type];
        const sel = selDev === d.id;
        const pend = pending === d.id;
        return (
          <g key={d.id} transform={`translate(${d.x},${d.y})`} onPointerDown={(e) => onNodeDown?.(e, d)} style={{ cursor: interactive ? 'grab' : 'default' }} data-testid={'dev-' + d.name}>
            <rect x={-24} y={-20} width={48} height={40} rx={10} fill="#0f1b3d" stroke={pend ? '#fbbf24' : sel ? '#fff' : m.color} strokeWidth={sel || pend ? 3 : 2} />
            <g transform="translate(-11,-11)" style={{ color: m.color }}><Icon name={m.icon} size={22} /></g>
            {labels && <text y={36} textAnchor="middle" fontSize="11" fill="#e2e8f0" fontWeight="600">{d.name}</text>}
          </g>
        );
      })}
    </svg>
  );
}

/* ----------------------------------------------------- analysis panel */
function AnalysisPanel({ design }: { design: Design }) {
  const { t } = useLang();
  const a = analyse(design);
  const topoKey = { empty: 'des_topo_empty', single: 'des_topo_single', partial: 'des_topo_partial', star: 'des_topo_star', tree: 'des_topo_tree', mesh: 'des_topo_mesh' } as const;
  const chk: Record<string, string> = {
    router: t('des_chk_router'), switch: t('des_chk_switch'), internet: t('des_chk_internet'), connected: t('des_chk_connected'), pcs: t('des_chk_pcs'),
    printer: t('des_chk_printer'), server: t('des_chk_server'), wifi: t('des_chk_wifi'), nopc_router: t('des_chk_nopc_router'),
  };
  return (
    <div className="card space-y-3" data-testid="analysis">
      <h3 className="h3">{t('des_analysis')}</h3>
      <div className="flex flex-wrap gap-2 text-sm">
        <span className="badge badge-info" data-testid="an-devices">{t('des_devices')} : {a.nodes}</span>
        <span className="badge badge-info" data-testid="an-links">{t('des_links')} : {a.edges}</span>
        <span className="badge" data-testid="an-topology">{t('des_topology_type')} : {t(topoKey[a.topology])}</span>
        <span className="badge">PC : {a.counts.pc}</span>
      </div>
      {a.loop && <p className="rounded-lg border border-warn/40 bg-warn/10 p-2 text-sm text-warn" data-testid="an-loop">⚠ {t('des_loop_warn')}</p>}
      <ul className="space-y-1" data-testid="an-checks">
        {a.checks.map((c) => (
          <li key={c.id} className={'flex items-start gap-2 text-sm ' + (c.ok ? 'text-ok' : 'text-slate-400')} data-ok={c.ok}>
            <Icon name={c.ok ? 'Ok' : 'Bad'} size={16} className="mt-0.5 shrink-0" />{chk[c.id]}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------ designer */
function DesignerTab({ design, setDesign }: { design: Design; setDesign: (d: Design | ((p: Design) => Design)) => void }) {
  const { t, tr } = useLang();
  const [connect, setConnect] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [sel, setSel] = useState<{ kind: 'dev' | 'link'; id: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const point = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const add = (type: DevType) => {
    const n = design.devs.length;
    setDesign((d) => addDevice(d, type, 90 + ((n * 83) % 760), 70 + ((n * 61) % 380)));
    markVisited('designer');
  };
  const onNodeDown = (e: RPointerEvent, dev: Dev) => {
    e.stopPropagation();
    if (connect) {
      if (!pending) { setPending(dev.id); setMsg(t('des_select_second')); return; }
      const st = linkStatus(design, pending, dev.id);
      if (st === 'ok') { setDesign((d) => addLink(d, pending, dev.id)); setMsg(t('des_link_added')); markVisited('designer'); }
      else setMsg(st === 'dup' ? t('des_link_dup') : t('des_link_self'));
      setPending(null);
      return;
    }
    setSel({ kind: 'dev', id: dev.id });
    const p = point(e);
    drag.current = { id: dev.id, dx: dev.x - p.x, dy: dev.y - p.y };
    svgRef.current?.setPointerCapture(e.pointerId);
  };
  const onMove = (e: RPointerEvent) => {
    if (!drag.current) return;
    const p = point(e);
    const { id, dx, dy } = drag.current;
    const x = Math.max(30, Math.min(W - 30, p.x + dx));
    const y = Math.max(30, Math.min(H - 40, p.y + dy));
    setDesign((d) => ({ ...d, devs: d.devs.map((v) => (v.id === id ? { ...v, x: Math.round(x), y: Math.round(y) } : v)) }));
  };
  const endDrag = (e: RPointerEvent) => { if (drag.current) { drag.current = null; try { svgRef.current?.releasePointerCapture(e.pointerId); } catch {} } };

  const selDev = sel?.kind === 'dev' ? design.devs.find((d) => d.id === sel.id) ?? null : null;
  const deleteSel = () => {
    if (!sel) return;
    if (sel.kind === 'dev') setDesign((d) => removeDevice(d, sel.id));
    else setDesign((d) => ({ ...d, links: d.links.filter((l) => l.id !== sel.id) }));
    setSel(null);
  };
  const toggleConnect = () => { setConnect(!connect); setPending(null); setMsg(!connect ? t('des_select_first') : null); };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-3">
        <div className="card space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label !mb-0 me-1">{t('des_add')}</span>
            {TYPES.map((ty) => (
              <button key={ty} className="btn btn-ghost btn-sm" onClick={() => add(ty)} data-testid={'add-' + ty}>
                <Icon name={TYPE_META[ty].icon} size={15} /><span style={{ color: TYPE_META[ty].color }}>{t(typeKey[ty])}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button className={'btn btn-sm ' + (connect ? 'btn-primary' : 'btn-ghost')} aria-pressed={connect} onClick={toggleConnect} data-testid="connect-mode"><Icon name="Link" size={15} />{t('des_connect_mode')}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setDesign(sampleDesign()); setSel(null); markVisited('designer'); }} data-testid="load-sample"><Icon name="Download" size={15} />{t('des_load_sample')}</button>
            <button className="btn btn-danger btn-sm" onClick={() => { setDesign({ devs: [], links: [] }); setSel(null); setPending(null); }} data-testid="clear-design"><Icon name="Trash" size={15} />{t('des_clear')}</button>
            <button className="btn btn-ghost btn-sm" disabled={!sel} onClick={deleteSel} data-testid="delete-sel"><Icon name="Trash" size={15} />{t('des_delete_selected')}</button>
          </div>
          <p className="muted text-xs" aria-live="polite" data-testid="designer-hint">{msg ?? (connect ? t('des_connect_hint') : t('des_move_hint'))}</p>
        </div>
        <div onPointerMove={onMove} onPointerUp={endDrag} onPointerCancel={endDrag}>
          <NetworkView design={design} interactive svgRef={svgRef} selDev={sel?.kind === 'dev' ? sel.id : null} selLink={sel?.kind === 'link' ? sel.id : null} pending={pending}
            onNodeDown={onNodeDown} onLinkClick={(id) => { if (!connect) setSel({ kind: 'link', id }); }} onBackground={() => { setSel(null); setPending(null); }} />
        </div>
      </div>
      <div className="space-y-4">
        <div className="card space-y-3" data-testid="selection-panel">
          <h3 className="h3">{t('des_selected')}</h3>
          {!selDev && sel?.kind !== 'link' && <p className="muted text-sm">{t('des_none_selected')}</p>}
          {sel?.kind === 'link' && <p className="text-sm text-slate-300">{t('des_link_selected')}</p>}
          {selDev && (
            <div className="space-y-2">
              <div className="badge" style={{ color: TYPE_META[selDev.type].color }}>{tr(TYPE_META[selDev.type].label)}</div>
              <div><label className="label" htmlFor="dev-name">{t('des_name')}</label>
                <input id="dev-name" className="input" value={selDev.name} maxLength={20} onChange={(e) => setDesign((d) => ({ ...d, devs: d.devs.map((v) => v.id === selDev.id ? { ...v, name: e.target.value } : v) }))} data-testid="dev-name" /></div>
              {selDev.type !== 'internet' && (
                <div><label className="label" htmlFor="dev-ip">{t('des_ip')}</label>
                  <input id="dev-ip" className="input mono" placeholder={t('des_ip_auto')} value={selDev.ip ?? ''} onChange={(e) => setDesign((d) => ({ ...d, devs: d.devs.map((v) => v.id === selDev.id ? { ...v, ip: e.target.value } : v) }))} data-testid="dev-ip" /></div>
              )}
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-ghost btn-sm" onClick={() => setDesign((d) => ({ ...d, links: d.links.filter((l) => l.a !== selDev.id && l.b !== selDev.id) }))}>{t('des_unlink')}</button>
                <button className="btn btn-danger btn-sm" onClick={deleteSel}><Icon name="Trash" size={14} />{t('delete')}</button>
              </div>
            </div>
          )}
        </div>
        <AnalysisPanel design={design} />
      </div>
    </div>
  );
}

/* --------------------------------------------------------- brief & docs */
function BriefTab() {
  const { t, tr, trl } = useLang();
  return (
    <div className="grid gap-4 md:grid-cols-2" data-testid="brief">
      <div className="card md:col-span-2"><h2 className="h2">{t('des_requirements')}</h2><p className="muted mt-1">{t('des_brief_intro')}</p></div>
      {BRIEF.map((s, i) => <div key={i} className="card"><h3 className="h3 mb-2">{tr(s.title)}</h3><Bullets items={trl(s.items)} /></div>)}
    </div>
  );
}

export function Deliverables({ design }: { design: Design }) {
  const { t, tr, trl, lang } = useLang();
  const a = analyse(design);
  const plan = addressingPlan(design);
  const conn = connectionPlan(design);
  const inv = inventory(design);
  const info = lanInfo();
  const issueLabel = { invalid: t('des_issue_invalid'), duplicate: t('des_issue_dup'), outside: t('des_issue_outside') };
  if (design.devs.length === 0) return <div className="card text-center muted">{t('des_empty_docs')}</div>;
  return (
    <div className="space-y-5" data-testid="deliverables">
      <section className="card"><h3 className="h3 mb-2">1. {t('des_requirements')}</h3>
        <div className="grid gap-3 md:grid-cols-2">{BRIEF.map((s, i) => <div key={i}><div className="label">{tr(s.title)}</div><Bullets items={trl(s.items)} /></div>)}</div></section>
      <section className="card"><h3 className="h3 mb-2">2. {t('des_topology')}</h3>
        <NetworkView design={design} />
        <p className="muted mt-2 text-sm">{t('des_devices')} : {a.nodes} · {t('des_links')} : {a.edges} · {t('des_topology_type')} : {t(({ empty: 'des_topo_empty', single: 'des_topo_single', partial: 'des_topo_partial', star: 'des_topo_star', tree: 'des_topo_tree', mesh: 'des_topo_mesh' } as const)[a.topology])}</p></section>
      <section className="card overflow-x-auto"><h3 className="h3 mb-2">3. {t('des_inventory')}</h3>
        <table className="tbl"><thead><tr><th>{t('des_type')}</th><th>{t('des_qty')}</th><th>{t('des_spec')}</th></tr></thead>
          <tbody>{inv.map((r) => <tr key={r.type}><td>{tr(TYPE_META[r.type].label)}</td><td>{r.qty}</td><td>{tr(r.spec)}</td></tr>)}
            <tr><td>{lang === 'ar' ? 'كبلات Cat 6' : 'Câbles Cat 6'}</td><td>{cableCount(design)}</td><td>{lang === 'ar' ? 'مع 10% احتياطي، ووصلات RJ45 ولوحة توزيع' : 'Prévoir 10 % de marge, connecteurs RJ45 et panneau de brassage'}</td></tr></tbody></table></section>
      <section className="card overflow-x-auto"><h3 className="h3 mb-2">4. {t('des_addressing')}</h3>
        <p className="mb-2 text-sm text-slate-300"><b>{t('des_vlan')} :</b> <Mono>{info.network}/{info.prefix}</Mono> · {t('ip_mask')} <Mono>{info.mask}</Mono> · {t('des_gateway')} <Mono>{LAN.gateway}</Mono> · {t('ip_broadcast')} <Mono>{info.broadcast}</Mono> · DHCP <Mono>{LAN.dhcpFrom}–{LAN.dhcpTo}</Mono> · Wi-Fi <Mono>{LAN.wifiFrom}–{LAN.wifiTo}</Mono></p>
        <table className="tbl" data-testid="addr-table"><thead><tr><th>{t('des_name')}</th><th>{t('des_type')}</th><th>{t('des_ip')}</th><th>{t('des_mode')}</th></tr></thead>
          <tbody>{plan.map((r) => (
            <tr key={r.dev.id}><td>{r.dev.name}</td><td>{tr(TYPE_META[r.dev.type].label)}</td><td><Mono className={r.issue ? 'text-bad' : ''}>{r.ip}</Mono>{r.issue && <span className="badge badge-bad ms-2">{issueLabel[r.issue]}</span>}</td>
              <td>{r.mode === 'static' ? t('des_static') : r.mode === 'dhcp' ? t('des_dhcp') : t('des_public')}</td></tr>))}</tbody></table></section>
      <section className="card overflow-x-auto"><h3 className="h3 mb-2">5. {t('des_connections')}</h3>
        <table className="tbl" data-testid="conn-table"><thead><tr><th>{t('des_from')}</th><th>{t('des_to')}</th><th>{t('des_cable')}</th></tr></thead>
          <tbody>{conn.map((c) => <tr key={c.link.id}><td>{c.from.name} <Mono className="text-slate-400">({c.fromPort})</Mono></td><td>{c.to.name} <Mono className="text-slate-400">({c.toPort})</Mono></td><td>{tr(c.cable)}</td></tr>)}</tbody></table></section>
      <section className="card"><h3 className="h3 mb-2">6. {t('des_security_reco')}</h3><Bullets items={SECURITY_RECS.map((x) => tr(x))} />
        {a.loop && <p className="mt-2 text-sm text-warn">⚠ {t('des_loop_warn')}</p>}</section>
      <section className="card"><h3 className="h3 mb-2">7. {t('des_config_reco')}</h3><Bullets items={CONFIG_RECS.map((x) => tr(x))} /></section>
    </div>
  );
}

export default function Designer() {
  const { t } = useLang();
  const [tab, setTab] = useState<Tab>('designer');
  const [design, setDesign] = useState<Design>(loadDesign);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(design)); } catch {} }, [design]);
  useEffect(() => { markVisited({ designer: 'designer', brief: 'designer-brief', sample: 'designer-sample', docs: 'designer-docs' }[tab]); }, [tab]);
  const sample = sampleDesign();
  return (
    <div>
      <PageHeader icon="Network" title={t('des_title')} subtitle={t('des_intro')}
        actions={tab === 'docs' ? <button className="btn btn-primary btn-sm" onClick={() => window.print()} data-testid="print-docs"><Icon name="Printer" size={15} />{t('print')}</button> : undefined} />
      <Tabs<Tab> tabs={[{ id: 'designer', label: t('des_tab_designer'), icon: 'Network' }, { id: 'brief', label: t('des_tab_brief'), icon: 'FileText' }, { id: 'sample', label: t('des_tab_sample'), icon: 'Check' }, { id: 'docs', label: t('des_tab_docs'), icon: 'Printer' }]} value={tab} onChange={setTab} />
      {tab === 'designer' && <DesignerTab design={design} setDesign={setDesign} />}
      {tab === 'brief' && <BriefTab />}
      {tab === 'sample' && (
        <div className="space-y-4" data-testid="sample-tab">
          <div className="card flex flex-wrap items-center justify-between gap-3"><p className="max-w-3xl text-slate-300">{t('des_sample_text')}</p>
            <button className="btn btn-primary" onClick={() => { setDesign(sample); setTab('designer'); }} data-testid="sample-open"><Icon name="Download" size={16} />{t('des_load_sample')}</button></div>
          <NetworkView design={sample} />
          <AnalysisPanel design={sample} />
        </div>
      )}
      {tab === 'docs' && <Deliverables design={design} />}
      <div className="print-only mb-4 hidden"><h1 className="h1">SMART NETWORK LAB — {t('des_title')}</h1></div>
    </div>
  );
}
