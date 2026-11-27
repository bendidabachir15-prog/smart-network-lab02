import { useLang } from '../lib/i18n';
import { Link } from '../lib/router';
import { PROTOCOLS, type Protocol } from '../data/protocols';
import { OSI } from '../data/osi';
import { Bullets, Icon, Mono, PageHeader, Section, useVisit } from '../components/ui';

/** Sequence diagram drawn in SVG from the protocol's message list. */
export function SequenceDiagram({ p }: { p: Protocol }) {
  const { tr } = useLang();
  const { actors, messages } = p.diagram;
  const rowH = 44;
  const h = 60 + messages.length * rowH;
  const w = 560;
  const xL = 90;
  const xR = w - 90;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={p.name} dir="ltr">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#22d3ee" /></marker>
      </defs>
      {[xL, xR].map((x, i) => (
        <g key={i}>
          <rect x={x - 70} y={4} width={140} height={28} rx={8} fill="#16264f" stroke="#38bdf8" />
          <text x={x} y={23} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">{tr(actors[i])}</text>
          <line x1={x} y1={34} x2={x} y2={h - 8} stroke="#475b8a" strokeDasharray="4 4" />
        </g>
      ))}
      {messages.map((m, i) => {
        const y = 62 + i * rowH;
        const [a, b] = m.dir === 'lr' ? [xL, xR] : [xR, xL];
        return (
          <g key={i}>
            <line x1={a} y1={y} x2={b} y2={y} stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arr)" />
            <text x={(xL + xR) / 2} y={y - 7} textAnchor="middle" fill="#e2e8f0" fontSize="12">{tr(m.label)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Index() {
  const { t, tr } = useLang();
  return (
    <div>
      <PageHeader icon="Cable" title={t('protocols_title')} subtitle={t('protocols_intro')} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {PROTOCOLS.map((p) => (
          <Link key={p.id} to={'/protocols/' + p.id} className="card card-hover block" data-testid={'proto-card-' + p.id}>
            <div className="mb-3 flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-glow/10 text-cyan-glow ring-1 ring-cyan-glow/30"><Icon name={p.icon} size={20} /></span>
              <span className="badge badge-info"><Mono>{tr(p.port)}</Mono></span>
            </div>
            <h3 className="h3">{p.name}</h3>
            <p className="muted text-sm">{tr(p.fullName)}</p>
            <p className="mt-2 line-clamp-3 text-sm text-slate-300">{tr(p.purpose)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Lesson({ id }: { id: string }) {
  const { t, tr, trl } = useLang();
  const idx = PROTOCOLS.findIndex((p) => p.id === id);
  const p = PROTOCOLS[idx];
  useVisit('proto-' + id);
  if (!p) return <Index />;
  const prev = PROTOCOLS[idx - 1];
  const next = PROTOCOLS[idx + 1];
  return (
    <div className="space-y-5">
      <PageHeader icon={p.icon} title={`${p.name} — ${tr(p.fullName)}`} subtitle={tr(p.definition)}
        actions={<Link to="/protocols" className="btn btn-ghost btn-sm"><Icon name="Prev" size={15} className="rtl:rotate-180" />{t('back')}</Link>} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="card space-y-4">
          <Section title={t('purpose')}><p>{tr(p.purpose)}</p></Section>
          <Section title={t('how_it_works')}>
            <ol className="space-y-2">
              {trl(p.how).map((s, i) => (
                <li key={i} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cyan-glow/15 text-xs font-bold text-cyan-glow">{i + 1}</span><span>{s}</span></li>
              ))}
            </ol>
          </Section>
          <Section title={t('port')}><span className="badge badge-info"><Mono>{tr(p.port)}</Mono></span></Section>
        </div>
        <div className="space-y-5">
          <div className="card">
            <h3 className="h3 mb-2">{t('protocol_diagram')}</h3>
            <SequenceDiagram p={p} />
          </div>
          <div className="card">
            <h3 className="h3 mb-2">{t('practical_example')}</h3>
            <p>{tr(p.example)}</p>
          </div>
          <div className="card">
            <h3 className="h3 mb-2">{t('related_layers')}</h3>
            <div className="flex flex-wrap gap-2">
              {p.osi.map((n) => {
                const l = OSI.find((x) => x.n === n)!;
                return <Link key={n} to="/osi" className="badge" style={{ borderColor: l.color, color: l.color }}>OSI {n} · {tr(l.name)}</Link>;
              })}
              <span className="badge badge-info">TCP/IP · {tr(p.tcpip)}</span>
            </div>
          </div>
        </div>
      </div>
      {p.fields && (
        <div className="card overflow-x-auto">
          <h3 className="h3 mb-2">{t('fields_title')}</h3>
          <table className="tbl">
            <thead><tr><th>{t('field')}</th><th>{t('size')}</th><th>{t('role')}</th></tr></thead>
            <tbody>{p.fields.map((f) => <tr key={f.name}><td><Mono>{f.name}</Mono></td><td><Mono>{f.size}</Mono></td><td>{tr(f.desc)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <div className="flex justify-between gap-2 no-print">
        {prev ? <Link to={'/protocols/' + prev.id} className="btn btn-ghost"><Icon name="Prev" size={15} className="rtl:rotate-180" />{prev.name}</Link> : <span />}
        {next ? <Link to={'/protocols/' + next.id} className="btn btn-primary">{next.name}<Icon name="Next" size={15} className="rtl:rotate-180" /></Link> : <span />}
      </div>
    </div>
  );
}

export default function Protocols({ id }: { id?: string }) {
  return id ? <Lesson id={id} /> : <Index />;
}
