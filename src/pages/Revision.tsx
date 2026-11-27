import { useLang } from '../lib/i18n';
import { REVISION } from '../data/revision';
import { Bullets, Icon, PageHeader, useVisit } from '../components/ui';

export default function Revision() {
  const { t, tr, trl } = useLang();
  useVisit('revision');
  return (
    <div>
      <PageHeader icon="BookOpen" title={t('rev_title')} subtitle={t('rev_intro')} actions={<button className="btn btn-ghost btn-sm" onClick={() => window.print()} data-testid="rev-print"><Icon name="Printer" size={15} />{t('print')}</button>} />
      <nav className="no-print mb-5 flex flex-wrap gap-2" aria-label={t('rev_title')}>
        {REVISION.map((s) => <a key={s.id} href={'#/revision'} className="tab" onClick={(e) => { e.preventDefault(); document.getElementById('rev-' + s.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{s.module} · {tr(s.title)}</a>)}
      </nav>
      <div className="space-y-5" data-testid="rev-list">
        {REVISION.map((s) => (
          <section key={s.id} id={'rev-' + s.id} className="card space-y-3 page-break-avoid" data-testid={'rev-' + s.id}>
            <div className="flex items-center gap-3"><span className="badge badge-info">{s.module}</span><h2 className="h2">{tr(s.title)}</h2></div>
            <div><div className="label">{t('rev_key_points')}</div><Bullets items={trl(s.points)} /></div>
            {s.formulas && s.formulas.length > 0 && <div><div className="label">{t('rev_formulas')}</div><ul className="space-y-1">{s.formulas.map((f, i) => <li key={i} className="mono rounded bg-navy-950/60 px-2 py-1 text-sm text-cyan-glow">{tr(f)}</li>)}</ul></div>}
            <div className="rounded-xl border border-warn/30 bg-warn/5 p-3"><div className="label !text-warn">{t('rev_remember')}</div><p>{tr(s.remember)}</p></div>
          </section>
        ))}
      </div>
    </div>
  );
}
