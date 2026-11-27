import { useMemo, useState } from 'react';
import { useLang } from '../lib/i18n';
import { Link, navigate } from '../lib/router';
import { QUIZ_SETS, maxPoints, pointsFor, type Question, type QuizSet } from '../data/quiz';
import { Icon, PageHeader } from '../components/ui';
import { saveQuiz, setStudentName, useProgress } from '../lib/progress';

export const mention = (out20: number): 'quiz_mention_excellent' | 'quiz_mention_good' | 'quiz_mention_pass' | 'quiz_mention_fail' =>
  out20 >= 16 ? 'quiz_mention_excellent' : out20 >= 14 ? 'quiz_mention_good' : out20 >= 10 ? 'quiz_mention_pass' : 'quiz_mention_fail';

const typeKey = { mcq: 'quiz_type_mcq', tf: 'quiz_type_tf', match: 'quiz_type_match', practical: 'quiz_type_practical', mixed: 'quiz_type_practical', final: 'quiz_type_final' } as const;

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function Index() {
  const { t, tr } = useLang();
  const progress = useProgress();
  return (
    <div>
      <PageHeader icon="Clipboard" title={t('quiz_title')} subtitle={t('quiz_intro')} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {QUIZ_SETS.map((s) => {
          const r = progress.quiz[s.id];
          return (
            <div key={s.id} className={'card flex flex-col ' + (s.type === 'final' ? 'ring-1 ring-cyan-glow/50' : '')} data-testid={'quiz-card-' + s.id}>
              <div className="mb-2 flex items-center justify-between"><span className="badge badge-info">{t(typeKey[s.type])}</span><span className="muted text-xs">{s.questions.length} {t('quiz_questions')} · {maxPoints(s)} pts</span></div>
              <h3 className="h3">{tr(s.title)}</h3>
              <p className="muted mt-1 flex-1 text-sm">{tr(s.desc)}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                {r ? <span className={'badge ' + (r.out20 >= 10 ? 'badge-ok' : 'badge-bad')}>{t('quiz_best')} : {r.out20}/20</span> : <span />}
                <Link to={'/quiz/' + s.id} className="btn btn-primary btn-sm" data-testid={'quiz-start-' + s.id}><Icon name="Play" size={14} />{t('quiz_start')}</Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type Answers = Record<string, unknown>;

function QuestionView({ q, n, answers, setAns, submitted, order }: { q: Question; n: number; answers: Answers; setAns: (v: unknown) => void; submitted: boolean; order: number[] | null }) {
  const { t, tr } = useLang();
  const a = answers[q.id];
  const pts = submitted ? pointsFor(q, a) : 0;
  const total = q.kind === 'match' ? q.pairs.length : 1;
  const full = submitted && pts === total;
  const unanswered = submitted && (a === undefined || a === null || (typeof a === 'string' && a.trim() === '') || (q.kind === 'match' && Object.keys((a as object) ?? {}).length === 0));
  const border = !submitted ? 'border-slate-600/30' : full ? 'border-ok/60' : 'border-bad/60';

  return (
    <li className={'card space-y-3 border ' + border} data-testid={'question-' + q.id} data-correct={submitted ? String(full) : undefined}>
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cyan-glow/15 font-bold text-cyan-glow">{n}</span>
        <div className="min-w-0 flex-1">
          {q.kind === 'match' ? (<><p className="font-semibold text-white">{tr(q.title)}</p><p className="muted text-sm">{t('quiz_match_hint')}</p></>) : <p className="font-semibold text-white">{tr(q.q)}</p>}
        </div>
        {submitted && <span className={'badge ' + (full ? 'badge-ok' : 'badge-bad')}>{pts}/{total}</span>}
      </div>

      {q.kind === 'mcq' && (
        <div className="space-y-1.5" role="radiogroup">
          {q.options.map((o, i) => {
            const chosen = a === i;
            const cls = submitted ? (i === q.answer ? 'border-ok bg-ok/10' : chosen ? 'border-bad bg-bad/10' : 'border-slate-600/30') : chosen ? 'border-cyan-glow bg-cyan-glow/10' : 'border-slate-600/30';
            return (
              <label key={i} className={'flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm ' + cls}>
                <input type="radio" name={q.id} checked={chosen} disabled={submitted} onChange={() => setAns(i)} data-testid={`${q.id}-opt-${i}`} /><span>{tr(o)}</span>
              </label>
            );
          })}
        </div>
      )}

      {q.kind === 'tf' && (
        <div className="flex gap-2">
          {[true, false].map((v) => {
            const chosen = a === v;
            const cls = submitted ? (v === q.answer ? 'border-ok bg-ok/10' : chosen ? 'border-bad bg-bad/10' : '') : chosen ? 'border-cyan-glow bg-cyan-glow/15' : '';
            return <button key={String(v)} className={'btn btn-ghost min-w-24 ' + cls} disabled={submitted} aria-pressed={chosen} onClick={() => setAns(v)} data-testid={`${q.id}-${v ? 'true' : 'false'}`}>{v ? t('true_') : t('false_')}</button>;
          })}
        </div>
      )}

      {q.kind === 'match' && order && (
        <div className="space-y-2">
          {q.pairs.map((p, i) => {
            const cur = (a as Record<number, number> | undefined)?.[i];
            const ok = submitted && cur === i;
            return (
              <div key={i} className="grid items-center gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-600/30 bg-navy-950/40 p-2 text-sm font-semibold">{tr(p.left)}</div>
                <select className={'select ' + (submitted ? (ok ? '!border-ok' : '!border-bad') : '')} disabled={submitted} value={cur ?? ''} aria-label={tr(p.left)}
                  onChange={(e) => { const next = { ...((a as Record<number, number>) ?? {}) }; if (e.target.value === '') delete next[i]; else next[i] = Number(e.target.value); setAns(next); }} data-testid={`${q.id}-match-${i}`}>
                  <option value="">{t('quiz_choose')}</option>
                  {order.map((j) => <option key={j} value={j}>{tr(q.pairs[j].right)}</option>)}
                </select>
              </div>
            );
          })}
        </div>
      )}

      {q.kind === 'practical' && (
        <input className="input mono max-w-md" value={(a as string) ?? ''} disabled={submitted} placeholder={q.placeholder ? tr(q.placeholder) : t('quiz_answer_ph')} onChange={(e) => setAns(e.target.value)} aria-label={t('your_answer')} data-testid={`${q.id}-text`} />
      )}

      {submitted && (
        <div className={'rounded-lg border p-2 text-sm ' + (full ? 'border-ok/30 bg-ok/5' : 'border-bad/30 bg-bad/5')}>
          {unanswered && <p className="font-semibold text-warn">{t('quiz_unanswered')}</p>}
          {!full && q.kind === 'practical' && <p className="mb-1">{t('expected')} : <span className="mono font-bold">{q.accepted[0]}</span></p>}
          {!full && q.kind === 'match' && <p className="mb-1">{t('expected')} : {q.pairs.map((p) => `${tr(p.left)} → ${tr(p.right)}`).join(' · ')}</p>}
          <p><b>{full ? t('explanation') : t('quiz_wrong_expl')}</b> {tr(q.explain)}</p>
        </div>
      )}
    </li>
  );
}

function Runner({ set }: { set: QuizSet }) {
  const { t, tr, lang } = useLang();
  const progress = useProgress();
  const [answers, setAnswers] = useState<Answers>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; out20: number } | null>(null);
  const orders = useMemo(() => Object.fromEntries(set.questions.filter((q) => q.kind === 'match').map((q) => [q.id, shuffled((q as { pairs: unknown[] }).pairs.length)])), [set]);

  const answered = set.questions.filter((q) => {
    const a = answers[q.id];
    if (q.kind === 'match') return Object.keys((a as object) ?? {}).length > 0;
    return a !== undefined && a !== '';
  }).length;

  const submit = () => {
    const total = maxPoints(set);
    const score = set.questions.reduce((s, q) => s + pointsFor(q, answers[q.id]), 0);
    const out20 = Math.round((score / total) * 200) / 10;
    saveQuiz(set.id, score, total);
    setResult({ score, total, out20 });
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const retry = () => { setAnswers({}); setSubmitted(false); setResult(null); window.scrollTo(0, 0); };
  const dateStr = new Date().toLocaleDateString(lang === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-FR');

  return (
    <div className="space-y-5">
      <PageHeader icon="Clipboard" title={tr(set.title)} subtitle={tr(set.desc)}
        actions={<Link to="/quiz" className="btn btn-ghost btn-sm"><Icon name="Prev" size={14} className="rtl:rotate-180" />{t('back')}</Link>} />
      <div className="print-only mb-3">
        <h1 className="h1">SMART NETWORK LAB — {tr(set.title)}</h1>
        <p>{t('ts_student')} : {progress.studentName || '—'} · {t('ts_date')} : {dateStr}</p>
      </div>

      {result && (
        <section className="card flex flex-wrap items-center gap-6 ring-1 ring-cyan-glow/40" data-testid="quiz-result" role="status">
          <div className="text-center">
            <div className="label">{t('quiz_out_of_20')}</div>
            <div className="text-5xl font-extrabold text-white" data-testid="quiz-score20">{result.out20}<span className="text-2xl text-slate-400">/20</span></div>
          </div>
          <div className="space-y-1">
            <p className="text-lg"><b data-testid="quiz-raw">{result.score}/{result.total}</b> {t('score').toLowerCase()}</p>
            <span className={'badge ' + (result.out20 >= 10 ? 'badge-ok' : 'badge-bad')}>{t(mention(result.out20))}</span>
            <p className="muted text-sm">{set.questions.filter((q) => pointsFor(q, answers[q.id]) === (q.kind === 'match' ? q.pairs.length : 1)).length}/{set.questions.length} {t('quiz_questions')} ✔</p>
          </div>
          <div className="no-print ms-auto flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={retry} data-testid="quiz-retry"><Icon name="Restart" size={16} />{t('quiz_retry')}</button>
            <button className="btn btn-ghost" onClick={() => window.print()} data-testid="quiz-print"><Icon name="Printer" size={16} />{t('quiz_print')}</button>
            <Link to="/reports" className="btn btn-ghost"><Icon name="FileText" size={16} />{t('nav_reports')}</Link>
          </div>
        </section>
      )}

      {!submitted && (
        <div className="card no-print flex flex-wrap items-center gap-3">
          <label className="label !mb-0" htmlFor="q-name">{t('rep_student_name')}</label>
          <input id="q-name" className="input max-w-xs" value={progress.studentName} onChange={(e) => setStudentName(e.target.value)} />
          <span className="muted ms-auto text-sm" data-testid="quiz-progress">{answered}/{set.questions.length} {t('quiz_answered')}</span>
        </div>
      )}

      <ol className="space-y-4">
        {set.questions.map((q, i) => (
          <QuestionView key={q.id} q={q} n={i + 1} answers={answers} setAns={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} submitted={submitted} order={q.kind === 'match' ? orders[q.id] : null} />
        ))}
      </ol>

      {!submitted ? (
        <div className="sticky bottom-3 z-10 flex justify-center no-print">
          <button className="btn btn-primary px-8 shadow-xl" onClick={submit} data-testid="quiz-submit"><Icon name="Check" size={17} />{t('quiz_submit')}</button>
        </div>
      ) : (
        <div className="no-print flex justify-center gap-2"><button className="btn btn-primary" onClick={retry}><Icon name="Restart" size={16} />{t('quiz_retry')}</button><button className="btn btn-ghost" onClick={() => navigate('/quiz')}>{t('back')}</button></div>
      )}
    </div>
  );
}

export default function Quiz({ id }: { id?: string }) {
  const set = id ? QUIZ_SETS.find((s) => s.id === id) : undefined;
  if (!id || !set) return <Index />;
  return <Runner key={set.id} set={set} />;
}
