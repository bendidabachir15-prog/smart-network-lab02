import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useProgress, OWNER } from './lib/progress';
import { useLang } from './lib/i18n';
import { Link, navigate, usePath } from './lib/router';
import { Icon, Logo } from './components/ui';
import type { UIKey } from './data/ui';
import Dashboard from './pages/Dashboard';
import Models from './pages/Models';
import Protocols from './pages/Protocols';
import Simulator from './pages/Simulator';
import IpLab from './pages/IpLab';
import Security from './pages/Security';
import Designer from './pages/Designer';
import Troubleshoot from './pages/Troubleshoot';
import Quiz from './pages/Quiz';
import Glossary from './pages/Glossary';
import Revision from './pages/Revision';
import Reports from './pages/Reports';
import Present from './pages/Present';

interface NavItem { to: string; label: UIKey; icon: string; match?: string }
const NAV: { section: UIKey; items: NavItem[] }[] = [
  { section: 'section_learn', items: [
    { to: '/', label: 'nav_dashboard', icon: 'Dashboard' },
    { to: '/osi', label: 'nav_osi', icon: 'Layers' },
    { to: '/protocols', label: 'nav_protocols', icon: 'Cable', match: '/protocols' },
    { to: '/simulator', label: 'nav_simulator', icon: 'Send' },
    { to: '/ip', label: 'nav_m84', icon: 'Calculator' },
    { to: '/security', label: 'nav_m85', icon: 'ShieldCheck' },
  ] },
  { section: 'section_practice', items: [
    { to: '/designer', label: 'nav_designer', icon: 'Network' },
    { to: '/troubleshoot', label: 'nav_troubleshoot', icon: 'Wrench' },
  ] },
  { section: 'section_assess', items: [
    { to: '/quiz', label: 'nav_quiz', icon: 'Clipboard', match: '/quiz' },
  ] },
  { section: 'section_resources', items: [
    { to: '/glossary', label: 'nav_glossary', icon: 'BookA' },
    { to: '/revision', label: 'nav_revision', icon: 'BookOpen' },
    { to: '/reports', label: 'nav_reports', icon: 'FileText' },
    { to: '/present', label: 'nav_present', icon: 'Presentation' },
  ] },
];

function useSpotlight() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement | null)?.closest?.('.card') as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}

const FLAT: NavItem[] = NAV.flatMap((g) => g.items);
const TOP_DEF: [string, UIKey][] = [['/', 'tn_dashboard'], ['/osi', 'tn_osi'], ['/protocols', 'tn_protocols'], ['/ip', 'tn_ip'], ['/security', 'tn_sec'], ['/quiz', 'tn_quiz']];
const TOP: (NavItem & { short: UIKey })[] = TOP_DEF.map(([to, short]) => ({ ...FLAT.find((i) => i.to === to)!, short }));
const EXTRA: NavItem[] = FLAT.filter((i) => !TOP_DEF.some(([to]) => to === i.to));
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
const BOTTOM: (NavItem & { short: UIKey })[] = [
  { ...FLAT[0], short: 'bn_home' }, { ...FLAT[1], short: 'bn_models' }, { ...FLAT[3], short: 'bn_sim' }, { ...FLAT.find((i) => i.to === '/quiz')!, short: 'bn_quiz' },
];

function Palette({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const items = useMemo(() => FLAT.filter((i) => t(i.label).toLowerCase().includes(q.trim().toLowerCase())), [q, t]);
  useEffect(() => setIdx(0), [q]);
  const go = (i?: NavItem) => { if (i) { navigate(i.to); onClose(); } };
  return (
    <div className="no-print fixed inset-0 z-[70] flex items-start justify-center bg-black/60 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={t('search_hint')} data-testid="palette">
      <div className="card w-full max-w-lg !p-0 glow-ring" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-slate-600/30 px-4 py-3">
          <Icon name="Search" size={18} className="text-cyan-glow" />
          <input autoFocus style={{ outline: "none" }} className="w-full bg-transparent text-white placeholder:text-slate-500" placeholder={t('search_hint')} value={q} onChange={(e) => setQ(e.target.value)}
            data-testid="palette-input"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((x) => Math.min(items.length - 1, x + 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((x) => Math.max(0, x - 1)); }
              else if (e.key === 'Enter') go(items[idx]);
              else if (e.key === 'Escape') onClose();
            }} />
          <span className="kbd">Esc</span>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {items.length === 0 && <li className="muted px-3 py-6 text-center">{t('search_empty')}</li>}
          {items.map((i, k) => (
            <li key={i.to}>
              <button className={'navlink w-full ' + (k === idx ? '!bg-cyan-glow/10 !text-white' : '')} onMouseEnter={() => setIdx(k)} onClick={() => go(i)}>
                <Icon name={i.icon} size={18} /><span>{t(i.label)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Shell({ path, children }: { path: string; children: ReactNode }) {
  const { t, lang, setLang } = useLang();
  const [sheet, setSheet] = useState(false);
  const [palette, setPalette] = useState(false);
  const [more, setMore] = useState(false);
  const progress = useProgress();
  const owner = progress.studentName || OWNER;
  useSpotlight();
  useEffect(() => { setSheet(false); setPalette(false); setMore(false); window.scrollTo(0, 0); }, [path]);
  useEffect(() => {
    if (!more) return;
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('[data-more]')) setMore(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMore(false); };
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [more]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((x) => !x); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (i: NavItem) => (i.match ? path === i.to || path.startsWith(i.match + '/') : path === i.to);
  const current = FLAT.find(isActive);

  return (
    <div className="min-h-screen">
      <div>
        {/* Barre du haut : logo, navigation horizontale, recherche, langue, utilisateur */}
        <header className="topbar no-print sticky top-0 z-40" data-testid="topnav">
          <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 sm:px-6 xl:gap-3">
            <Link to="/" className="flex shrink-0 items-center gap-2.5 font-extrabold tracking-wide text-white">
              <span className="shrink-0"><Logo size={32} /></span>
              <span className="hidden min-[420px]:inline lg:hidden 2xl:inline">SMART NETWORK LAB</span>
            </Link>

            <nav className="ms-3 hidden items-center gap-0.5 lg:flex" aria-label={t('menu')}>
              {TOP.map((i) => (
                <Link key={i.to} to={i.to} className="toplink" aria-current={isActive(i) ? 'page' : undefined}>{t(i.short)}</Link>
              ))}
              <div className="relative" data-more>
                <button className="toplink" aria-expanded={more} aria-haspopup="menu" onClick={() => setMore((x) => !x)} data-testid="nav-more">
                  {t('more')}<Icon name="Down" size={14} className={'transition ' + (more ? 'rotate-180' : '')} />
                </button>
                {more && (
                  <div className="menu-panel fade-up absolute start-0 top-full z-50 mt-2 w-64 p-2" role="menu" data-testid="nav-more-panel">
                    {EXTRA.map((i) => (
                      <Link key={i.to} to={i.to} className="navlink" aria-current={isActive(i) ? 'page' : undefined} role="menuitem">
                        <Icon name={i.icon} size={18} /><span>{t(i.label)}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            <button className="ms-auto flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-400 transition hover:border-cyan-glow/60 hover:text-white 2xl:min-w-56"
              onClick={() => setPalette(true)} aria-label={t('search_btn')} data-testid="open-palette">
              <Icon name="Search" size={16} /><span className="hidden flex-1 text-start 2xl:inline">{t('search_btn')}</span><span className="kbd hidden 2xl:inline">Ctrl K</span>
            </button>
            <LangSwitch lang={lang} setLang={setLang} compact />
            <Link to="/reports" className="hidden items-center gap-2.5 rounded-full border border-white/10 bg-white/5 py-1 ps-1 pe-3 transition hover:border-cyan-glow/50 min-[1100px]:flex" data-testid="user-chip" title={t('nav_reports')}>
              <span className="avatar h-8 w-8 text-xs">{initials(owner)}</span>
              <span className="leading-tight"><span className="block text-sm font-bold text-white">{owner}</span><span className="block text-[10.5px] text-slate-400">{t('role_student')}</span></span>
            </Link>
            <div className="min-[1100px]:hidden"><Link to="/reports" className="avatar h-9 w-9 shrink-0 text-xs" aria-label={owner}>{initials(owner)}</Link></div>
          </div>
        </header>

        <main className="min-w-0 pb-24 lg:pb-0">
          <div key={path} className="fade-up mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</div>
          <footer className="no-print mx-auto max-w-7xl px-6 pb-8 text-center text-xs text-slate-500">{t('footer')}</footer>
        </main>
      </div>

      {/* Navigation basse (mobile) */}
      <nav className="bottomnav no-print fixed inset-x-0 bottom-0 z-40 flex lg:hidden" aria-label={t('menu')} data-testid="bottomnav">
        {BOTTOM.map((i) => (
          <Link key={i.to} to={i.to} className="bn-item" aria-current={isActive(i) ? 'page' : undefined}>
            <Icon name={i.icon} size={21} /><span className="max-w-full truncate">{t(i.short)}</span>
          </Link>
        ))}
        <button className="bn-item" onClick={() => setSheet(true)} aria-expanded={sheet} aria-label={t('more')} data-testid="bn-more"><Icon name="Menu" size={21} /><span>{t('more')}</span></button>
      </nav>

      {sheet && (
        <div className="no-print fixed inset-0 z-[60] flex items-end bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setSheet(false)}>
          <div className="sheet fade-up max-h-[85vh] w-full overflow-y-auto p-4" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={t('menu')} data-testid="sheet">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-500/50" />
            <div className="mb-3 flex items-center justify-between">
              <span className="text-lg font-extrabold text-white">{t('menu')}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setSheet(false)} aria-label={t('close')}><Icon name="X" size={16} /></button>
            </div>
            {NAV.map((g) => (
              <div key={g.section} className="mb-4">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">{t(g.section)}</div>
                <div className="grid grid-cols-2 gap-2">
                  {g.items.map((i) => (
                    <Link key={i.to} to={i.to} className="tile !flex-row !items-center !gap-2.5 !p-2.5" aria-current={isActive(i) ? 'page' : undefined}>
                      <span className="ico !h-9 !w-9"><Icon name={i.icon} size={18} /></span><span className="text-[13px] leading-tight">{t(i.label)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {palette && <Palette onClose={() => setPalette(false)} />}

      {/* Bouton WhatsApp flottant (fixe, lumineux) */}
      <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="wa-float no-print" aria-label="WhatsApp" title="WhatsApp" data-testid="whatsapp">
        <svg viewBox="0 0 32 32" width="30" height="30" fill="#fff" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.4 4 15.03c0 2.12.55 4.19 1.6 6.02L4 29l8.14-1.56a12 12 0 0 0 5.9 1.5C24.68 28.94 30 23.64 30 17 30 10.4 24.7 3 16.04 3Zm0 22.9c-1.8 0-3.55-.48-5.08-1.4l-.36-.22-4.83.93.95-4.7-.24-.38a9.9 9.9 0 0 1-1.52-5.3c0-5.5 4.5-9.97 10.04-9.97 5.5 0 9.96 4.47 9.96 9.97 0 5.5-4.46 9.07-8.92 11.07Zm5.46-7.45c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
      </a>
    </div>
  );
}

const WA_NUMBER = '213554057634'; // 0554057634 (Algérie)
const WA_LINK = `https://wa.me/${WA_NUMBER}`;

function LangSwitch({ lang, setLang, compact }: { lang: 'fr' | 'ar'; setLang: (l: 'fr' | 'ar') => void; compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-slate-500/30 bg-slate-400/5 p-0.5" role="group" aria-label="Language / اللغة">
      {!compact && <Icon name="Languages" size={16} className="mx-1.5 text-slate-400" />}
      <button className={'rounded-full px-3 py-1 text-sm font-bold transition ' + (lang === 'fr' ? 'bg-gradient-to-br from-indigo-600 to-cyan-600 text-white shadow' : 'text-slate-400 hover:text-white')} aria-pressed={lang === 'fr'} onClick={() => setLang('fr')}>FR</button>
      <button className={'rounded-full px-3 py-1 text-sm font-bold transition ' + (lang === 'ar' ? 'bg-gradient-to-br from-indigo-600 to-cyan-600 text-white shadow' : 'text-slate-400 hover:text-white')} aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>العربية</button>
    </div>
  );
}

export default function App() {
  const path = usePath();
  const { t } = useLang();

  if (path === '/present') return <Present />;

  let page: ReactNode;
  if (path === '/') page = <Dashboard />;
  else if (path === '/osi') page = <Models />;
  else if (path === '/protocols' || path.startsWith('/protocols/')) page = <Protocols id={path.split('/')[2]} />;
  else if (path === '/simulator') page = <Simulator />;
  else if (path === '/ip') page = <IpLab />;
  else if (path === '/security') page = <Security />;
  else if (path === '/designer') page = <Designer />;
  else if (path === '/troubleshoot') page = <Troubleshoot />;
  else if (path === '/quiz' || path.startsWith('/quiz/')) page = <Quiz id={path.split('/')[2]} />;
  else if (path === '/glossary') page = <Glossary />;
  else if (path === '/revision') page = <Revision />;
  else if (path === '/reports') page = <Reports />;
  else page = (
    <div className="card py-16 text-center">
      <h1 className="h1 mb-4">{t('not_found')}</h1>
      <Link to="/" className="btn btn-primary">{t('go_home')}</Link>
    </div>
  );

  return <Shell path={path}>{page}</Shell>;
}
