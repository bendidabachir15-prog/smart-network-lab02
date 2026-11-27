import { useState } from 'react';
import { useLang } from '../lib/i18n';
import { useProgress, setStudentName, OWNER } from '../lib/progress';
import { MODULES, moduleProgress, overallProgress } from '../lib/tracking';
import { QUIZ_SETS, maxPoints } from '../data/quiz';
import { REPORT_TITLE, INTRO, OBJECTIVES, METHOD, MODULE_DETAILS, CONCLUSION } from '../data/report';
import { Bullets, Icon, PageHeader, Tabs, useVisit } from '../components/ui';
import { mention } from './Quiz';

type Tab = 'project' | 'assessment';

function fmtDate(iso: string, lang: 'fr' | 'ar') {
  try { return new Date(iso).toLocaleDateString(lang === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-FR'); } catch { return iso; }
}

function Cover({ title }: { title: string }) {
  const { t, lang } = useLang();
  const progress = useProgress();
  return (
    <div className="card mb-6 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-cyan-glow">SMART NETWORK LAB</p>
      <h2 className="h1 mt-2">{title}</h2>
      <p className="muted mt-1">{t('subtitle')}</p>
      <p className="mt-3 text-lg font-semibold text-white">{progress.studentName || OWNER}</p>
      <p className="muted mt-1 text-sm">{t('rep_generated')} {new Date().toLocaleDateString(lang === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-FR')}</p>
    </div>
  );
}

function ProjectReport() {
  const { t, tr, trl } = useLang();
  const progress = useProgress();
  const overall = overallProgress(progress.visited);
  const graded = Object.keys(progress.quiz).length;
  const features = [
    'rep_feat_osi', 'rep_feat_sim', 'rep_feat_ip', 'rep_feat_fw', 'rep_feat_des', 'rep_feat_ts', 'rep_feat_quiz',
  ] as const;
  return (
    <article className="report space-y-6" data-testid="report-project">
      <Cover title={tr(REPORT_TITLE)} />
      <section className="card"><h2 className="h2 mb-2">1. {t('rep_introduction')}</h2>{INTRO.map((p, i) => <p key={i} className="mb-2 text-slate-200">{tr(p)}</p>)}</section>
      <section className="card"><h2 className="h2 mb-2">2. {t('rep_objectives')}</h2><Bullets items={trl(OBJECTIVES)} /></section>
      <section className="card"><h2 className="h2 mb-2">3. {t('rep_methodology')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">{METHOD.map((m, i) => <div key={i}><h3 className="h3">{tr(m.title)}</h3><p className="text-sm text-slate-300">{tr(m.text)}</p></div>)}</div></section>
      <section className="card page-break"><h2 className="h2 mb-3">4. {t('rep_modules')}</h2>
        <div className="space-y-5">
          {MODULES.map((m) => (
            <div key={m.id}>
              <h3 className="h3">{m.num} — {tr(m.title)}</h3>
              <p className="mb-1 text-sm text-slate-300">{tr(MODULE_DETAILS[m.id].text)}</p>
              <Bullets items={trl(MODULE_DETAILS[m.id].points)} />
            </div>
          ))}
        </div></section>
      <section className="card"><h2 className="h2 mb-3">5. {t('rep_results')}</h2>
        <p className="mb-2 text-sm text-slate-300"><b>{t('rep_lessons_explored')} :</b> {overall.done}/{overall.total} ({overall.pct}%)</p>
        <div className="overflow-x-auto"><table className="tbl" data-testid="report-modules-table">
          <thead><tr><th>{t('rep_module')}</th><th>{t('rep_explored')}</th><th>%</th></tr></thead>
          <tbody>{MODULES.map((m) => { const p = moduleProgress(m, progress.visited); return <tr key={m.id}><td>{m.num} — {tr(m.title)}</td><td>{p.done}/{p.total}</td><td>{p.pct}%</td></tr>; })}</tbody>
        </table></div>
        <h3 className="h3 mt-4 mb-1">{t('rep_lab_features')}</h3>
        <Bullets items={features.map((k) => t(k))} />
        <p className="mt-3 text-sm text-slate-300">{t('rep_quiz_count')} : {graded}/{QUIZ_SETS.length}</p></section>
      <section className="card"><h2 className="h2 mb-2">6. {t('rep_conclusion')}</h2>{CONCLUSION.map((p, i) => <p key={i} className="mb-2 text-slate-200">{tr(p)}</p>)}</section>
    </article>
  );
}

function AssessmentReport() {
  const { t, tr, lang } = useLang();
  const progress = useProgress();
  const rows = QUIZ_SETS.map((s) => ({ s, r: progress.quiz[s.id] }));
  const done = rows.filter((x) => x.r);
  const avg = done.length ? Math.round((done.reduce((n, x) => n + x.r!.out20, 0) / done.length) * 10) / 10 : null;
  const final = progress.quiz['final'];
  return (
    <article className="report space-y-6" data-testid="report-assessment">
      <Cover title={t('rep_tab_assessment')} />
      <section className="card overflow-x-auto"><h2 className="h2 mb-3">{t('rep_summary_table')}</h2>
        <table className="tbl" data-testid="report-quiz-table">
          <thead><tr><th>{t('rep_assessment')}</th><th>{t('rep_points')}</th><th>/20</th><th>{t('rep_mention')}</th><th>{t('rep_attempts')}</th><th>{t('rep_date')}</th></tr></thead>
          <tbody>{rows.map(({ s, r }) => (
            <tr key={s.id}>
              <td>{tr(s.title)}</td>
              {r ? <>
                <td>{r.score}/{r.total}</td><td><b>{r.out20}</b></td><td>{t(mention(r.out20))}</td><td>{r.attempts}</td><td>{fmtDate(r.date, lang)}</td>
              </> : <><td>—</td><td>—</td><td colSpan={3} className="muted">{t('rep_no_quiz')}</td></>}
            </tr>))}</tbody>
        </table></section>
      <section className="card grid gap-4 sm:grid-cols-2">
        <div><div className="label">{t('rep_average')}</div><div className="text-3xl font-extrabold text-white" data-testid="report-average">{avg === null ? '—' : avg + ' / 20'}</div></div>
        <div><div className="label">{t('quiz_type_final')}</div><div className="text-3xl font-extrabold text-white" data-testid="report-final">{final ? final.out20 + ' / 20' : '—'}</div>
          {final && <span className="badge badge-info mt-1">{t(mention(final.out20))}</span>}</div>
      </section>
      <section className="card"><h2 className="h2 mb-2">{t('rep_scale')}</h2>
        <Bullets items={[`16–20 : ${t('quiz_mention_excellent')}`, `14–15,9 : ${t('quiz_mention_good')}`, `10–13,9 : ${t('quiz_mention_pass')}`, `0–9,9 : ${t('quiz_mention_fail')}`]} />
        <p className="muted mt-2 text-sm">{t('rep_points')} : {QUIZ_SETS.map((s) => `${s.id} = ${maxPoints(s)}`).join(' · ')}</p></section>
    </article>
  );
}

export default function Reports() {
  const { t } = useLang();
  const progress = useProgress();
  const [tab, setTab] = useState<Tab>('project');
  useVisit('reports');
  return (
    <div>
      <PageHeader icon="FileText" title={t('rep_title')} subtitle={t('rep_intro')}
        actions={<button className="btn btn-primary" onClick={() => window.print()} data-testid="print-report"><Icon name="Printer" size={16} />{t('print')} / PDF</button>} />
      <div className="no-print mb-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div><label className="label" htmlFor="student">{t('rep_student_name')}</label>
          <input id="student" className="input" value={progress.studentName || ''} placeholder={OWNER} onChange={(e) => setStudentName(e.target.value)} data-testid="student-name" /></div>
        <p className="muted max-w-sm text-xs">{t('rep_pdf_hint')}</p>
      </div>
      <Tabs<Tab> tabs={[{ id: 'project', label: t('rep_tab_project'), icon: 'FileText' }, { id: 'assessment', label: t('rep_tab_assessment'), icon: 'Clipboard' }]} value={tab} onChange={setTab} />
      {tab === 'project' ? <ProjectReport /> : <AssessmentReport />}
    </div>
  );
}
