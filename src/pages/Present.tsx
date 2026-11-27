import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLang } from '../lib/i18n';
import { navigate } from '../lib/router';
import { useProgress, OWNER } from '../lib/progress';
import { MODULES, moduleProgress, overallProgress } from '../lib/tracking';
import { QUIZ_SETS } from '../data/quiz';
import { SCENARIOS } from '../data/scenarios';
import { INTRO, OBJECTIVES, METHOD, MODULE_DETAILS, CONCLUSION } from '../data/report';
import { Bullets, Icon, Logo, ProgressBar, useVisit } from '../components/ui';
import { OsiExplorer } from './Models';
import { SimulatorPanel } from './Simulator';
import { IpCalculator } from './IpLab';
import { FirewallDemo } from './Security';
import { NetworkView } from './Designer';
import { TroubleshootLab } from './Troubleshoot';
import { sampleDesign } from '../lib/topology';
import { mention } from './Quiz';

interface Slide { id: string; title: string; body: ReactNode; wide?: boolean }

const isTyping = (el: EventTarget | null) => {
  const n = el as HTMLElement | null;
  return !!n && ['INPUT', 'SELECT', 'TEXTAREA'].includes(n.tagName);
};

export default function Present() {
  const { t, tr, trl, lang, dir, setLang } = useLang();
  const progress = useProgress();
  const [i, setI] = useState(0);
  useVisit('present');

  const sample = useMemo(() => sampleDesign(), []);
  const overall = overallProgress(progress.visited);

  const slides: Slide[] = useMemo(() => [
    { id: 'title', title: '', body: (
      <div className="grid h-full place-items-center text-center" data-testid="slide-title">
        <div>
          <div className="mb-6 flex justify-center"><Logo size={110} /></div>
          <h1 className="text-5xl font-extrabold tracking-wide text-white sm:text-6xl">SMART NETWORK LAB</h1>
          <p className="grad-text mt-3 text-2xl font-bold">{t('subtitle')}</p>
          <p className="mt-6 text-xl text-slate-300">{t('pres_title_slide')}</p>
          <p className="mt-4 text-xl font-semibold text-cyan-glow">{progress.studentName || OWNER}</p>
        </div>
      </div>) },
    { id: 'intro', title: t('pres_intro'), body: <div className="space-y-4 text-xl leading-relaxed text-slate-200">{INTRO.map((p, k) => <p key={k}>{tr(p)}</p>)}</div> },
    { id: 'objectives', title: t('pres_objectives'), body: <div className="text-lg"><Bullets items={trl(OBJECTIVES)} /></div> },
    { id: 'method', title: t('pres_method'), body: (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {METHOD.map((m, k) => <div key={k} className="card"><h3 className="h2">{tr(m.title)}</h3><p className="mt-2 text-lg text-slate-300">{tr(m.text)}</p></div>)}
      </div>) },
    { id: 'modules', title: t('pres_demo'), body: (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {MODULES.map((m) => (
          <div key={m.id} className="card">
            <div className="mb-2 flex items-center gap-2"><span className="badge badge-info">{m.num}</span><Icon name={m.icon} size={20} className="text-cyan-glow" /></div>
            <h3 className="h3">{tr(m.title)}</h3>
            <p className="mt-1 text-sm text-slate-300">{tr(MODULE_DETAILS[m.id].text)}</p>
          </div>))}
      </div>) },
    { id: 'osi', title: t('pres_slide_demo_osi'), wide: true, body: <OsiExplorer compact /> },
    { id: 'sim', title: t('pres_slide_demo_sim'), wide: true, body: <SimulatorPanel compact /> },
    { id: 'ip', title: t('pres_slide_demo_ip'), wide: true, body: <IpCalculator /> },
    { id: 'fw', title: t('pres_slide_demo_fw'), wide: true, body: <FirewallDemo compact /> },
    { id: 'des', title: t('pres_slide_demo_des'), wide: true, body: <NetworkView design={sample} /> },
    { id: 'ts', title: t('pres_slide_demo_ts'), wide: true, body: <TroubleshootLab scenario={SCENARIOS[0]} compact /> },
    { id: 'results', title: t('pres_results'), body: (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2" data-testid="slide-results">
        <div className="card">
          <div className="mb-1 flex justify-between"><span className="muted">{t('pres_progress')}</span><b className="text-2xl text-white">{overall.pct}%</b></div>
          <ProgressBar value={overall.pct} />
          <div className="mt-4 space-y-3">
            {MODULES.map((m) => { const p = moduleProgress(m, progress.visited); return (
              <div key={m.id}><div className="mb-1 flex justify-between text-sm"><span>{m.num} — {tr(m.short)}</span><span>{p.pct}%</span></div><ProgressBar value={p.pct} /></div>); })}
          </div>
        </div>
        <div className="card">
          <h3 className="h3 mb-2">{t('assessment_results')}</h3>
          {Object.keys(progress.quiz).length === 0 ? <p className="muted">{t('pres_no_results')}</p> : (
            <ul className="space-y-2">{QUIZ_SETS.filter((s) => progress.quiz[s.id]).map((s) => { const r = progress.quiz[s.id]; return (
              <li key={s.id} className="flex items-center justify-between gap-2"><span>{tr(s.title)}</span><span className={'badge ' + (r.out20 >= 10 ? 'badge-ok' : 'badge-bad')}>{r.out20}/20 · {t(mention(r.out20))}</span></li>); })}</ul>)}
        </div>
      </div>) },
    { id: 'conclusion', title: t('pres_conclusion'), body: <div className="space-y-4 text-xl leading-relaxed text-slate-200">{CONCLUSION.map((p, k) => <p key={k}>{tr(p)}</p>)}</div> },
    { id: 'thanks', title: '', body: (
      <div className="grid h-full place-items-center text-center"><div>
        <div className="mb-6 flex justify-center"><Logo size={90} /></div>
        <h2 className="text-5xl font-extrabold text-white">{t('pres_thanks')}</h2>
        <p className="grad-text mt-4 text-3xl font-bold">{t('pres_questions')}</p>
      </div></div>) },
  ], [t, tr, trl, lang, progress, sample, overall.pct, overall.done]);

  const last = slides.length - 1;
  const go = useCallback((n: number) => setI((x) => Math.max(0, Math.min(last, typeof n === 'number' ? n : x))), [last]);
  const step = useCallback((d: number) => setI((x) => Math.max(0, Math.min(last, x + d))), [last]);

  const exit = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    navigate('/');
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { exit(); return; }
      if (isTyping(e.target)) return;
      const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === fwd || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); step(1); }
      else if (e.key === back || e.key === 'PageUp') { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(last);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dir, step, go, last, exit]);

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const s = slides[i];
  return (
    <div className="present flex flex-col" data-testid="present" role="region" aria-label="SMART NETWORK LAB presentation">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-600/30 px-4 py-2">
        <div className="flex items-center gap-2 text-sm font-bold text-white"><Logo size={26} /><span className="hidden sm:inline">SMART NETWORK LAB</span></div>
        <div className="flex items-center gap-2">
          <button className={'btn btn-sm ' + (lang === 'fr' ? 'btn-primary' : 'btn-ghost')} onClick={() => setLang('fr')} aria-pressed={lang === 'fr'}>FR</button>
          <button className={'btn btn-sm ' + (lang === 'ar' ? 'btn-primary' : 'btn-ghost')} onClick={() => setLang('ar')} aria-pressed={lang === 'ar'}>العربية</button>
          <button className="btn btn-ghost btn-sm" onClick={fullscreen} data-testid="pres-fullscreen"><Icon name="Maximize" size={15} /><span className="hidden sm:inline">{t('pres_fullscreen')}</span></button>
          <button className="btn btn-danger btn-sm" onClick={exit} data-testid="pres-exit"><Icon name="X" size={15} />{t('pres_exit')}</button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto px-5 py-6 sm:px-10" key={s.id + lang}>
        <div className={'mx-auto fade-up ' + (s.wide ? 'max-w-7xl' : 'max-w-6xl') + (s.title ? '' : ' h-full')}>
          {s.title && <h2 className="mb-6 text-3xl font-extrabold text-white sm:text-4xl"><span className="grad-text">{s.title}</span></h2>}
          <div className={s.title ? '' : 'h-full'} data-testid={'slide-' + s.id}>{s.body}</div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-600/30 px-4 py-2">
        <button className="btn btn-ghost btn-sm" onClick={() => step(-1)} disabled={i === 0} data-testid="pres-prev"><Icon name="Prev" size={16} className="rtl:rotate-180" />{t('pres_prev')}</button>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span className="text-sm text-slate-300" data-testid="pres-counter">{t('pres_slide')} {i + 1} {t('pres_of')} {slides.length}</span>
          <div className="flex gap-1">{slides.map((x, k) => <button key={x.id} aria-label={`${t('pres_slide')} ${k + 1}`} onClick={() => go(k)} className={'h-1.5 rounded-full transition-all ' + (k === i ? 'w-6 bg-cyan-glow' : 'w-2 bg-slate-600 hover:bg-slate-400')} />)}</div>
          <span className="hidden text-xs text-slate-500 md:inline">{t('pres_hint')}</span>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => step(1)} disabled={i === last} data-testid="pres-next">{t('pres_next')}<Icon name="Next" size={16} className="rtl:rotate-180" /></button>
      </div>
    </div>
  );
}
