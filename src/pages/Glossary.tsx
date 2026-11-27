import { useMemo, useState } from 'react';
import { useLang } from '../lib/i18n';
import { GLOSSARY, GL_CATS, type GlCat } from '../data/glossary';
import { PageHeader, useVisit, Icon } from '../components/ui';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ً-ٰٟ]/g, '');

export default function Glossary() {
  const { t, tr, lang } = useLang();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<GlCat | 'all'>('all');
  useVisit('glossary');
  const list = useMemo(() => {
    const n = norm(q.trim());
    return GLOSSARY.filter((x) => (cat === 'all' || x.cat === cat) && (!n || norm([x.fr, x.en, x.ar, x.def.fr, x.def.ar, x.simple.fr, x.simple.ar].join(' ')).includes(n)))
      .sort((a, b) => (lang === 'ar' ? a.ar.localeCompare(b.ar, 'ar') : a.fr.localeCompare(b.fr, 'fr')));
  }, [q, cat, lang]);
  return (
    <div>
      <PageHeader icon="BookA" title={t('gl_title')} subtitle={t('gl_intro')} actions={<button className="btn btn-ghost btn-sm" onClick={() => window.print()}><Icon name="Printer" size={15} />{t('print')}</button>} />
      <div className="card no-print mb-5 space-y-3">
        <div className="relative">
          <Icon name="Search" size={17} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !ps-10" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} data-testid="gl-search" />
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="tab" aria-selected={cat === 'all'} onClick={() => setCat('all')}>{t('all')} ({GLOSSARY.length})</button>
          {(Object.keys(GL_CATS) as GlCat[]).map((c) => <button key={c} className="tab" aria-selected={cat === c} onClick={() => setCat(c)}>{tr(GL_CATS[c])}</button>)}
        </div>
        <p className="muted text-sm" data-testid="gl-count">{list.length} {t('gl_count')}</p>
      </div>
      {list.length === 0 && <div className="card muted text-center">{t('gl_none')}</div>}
      <div className="grid gap-4 md:grid-cols-2" data-testid="gl-list">
        {list.map((x) => (
          <article key={x.id} className="card space-y-2" data-testid={'term-' + x.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="h3">{x.fr}</h3>
              <span className="badge">{tr(GL_CATS[x.cat])}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm"><span className="mono text-cyan-glow">{x.en}</span><span className="text-slate-400">·</span><span lang="ar" dir="rtl" className="font-bold text-white">{x.ar}</span></div>
            <p className="text-slate-200">{tr(x.def)}</p>
            <p className="text-sm"><b className="text-cyan-glow">{t('gl_simple')} :</b> {tr(x.simple)}</p>
            <p className="text-sm text-slate-300"><b className="text-cyan-glow">{t('gl_example')} :</b> {tr(x.example)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
