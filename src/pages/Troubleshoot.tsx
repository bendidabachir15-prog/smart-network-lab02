import { useEffect, useMemo, useRef, useState } from 'react';
import { useLang } from '../lib/i18n';
import { SCENARIOS, type Scenario } from '../data/scenarios';
import { runCommand } from '../lib/terminal';
import { Icon, PageHeader, useVisit } from '../components/ui';
import { markVisited, setStudentName, useProgress } from '../lib/progress';

function shuffled<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

interface Finding { kind: 'cmd' | 'phys'; text: string }
interface Line { cmd: string; out: string }

export function TroubleshootLab({ scenario, compact = false }: { scenario: Scenario; compact?: boolean }) {
  const { t, tr, lang } = useLang();
  const progress = useProgress();
  const [ctxId, setCtxId] = useState(scenario.contexts[0].id);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [findings, setFindings] = useState<Finding[]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const [fault, setFault] = useState('');
  const [solution, setSolution] = useState('');
  const [verdict, setVerdict] = useState<null | { ok: boolean; faultOk: boolean; solOk: boolean }>(null);
  const [report, setReport] = useState(false);
  const termRef = useRef<HTMLDivElement>(null);
  const ctx = scenario.contexts.find((c) => c.id === ctxId)!;
  // Options are shuffled so the correct answer is not always in the same position.
  const faultOpts = useMemo(() => shuffled(scenario.faults), [scenario.id]);
  const solOpts = useMemo(() => shuffled(scenario.solutions), [scenario.id]);

  useEffect(() => { termRef.current?.scrollTo({ top: termRef.current.scrollHeight }); }, [lines]);

  const exec = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const r = runCommand(ctx, cmd, lang);
    markVisited(scenario.id);
    if (r.cleared) { setLines([]); return; }
    setLines((l) => [...l, { cmd: `${ctx.host}> ${cmd}`, out: r.output }]);
    if (r.summary) setFindings((f) => [...f, { kind: 'cmd', text: `[${ctx.host}] ${r.summary}` }]);
    setInput('');
  };
  const doCheck = (id: string) => {
    if (checked.includes(id)) return;
    const c = scenario.checks.find((x) => x.id === id)!;
    setChecked([...checked, id]);
    setFindings((f) => [...f, { kind: 'phys', text: `${tr(c.label)} — ${tr(c.result)}` }]);
    markVisited(scenario.id);
  };
  const validate = () => {
    if (!fault || !solution) return;
    const faultOk = fault === scenario.fault;
    const solOk = solution === scenario.solution;
    setVerdict({ ok: faultOk && solOk, faultOk, solOk });
    markVisited(scenario.id);
  };
  const quick: string[] = ['ipconfig', 'ipconfig /all', 'ping 127.0.0.1', ctx.ip ? `ping ${ctx.ip}` : '', ctx.gw ? `ping ${ctx.gw}` : 'ping 192.168.1.1', 'ping 8.8.8.8', 'ping google.com', 'tracert 8.8.8.8', 'nslookup google.com', 'arp -a'].filter(Boolean);
  const faultLabel = (id: string) => tr(scenario.faults.find((f) => f.id === id)!.label);
  const solLabel = (id: string) => tr(scenario.solutions.find((f) => f.id === id)!.label);
  const cmdCount = findings.filter((f) => f.kind === 'cmd').length;
  const dateStr = new Date().toLocaleDateString(lang === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-FR');

  return (
    <div className="space-y-5" data-testid="ts-lab">
      <div className={'card ' + (report ? 'no-print' : '')}>
        <h3 className="h3 mb-1">{t('ts_description')}</h3>
        <p className="text-slate-200" data-testid="ts-desc">{tr(scenario.description)}</p>
      </div>

      <div className={'grid grid-cols-1 gap-5 ' + (compact ? '' : 'xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]') + (report ? ' no-print' : '')}>
        <div className="card space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h3 className="h3">{t('ts_terminal')}</h3>
            {scenario.contexts.length > 1 && (
              <div className="min-w-[14rem]"><label className="label" htmlFor="ts-ctx">{t('ts_test_from')}</label>
                <select id="ts-ctx" className="select" value={ctxId} onChange={(e) => setCtxId(e.target.value)} data-testid="ts-ctx">
                  {scenario.contexts.map((c) => <option key={c.id} value={c.id}>{tr(c.label)}</option>)}
                </select></div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5" aria-label={t('ts_tools')}>
            {quick.map((q) => <button key={q} className="badge hover:border-cyan-glow" onClick={() => exec(q)} data-testid={'q-' + q.replace(/\W+/g, '_')}>{q}</button>)}
          </div>
          <div className="terminal" ref={termRef} data-testid="ts-terminal" role="log" aria-live="polite">
            {lines.length === 0 && <span className="text-slate-500">{t('ts_cmd_help')} : help</span>}
            {lines.map((l, i) => (<div key={i}><div className="cmd">{l.cmd}</div>{l.out && <div>{l.out}</div>}<br /></div>))}
          </div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); exec(input); }}>
            <input className="input mono" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('ts_cmd_placeholder')} aria-label={t('ts_terminal')} autoComplete="off" spellCheck={false} data-testid="ts-input" />
            <button className="btn btn-primary" type="submit" data-testid="ts-run"><Icon name="Play" size={15} />{t('ts_run')}</button>
          </form>
        </div>

        <div className="space-y-5">
          <div className="card space-y-2">
            <h3 className="h3">{t('ts_physical')}</h3>
            <ul className="space-y-2">
              {scenario.checks.map((c) => (
                <li key={c.id} className="rounded-lg border border-slate-600/30 bg-navy-950/40 p-2 text-sm">
                  <button className="flex w-full items-center justify-between gap-2 text-start font-semibold" onClick={() => doCheck(c.id)} data-testid={'chk-' + c.id}>
                    <span>{tr(c.label)}</span>{checked.includes(c.id) ? <span className="badge badge-ok">{t('ts_checked')}</span> : <Icon name="Search" size={15} className="text-cyan-glow" />}
                  </button>
                  {checked.includes(c.id) && <p className={'mt-1 ' + (c.key ? 'text-warn' : 'text-slate-300')}>{tr(c.result)}</p>}
                </li>
              ))}
            </ul>
          </div>
          <div className="card space-y-2">
            <h3 className="h3">{t('ts_findings')}</h3>
            {findings.length === 0 ? <p className="muted text-sm">{t('ts_no_findings')}</p> : (
              <ul className="max-h-56 space-y-1 overflow-auto text-sm" data-testid="ts-findings">
                {findings.map((f, i) => <li key={i} className="flex gap-2"><Icon name={f.kind === 'cmd' ? 'Activity' : 'Search'} size={14} className="mt-1 shrink-0 text-cyan-glow" /><span>{f.text}</span></li>)}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className={'card space-y-4 ' + (report ? 'no-print' : '')} data-testid="ts-diagnosis">
        <h3 className="h2">{t('ts_diagnosis')}</h3>
        <div className="grid gap-4 lg:grid-cols-2">
          <fieldset><legend className="label">{t('ts_pick_fault')}</legend>
            <div className="space-y-1.5">{faultOpts.map((f) => (
              <label key={f.id} className={'flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm ' + (fault === f.id ? 'border-cyan-glow bg-cyan-glow/10' : 'border-slate-600/30')}>
                <input type="radio" name={'fault-' + scenario.id} checked={fault === f.id} onChange={() => { setFault(f.id); setVerdict(null); }} data-testid={'fault-' + f.id} /><span>{tr(f.label)}</span></label>))}</div></fieldset>
          <fieldset><legend className="label">{t('ts_pick_solution')}</legend>
            <div className="space-y-1.5">{solOpts.map((f) => (
              <label key={f.id} className={'flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm ' + (solution === f.id ? 'border-cyan-glow bg-cyan-glow/10' : 'border-slate-600/30')}>
                <input type="radio" name={'sol-' + scenario.id} checked={solution === f.id} onChange={() => { setSolution(f.id); setVerdict(null); }} data-testid={'sol-' + f.id} /><span>{tr(f.label)}</span></label>))}</div></fieldset>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={!fault || !solution} onClick={validate} data-testid="ts-validate"><Icon name="Check" size={16} />{t('ts_validate')}</button>
          <button className="btn btn-ghost" onClick={() => setReport(true)} disabled={!verdict} data-testid="ts-report-btn"><Icon name="FileText" size={16} />{t('ts_gen_report')}</button>
        </div>
        {verdict && (
          <div className={'rounded-xl border p-3 ' + (verdict.ok ? 'border-ok/50 bg-ok/10' : 'border-bad/50 bg-bad/10')} role="status" data-testid="ts-verdict" data-ok={String(verdict.ok)}>
            <p className={'font-bold ' + (verdict.ok ? 'text-ok' : 'text-bad')}>{verdict.ok ? t('ts_diag_ok') : t('ts_diag_bad')}</p>
            {!verdict.ok && <p className="text-sm">{!verdict.faultOk && t('ts_fault_wrong')} {!verdict.solOk && t('ts_solution_wrong')}</p>}
            <p className="mt-1 text-sm text-slate-200">{tr(scenario.explanation)}</p>
          </div>
        )}
      </div>

      {report && verdict && (
        <section className="card report space-y-3" data-testid="ts-report">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h2 className="h2">{t('ts_report')}</h2><p className="muted text-sm">SMART NETWORK LAB · {tr(scenario.title)}</p></div>
            <div className="no-print flex gap-2"><button className="btn btn-primary btn-sm" onClick={() => window.print()} data-testid="ts-print"><Icon name="Printer" size={15} />{t('print')}</button><button className="btn btn-ghost btn-sm" onClick={() => setReport(false)}>{t('close')}</button></div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 text-sm">
            <div className="no-print"><label className="label" htmlFor="rep-name">{t('ts_student')}</label><input id="rep-name" className="input" value={progress.studentName} onChange={(e) => setStudentName(e.target.value)} /></div>
            <div className="print-only"><b>{t('ts_student')} :</b> {progress.studentName || '—'}</div>
            <div><b>{t('ts_date')} :</b> {dateStr}</div>
          </div>
          <div><div className="label">{t('ts_description')}</div><p>{tr(scenario.description)}</p></div>
          <div><div className="label">{t('ts_steps_done')} ({findings.length})</div>
            {findings.length === 0 ? <p className="muted">—</p> : <ol className="list-decimal space-y-0.5 ps-5 text-sm">{findings.map((f, i) => <li key={i}>{f.text}</li>)}</ol>}</div>
          <table className="tbl"><tbody>
            <tr><th>{t('ts_your_fault')}</th><td>{faultLabel(fault)}</td><td>{verdict.faultOk ? '✔' : '✖'}</td></tr>
            <tr><th>{t('ts_actual_fault')}</th><td colSpan={2}>{faultLabel(scenario.fault)}</td></tr>
            <tr><th>{t('ts_your_solution')}</th><td>{solLabel(solution)}</td><td>{verdict.solOk ? '✔' : '✖'}</td></tr>
            <tr><th>{t('ts_actual_solution')}</th><td colSpan={2}>{solLabel(scenario.solution)}</td></tr>
          </tbody></table>
          <p className="text-sm text-slate-300">{tr(scenario.explanation)}</p>
          <p className="muted text-xs">{t('ts_tests_count')} : {cmdCount} · {t('ts_physical')} : {checked.length}/{scenario.checks.length}</p>
        </section>
      )}
    </div>
  );
}

export default function Troubleshoot() {
  const { t, tr } = useLang();
  const [idx, setIdx] = useState(0);
  const sc = SCENARIOS[idx];
  useVisit('ts-open');
  return (
    <div>
      <PageHeader icon="Wrench" title={t('ts_title')} subtitle={t('ts_intro')} />
      <div className="tabs mb-5 no-print" role="tablist" aria-label={t('ts_scenario')}>
        {SCENARIOS.map((s, i) => (
          <button key={s.id} role="tab" aria-selected={idx === i} className="tab" onClick={() => setIdx(i)} data-testid={'scenario-' + (i + 1)}>
            {i + 1}. {tr(s.short)}
          </button>
        ))}
      </div>
      <h2 className="h2 mb-3 no-print">{tr(sc.title)}</h2>
      <TroubleshootLab key={sc.id} scenario={sc} />
    </div>
  );
}
