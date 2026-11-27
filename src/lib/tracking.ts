// Identifiers of every explorable item, grouped per module (used by the dashboard, revision and reports).
import { PROTOCOLS } from '../data/protocols';
import type { L } from './i18n';

export interface ModuleDef {
  id: 'm83' | 'm84' | 'm85' | 'p1' | 'p2';
  num: string;
  title: L;
  short: L;
  icon: string;
  path: string;
  items: string[];
  quizSets: string[];
}

export const MODULES: ModuleDef[] = [
  {
    id: 'm83', num: '8.3', icon: 'Layers', path: '/osi',
    title: { fr: 'Expliquer les modèles et protocoles de réseau', ar: 'شرح نماذج الشبكات وبروتوكولاتها' },
    short: { fr: 'OSI, TCP/IP, 10 protocoles, simulateur de paquets', ar: 'OSI وTCP/IP وعشرة بروتوكولات ومحاكي الحزم' },
    items: ['osi', 'tcpip', 'compare', ...PROTOCOLS.map((p) => 'proto-' + p.id), 'simulator'],
    quizSets: ['m83-mcq', 'm83-tf', 'm83-match'],
  },
  {
    id: 'm84', num: '8.4', icon: 'Calculator', path: '/ip',
    title: { fr: 'Étudier l’adressage IP', ar: 'دراسة عنونة IP' },
    short: { fr: 'Leçons IPv4, calculateur, sous-réseaux, exercices', ar: 'دروس IPv4 وحاسبة وشبكات فرعية وتمارين' },
    items: ['ip-lessons', 'ip-calc', 'ip-subnet', 'ip-exercises'],
    quizSets: ['m84'],
  },
  {
    id: 'm85', num: '8.5', icon: 'ShieldCheck', path: '/security',
    title: { fr: 'Identifier les notions de base sur la sécurité réseau', ar: 'التعرّف على أساسيات أمن الشبكات' },
    short: { fr: 'Triade CIA, pare-feu, VPN, chiffrement, bonnes pratiques', ar: 'ثلاثية CIA وجدار الحماية وVPN والتشفير وأفضل الممارسات' },
    items: ['sec-lessons', 'firewall', 'sec-exercises'],
    quizSets: ['m85'],
  },
  {
    id: 'p1', num: 'P1', icon: 'Network', path: '/designer',
    title: { fr: 'Concevoir le réseau d’une petite entreprise ou agence', ar: 'تصميم شبكة مؤسسة أو وكالة صغيرة' },
    short: { fr: 'Concepteur de topologie, cahier des charges, plan d’adressage', ar: 'مصمّم الطوبولوجيا ودفتر الشروط وخطة العنونة' },
    items: ['designer', 'designer-brief', 'designer-sample', 'designer-docs'],
    quizSets: [],
  },
  {
    id: 'p2', num: 'P2', icon: 'Wrench', path: '/troubleshoot',
    title: { fr: 'Diagnostiquer une panne réseau', ar: 'تشخيص عطل في الشبكة' },
    short: { fr: 'Quatre incidents réalistes avec terminal simulé', ar: 'أربع حوادث واقعية مع طرفية محاكاة' },
    items: ['ts-1', 'ts-2', 'ts-3', 'ts-4'],
    quizSets: [],
  },
];

export const EXTRA_ITEMS = ['glossary', 'revision'];

export function moduleProgress(m: ModuleDef, visited: string[]) {
  const done = m.items.filter((i) => visited.includes(i)).length;
  return { done, total: m.items.length, pct: Math.round((done / m.items.length) * 100) };
}

export function overallProgress(visited: string[]) {
  const all = [...MODULES.flatMap((m) => m.items), ...EXTRA_ITEMS];
  const done = all.filter((i) => visited.includes(i)).length;
  return { done, total: all.length, pct: Math.round((done / all.length) * 100) };
}
