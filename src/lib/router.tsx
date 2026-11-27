// Minimal hash-based router (no external dependency, works on any static host).
import { useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';

export function currentPath(): string {
  const h = window.location.hash.replace(/^#/, '');
  const p = h.split('?')[0] || '/';
  return p.startsWith('/') ? p : '/' + p;
}

export function navigate(to: string) {
  if (currentPath() === to) {
    window.scrollTo(0, 0);
    return;
  }
  window.location.hash = to;
}

export function usePath(): string {
  const [p, setP] = useState(currentPath());
  useEffect(() => {
    const on = () => {
      setP(currentPath());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return p;
}

export function Link({ to, children, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={'#' + to} {...rest}>
      {children}
    </a>
  );
}
