import { useEffect, useId, type ReactNode } from 'react';
import {
  LuLayoutDashboard, LuLayers, LuNetwork, LuSend, LuCalculator, LuShieldCheck, LuWrench, LuClipboardCheck,
  LuBookA, LuBookOpen, LuFileText, LuPresentation, LuMenu, LuX, LuGlobe, LuLock, LuSearch, LuWifi, LuLink,
  LuZap, LuRoute, LuActivity, LuCable, LuPlay, LuPause, LuRotateCcw, LuPrinter, LuMonitor, LuRouter, LuServer,
  LuHardDrive, LuCheck, LuChevronRight, LuChevronLeft, LuChevronDown, LuMaximize, LuLanguages, LuTrash2, LuPlus, LuCircleCheck,
  LuCircleX, LuCloud, LuStepForward, LuSplit, LuMousePointerClick, LuDownload, LuShield, LuWorkflow, LuCpu,
} from 'react-icons/lu';
import type { IconType } from 'react-icons';
import { markVisited } from '../lib/progress';

export const ICONS: Record<string, IconType> = {
  Dashboard: LuLayoutDashboard, Layers: LuLayers, Network: LuNetwork, Send: LuSend, Calculator: LuCalculator,
  ShieldCheck: LuShieldCheck, Wrench: LuWrench, Clipboard: LuClipboardCheck, BookA: LuBookA, BookOpen: LuBookOpen,
  FileText: LuFileText, Presentation: LuPresentation, Menu: LuMenu, X: LuX, Globe: LuGlobe, Lock: LuLock,
  Search: LuSearch, Wifi: LuWifi, Link: LuLink, Zap: LuZap, Route: LuRoute, Activity: LuActivity, Cable: LuCable,
  Play: LuPlay, Pause: LuPause, Restart: LuRotateCcw, Printer: LuPrinter, Monitor: LuMonitor, Router: LuRouter,
  Down: LuChevronDown, Server: LuServer, HardDrive: LuHardDrive, Check: LuCheck, Next: LuChevronRight, Prev: LuChevronLeft,
  Maximize: LuMaximize, Languages: LuLanguages, Trash: LuTrash2, Plus: LuPlus, Ok: LuCircleCheck, Bad: LuCircleX,
  Cloud: LuCloud, Step: LuStepForward, Split: LuSplit, Click: LuMousePointerClick, Download: LuDownload,
  Shield: LuShield, Workflow: LuWorkflow, Cpu: LuCpu,
};

export function Icon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const C = ICONS[name] ?? LuNetwork;
  return <C size={size} className={className} aria-hidden="true" />;
}

/** Mark a page/lab as explored (persisted progress). */
export function useVisit(id: string) {
  useEffect(() => { markVisited(id); }, [id]);
}

export function PageHeader({ title, subtitle, icon, actions }: { title: string; subtitle?: string; icon?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3 fade-up">
      <div className="flex items-start gap-3">
        {icon && (
          <span className="mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-electric/30 to-cyan-glow/20 text-cyan-glow ring-1 ring-cyan-glow/30">
            <Icon name={icon} size={22} />
          </span>
        )}
        <div>
          <h1 className="h1">{title}</h1>
          {subtitle && <p className="muted mt-1 max-w-3xl">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; icon?: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="tabs mb-5 no-print" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className="tab inline-flex items-center gap-2" onClick={() => onChange(t.id)}>
          {t.icon && <Icon name={t.icon} size={15} />}
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((x, i) => (
        <li key={i} className="flex gap-2 text-slate-200">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-glow" />
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}

export function Section({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <h3 className="h3 mb-2">{title}</h3>
      {children}
    </section>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="bar" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: v + '%' }} />
    </div>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  const gid = 'lg' + useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#0f1b3d" stroke={`url(#${gid})`} strokeWidth="2" />
      <g stroke={`url(#${gid})`} strokeWidth="2.4" strokeLinecap="round">
        <line x1="24" y1="24" x2="12" y2="13" /><line x1="24" y1="24" x2="36" y2="13" />
        <line x1="24" y1="24" x2="12" y2="35" /><line x1="24" y1="24" x2="36" y2="35" />
      </g>
      <circle cx="24" cy="24" r="5" fill={`url(#${gid})`} />
      {[[12, 13], [36, 13], [12, 35], [36, 35]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="3.2" fill="#0a1128" stroke="#22d3ee" strokeWidth="2" />)}
    </svg>
  );
}

/** Wraps technical tokens so they stay left-to-right inside Arabic text. */
export function Mono({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={'mono ' + className}>{children}</span>;
}
