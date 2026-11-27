import { useLang } from '../lib/i18n';
import { Link, navigate } from '../lib/router';
import { useProgress, resetProgress, OWNER } from '../lib/progress';
import { MODULES, moduleProgress, overallProgress } from '../lib/tracking';
import { QUIZ_SETS } from '../data/quiz';
import { GLOSSARY } from '../data/glossary';
import { REVISION } from '../data/revision';
import type { ReactNode } from 'react';
import { Icon, ProgressBar } from '../components/ui';

const LABS = [
  { to: '/simulator', icon: 'Send', fr: 'Simulateur de paquets', ar: 'محاكي الحزم' },
  { to: '/ip', icon: 'Calculator', fr: 'Calculateur IP', ar: 'حاسبة IP' },
  { to: '/security', icon: 'Shield', fr: 'Pare-feu interactif', ar: 'جدار الحماية التفاعلي' },
  { to: '/designer', icon: 'Network', fr: 'Concepteur de topologie', ar: 'مصمّم الطوبولوجيا' },
  { to: '/troubleshoot', icon: 'Wrench', fr: 'Dépannage réseau', ar: 'تشخيص الأعطال' },
];
const ACCENTS = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#f472b6', '#22d3ee'];

function Ring({ value, size = 64, color = '#22d3ee', children }: { value: number; size?: number; color?: string; children?: ReactNode }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,.18)" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)} style={{ transition: 'stroke-dashoffset .8s ease', filter: `drop-shadow(0 0 6px ${color})` }} />
      </svg>
      <div className="absolute text-sm font-extrabold text-white">{children ?? value + '%'}</div>
    </div>
  );
}

export default function Dashboard() {
  const { t, tr, lang } = useLang();
  const progress = useProgress();
  const overall = overallProgress(progress.visited);
  const results = Object.entries(progress.quiz);
  const owner = progress.studentName || OWNER;

  const next = MODULES.find((m) => moduleProgress(m, progress.visited).pct < 100);
  const stats = [
    { icon: 'Activity', label: t('overall_progress'), value: overall.pct + '%', color: '#22d3ee', bar: true },
    { icon: 'BookOpen', label: t('lessons_done'), value: `${overall.done}/${overall.total}`, color: '#a78bfa' },
    { icon: 'Clipboard', label: t('stat_quizzes'), value: `${results.length}/${QUIZ_SETS.length}`, color: '#34d399' },
    { icon: 'BookA', label: t('glossary_terms'), value: String(GLOSSARY.length), color: '#fbbf24' },
  ];

  return (
    <div className="space-y-5">
      {/* En-tête de page */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-glow">{t('welcome')} · {owner}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{t('d_title')}</h1>
          <p className="muted mt-1">{t('d_sub')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost" onClick={() => navigate('/present')}><Icon name="Presentation" size={16} />{t('open_present')}</button>
          <button className="btn btn-primary" onClick={() => navigate(next ? next.path : '/quiz/final')}><Icon name="Play" size={16} />{t('start_learning')}</button>
        </div>
      </header>

      {/* Bannière conseil */}
      <section className="card glow-ring flex flex-wrap items-center gap-3 !p-4" data-testid="tip">
        <span className="badge badge-info">{t('d_tip')}</span>
        <p className="min-w-0 flex-1 text-sm text-slate-200">
          {next ? <><b className="text-white">{t('d_tip_next')} :</b> {next.num} — {tr(next.title)}</> : t('d_tip_done')}
        </p>
        <Link to={next ? next.path : '/quiz/final'} className="btn btn-ghost btn-sm">{t('d_tip_go')}<Icon name="Next" size={14} className="rtl:rotate-180" /></Link>
      </section>

      {/* Chiffres clés */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card !p-4">
            <div className="flex items-center justify-between"><span className="muted text-xs font-medium">{s.label}</span>
              <span className="grid h-8 w-8 place-items-center rounded-xl" style={{ background: s.color + '1f', color: s.color }}><Icon name={s.icon} size={16} /></span></div>
            <div className="mt-2 text-3xl font-extrabold leading-none text-white">{s.value}</div>
            {s.bar && <div className="mt-3"><ProgressBar value={overall.pct} /></div>}
          </div>
        ))}
      </section>

      {/* Graphique + résultats */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="card" data-testid="chart">
          <h2 className="h3 mb-4">{t('d_chart')}</h2>
          <div className="flex h-52 items-end justify-around gap-3" role="img" aria-label={t('d_chart')}>
            {MODULES.map((m, k) => {
              const p = moduleProgress(m, progress.visited);
              const col = ACCENTS[k % ACCENTS.length];
              return (
                <Link key={m.id} to={m.path} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-xs font-bold text-white">{p.pct}%</span>
                  <div className="relative w-full max-w-14 flex-1 overflow-hidden rounded-xl bg-white/5">
                    <div className="absolute inset-x-0 bottom-0 rounded-xl transition-all duration-700 group-hover:brightness-125" style={{ height: Math.max(p.pct, 2) + '%', background: `linear-gradient(180deg, ${col}, ${col}55)`, boxShadow: `0 0 22px -4px ${col}` }} />
                  </div>
                  <span className="muted text-xs font-semibold">{m.num}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="card">
          <h2 className="h3 mb-3">{t('assessment_results')}</h2>
          {results.length === 0 ? (
            <div className="grid place-items-center gap-3 py-8 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-slate-400"><Icon name="Clipboard" size={26} /></span>
              <p className="muted">{t('no_results_yet')}</p>
              <Link to="/quiz" className="btn btn-primary btn-sm">{t('nav_quiz')}</Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {QUIZ_SETS.filter((s) => progress.quiz[s.id]).map((s) => {
                const r = progress.quiz[s.id];
                return (
                  <li key={s.id} className="flex items-center gap-3 text-sm">
                    <Ring value={(r.out20 / 20) * 100} size={46} color={r.out20 >= 10 ? '#34d399' : '#f87171'}>{r.out20}</Ring>
                    <span className="min-w-0 flex-1 truncate">{tr(s.title)}</span>
                    <span className={'badge ' + (r.out20 >= 10 ? 'badge-ok' : 'badge-bad')}>{r.out20}/20 · {r.attempts} {t('attempts')}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Tableau des modules */}
      <section className="card overflow-hidden !p-0">
        <h2 className="h3 px-5 pt-5">{t('d_modules_tbl')}</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm" data-testid="modules-table">
            <thead><tr className="muted border-b border-white/10 text-start text-xs uppercase tracking-wider">
              <th className="px-5 py-2 text-start font-semibold">{t('d_col_module')}</th><th className="px-3 py-2 text-start font-semibold">{t('d_col_progress')}</th>
              <th className="px-3 py-2 text-start font-semibold">{t('d_col_items')}</th><th className="px-3 py-2 text-start font-semibold">{t('d_col_best')}</th><th className="px-5 py-2" />
            </tr></thead>
            <tbody>
              {MODULES.map((m, k) => {
                const p = moduleProgress(m, progress.visited);
                const col = ACCENTS[k % ACCENTS.length];
                const best = m.quizSets.map((id) => progress.quiz[id]?.out20).filter((x): x is number => typeof x === 'number');
                return (
                  <tr key={m.id} className="tbl-row border-b border-white/5 last:border-0">
                    <td className="px-5 py-3"><div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ background: col + '22', color: col }}><Icon name={m.icon} size={17} /></span>
                      <div className="min-w-0"><div className="font-semibold text-white">{m.num}</div><div className="muted max-w-xs truncate text-xs">{tr(m.title)}</div></div></div></td>
                    <td className="px-3 py-3"><div className="flex items-center gap-2"><div className="w-28"><ProgressBar value={p.pct} /></div><span className="text-xs font-bold text-white">{p.pct}%</span></div></td>
                    <td className="px-3 py-3 text-slate-300">{p.done}/{p.total}</td>
                    <td className="px-3 py-3 text-slate-300">{best.length ? Math.max(...best) + '/20' : '—'}</td>
                    <td className="px-5 py-3 text-end"><Link to={m.path} className="btn btn-ghost btn-sm">{t('d_open')}<Icon name="Next" size={14} className="rtl:rotate-180" /></Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Laboratoires */}
      <section>
        <h2 className="h3 mb-3">{t('lab_shortcuts')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {LABS.map((l) => (<Link key={l.to} to={l.to} className="tile"><span className="ico"><Icon name={l.icon} size={20} /></span>{l[lang]}</Link>))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card">
          <h2 className="h3 mb-3">{t('d_exercises')}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {QUIZ_SETS.map((s) => (
              <Link key={s.id} to={'/quiz/' + s.id} className="tile !flex-row !items-center !gap-3 !p-3"><span className="ico !h-9 !w-9"><Icon name="Clipboard" size={17} /></span><span className="truncate text-[13px]">{tr(s.title)}</span></Link>
            ))}
          </div>
        </section>
        <section className="card">
          <h2 className="h3 mb-3">{t('revision_resources')}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/glossary" className="tile"><span className="ico"><Icon name="BookA" size={20} /></span>{t('nav_glossary')}<span className="muted text-xs font-normal">{GLOSSARY.length} {t('glossary_terms')}</span></Link>
            <Link to="/revision" className="tile"><span className="ico"><Icon name="BookOpen" size={20} /></span>{t('nav_revision')}<span className="muted text-xs font-normal">{REVISION.length}</span></Link>
            <Link to="/reports" className="tile"><span className="ico"><Icon name="FileText" size={20} /></span>{t('nav_reports')}</Link>
            <Link to="/present" className="tile"><span className="ico"><Icon name="Presentation" size={20} /></span>{t('nav_present')}</Link>
          </div>
        </section>
      </div>

      <div className="no-print flex items-center justify-between gap-3 text-xs text-slate-500">
        <span>{t('d_by')} <b className="text-slate-300">{owner}</b></span>
        <button className="btn btn-ghost btn-sm !text-slate-400" onClick={() => { if (confirm(t('confirm_reset'))) resetProgress(); }}>
          <Icon name="Restart" size={14} />{t('reset_progress')}
        </button>
      </div>
    </div>
  );
}
