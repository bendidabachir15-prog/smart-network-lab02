import { useState } from 'react';
import { useLang } from '../lib/i18n';
import { Link } from '../lib/router';
import { OSI, TCPIP } from '../data/osi';
import { Bullets, Icon, PageHeader, Section, Tabs, useVisit } from '../components/ui';

type Tab = 'osi' | 'tcpip' | 'compare';

function ProtoChips({ list }: { list: string[] }) {
  const known = new Set(['HTTP', 'HTTPS', 'DNS', 'DHCP', 'TCP', 'UDP', 'IP', 'ICMP', 'ARP', 'ETHERNET']);
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map((p) =>
        known.has(p.toUpperCase()) ? (
          <Link key={p} to={'/protocols/' + p.toLowerCase()} className="badge badge-info hover:brightness-125">{p}</Link>
        ) : (
          <span key={p} className="badge">{p}</span>
        ),
      )}
    </div>
  );
}

/** Interactive seven-layer OSI stack with a detail panel. Reused by the presentation mode. */
export function OsiExplorer({ compact = false }: { compact?: boolean }) {
  const { t, tr, trl } = useLang();
  const [sel, setSel] = useState<number | null>(null);
  const layer = OSI.find((l) => l.n === sel) ?? null;
  return (
    <div className={'grid grid-cols-1 gap-5 ' + (compact ? 'lg:grid-cols-[22rem_minmax(0,1fr)]' : 'lg:grid-cols-[24rem_minmax(0,1fr)]')}>
      <div className="space-y-2" role="group" aria-label={t('osi_title')}>
        {OSI.map((l) => (
          <button key={l.n} className="layer" style={{ background: l.color + '33', borderColor: l.color }} aria-pressed={sel === l.n} onClick={() => setSel(l.n)} data-testid={'osi-layer-' + l.n}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg" style={{ background: l.color, color: '#04122e' }}>{l.n}</span>
            <span className="min-w-0 flex-1">
              <span className="block">{tr(l.name)}</span>
              <span className="block text-xs font-normal text-slate-300">{tr(l.pdu)}</span>
            </span>
            <Icon name="Next" size={16} className="rtl:rotate-180" />
          </button>
        ))}
      </div>
      <div className="card min-h-[18rem]" data-testid="osi-detail">
        {!layer ? (
          <div className="grid h-full place-items-center text-center text-slate-400">
            <div><Icon name="Click" size={36} className="mx-auto mb-3 text-cyan-glow" /><p>{t('osi_pick')}</p></div>
          </div>
        ) : (
          <div className="space-y-4 fade-up" key={layer.n}>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl text-2xl font-extrabold" style={{ background: layer.color, color: '#04122e' }}>{layer.n}</span>
              <div>
                <h3 className="h2">{t('layer')} {layer.n} — {tr(layer.name)}</h3>
                <p className="muted text-sm">{t('pdu')} : <b className="text-white">{tr(layer.pdu)}</b> · {t('device')} : {tr(layer.devices)}</p>
              </div>
            </div>
            <Section title={t('definition')}><p className="text-slate-200">{tr(layer.definition)}</p></Section>
            <div className={'grid gap-4 ' + (compact ? '' : 'md:grid-cols-2')}>
              <Section title={t('functions')}><Bullets items={trl(layer.functions)} /></Section>
              <Section title={t('examples')}><Bullets items={trl(layer.examples)} /></Section>
            </div>
            <Section title={t('protocols')}><ProtoChips list={layer.protocols} /></Section>
            {!compact && <Section title={t('real_world')}><Bullets items={trl(layer.realWorld)} /></Section>}
            <p className="muted text-sm">TCP/IP : <b className="text-cyan-glow">{tr(TCPIP[layer.tcpip].name)}</b></p>
          </div>
        )}
      </div>
    </div>
  );
}

function TcpipView() {
  const { t, tr, trl } = useLang();
  const [sel, setSel] = useState(0);
  const layer = TCPIP[sel];
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="space-y-2">
        {TCPIP.map((l, i) => (
          <button key={i} className="layer" style={{ background: l.color + '33', borderColor: l.color }} aria-pressed={sel === i} onClick={() => setSel(i)} data-testid={'tcp-layer-' + i}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg" style={{ background: l.color, color: '#04122e' }}>{TCPIP.length - i}</span>
            <span className="min-w-0 flex-1">
              <span className="block">{tr(l.name)}</span>
              <span className="block text-xs font-normal text-slate-300">OSI : {l.osi.join(', ')}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="card space-y-4 fade-up" key={sel} data-testid="tcp-detail">
        <h3 className="h2">{tr(layer.name)}</h3>
        <p className="muted text-sm">{t('pdu')} : <b className="text-white">{tr(layer.pdu)}</b> · {t('tcpip_maps')} : <b className="text-cyan-glow">{layer.osi.join(' · ')}</b></p>
        <Section title={t('definition')}><p>{tr(layer.definition)}</p></Section>
        <Section title={t('functions')}><Bullets items={trl(layer.functions)} /></Section>
        <Section title={t('protocols')}><ProtoChips list={layer.protocols} /></Section>
      </div>
    </div>
  );
}

function CompareView() {
  const { t, tr } = useLang();
  const [hl, setHl] = useState<{ side: 'osi' | 'tcp'; i: number } | null>(null);
  const activeOsi = new Set<number>();
  const activeTcp = new Set<number>();
  if (hl?.side === 'osi') {
    const o = OSI.find((l) => l.n === hl.i)!;
    activeOsi.add(o.n);
    activeTcp.add(o.tcpip);
  } else if (hl?.side === 'tcp') {
    activeTcp.add(hl.i);
    TCPIP[hl.i].osi.forEach((n) => activeOsi.add(n));
  }
  const dim = (on: boolean) => (hl && !on ? 'opacity-35' : 'opacity-100');
  return (
    <div className="card" data-testid="compare">
      <p className="muted mb-4">{t('tcpip_intro')}</p>
      <div className="grid grid-cols-2 gap-6" dir="ltr">
        <div className="space-y-2">
          <div className="mb-1 text-center text-sm font-bold text-cyan-glow">OSI (7)</div>
          {OSI.map((l) => (
            <button key={l.n} onMouseEnter={() => setHl({ side: 'osi', i: l.n })} onFocus={() => setHl({ side: 'osi', i: l.n })} onClick={() => setHl({ side: 'osi', i: l.n })} onMouseLeave={() => setHl(null)} onBlur={() => setHl(null)}
              className={'flex h-12 w-full items-center gap-2 rounded-lg border px-3 text-start text-sm font-bold text-white transition ' + dim(activeOsi.has(l.n))} style={{ background: l.color + '33', borderColor: l.color }} data-testid={'cmp-osi-' + l.n}>
              <span className="w-5 text-center" style={{ color: l.color }}>{l.n}</span>{tr(l.name)}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <div className="mb-1 text-center text-sm font-bold text-cyan-glow">TCP/IP (4)</div>
          {TCPIP.map((l, i) => {
            const span = l.osi.length; // each OSI row = 3rem + 0.5rem gap
            return (
              <button key={i} onMouseEnter={() => setHl({ side: 'tcp', i })} onFocus={() => setHl({ side: 'tcp', i })} onClick={() => setHl({ side: 'tcp', i })} onMouseLeave={() => setHl(null)} onBlur={() => setHl(null)}
                className={'flex w-full flex-col items-center justify-center rounded-lg border px-3 text-center text-sm font-bold text-white transition ' + dim(activeTcp.has(i))}
                style={{ background: l.color + '33', borderColor: l.color, height: `calc(${span} * 3rem + ${span - 1} * 0.5rem)` }} data-testid={'cmp-tcp-' + i}>
                {tr(l.name)}
                <span className="text-[11px] font-normal text-slate-300">OSI {l.osi.join(', ')}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="muted mt-4 text-center text-sm">{hl ? t('tcpip_maps') + ' : ' + [...activeOsi].sort((a, b) => b - a).join(' · ') : t('osi_pick')}</p>
    </div>
  );
}

export default function Models() {
  const { t } = useLang();
  const [tab, setTab] = useState<Tab>('osi');
  useVisit(tab);
  return (
    <div>
      <PageHeader icon="Layers" title={t('nav_osi')} subtitle={t('osi_intro')}
        actions={<Link to="/protocols" className="btn btn-ghost btn-sm"><Icon name="Cable" size={15} />{t('nav_protocols')}</Link>} />
      <Tabs<Tab> tabs={[{ id: 'osi', label: t('tab_osi') }, { id: 'tcpip', label: t('tab_tcpip') }, { id: 'compare', label: t('tab_compare'), icon: 'Split' }]} value={tab} onChange={setTab} />
      {tab === 'osi' && <OsiExplorer />}
      {tab === 'tcpip' && <TcpipView />}
      {tab === 'compare' && <CompareView />}
    </div>
  );
}
