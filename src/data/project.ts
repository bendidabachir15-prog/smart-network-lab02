import type { L, LL } from '../lib/i18n';

const t = (fr: string, ar: string): L => ({ fr, ar });

/** Simplified requirements document for the practical project "Design a small company network". */
export const BRIEF: { title: L; items: LL }[] = [
  {
    title: t('Contexte', 'السياق'),
    items: {
      fr: ['Une petite agence de 12 collaborateurs ouvre de nouveaux locaux d’un seul étage.', 'Elle a besoin d’un réseau local fiable, d’un accès Internet partagé et d’un espace de stockage commun.', 'Le réseau doit rester simple à administrer par une seule personne.'],
      ar: ['وكالة صغيرة من 12 موظفًا تنتقل إلى مقر جديد من طابق واحد.', 'تحتاج إلى شبكة محلية موثوقة واتصال إنترنت مشترك ومساحة تخزين مشتركة.', 'يجب أن تبقى الشبكة سهلة الإدارة من شخص واحد.'],
    },
  },
  {
    title: t('Besoins fonctionnels', 'الاحتياجات الوظيفية'),
    items: {
      fr: ['10 à 15 postes de travail câblés (12 prévus).', 'Une imprimante réseau partagée par tous les postes.', 'Un serveur de stockage local pour les documents et les sauvegardes.', 'Un accès Wi-Fi pour les ordinateurs portables et les visiteurs.', 'Un accès Internet via un routeur relié au fournisseur d’accès.'],
      ar: ['من 10 إلى 15 محطة عمل سلكية (المخطَّط 12).', 'طابعة شبكية يتشاركها جميع الأجهزة.', 'خادم تخزين محلي للوثائق والنسخ الاحتياطية.', 'شبكة Wi-Fi للحواسيب المحمولة والزوار.', 'اتصال بالإنترنت عبر موجّه مرتبط بمزوّد الخدمة.'],
    },
  },
  {
    title: t('Contraintes', 'القيود'),
    items: {
      fr: ['Budget limité : matériel professionnel d’entrée de gamme.', 'Un seul réseau IP privé, adressage simple à documenter.', 'Disponibilité : l’arrêt d’un poste ne doit jamais affecter les autres.', 'Sécurité de base : pare-feu, Wi-Fi chiffré, séparation des invités.'],
      ar: ['ميزانية محدودة: عتاد مهني من الفئة الأساسية.', 'شبكة IP خاصة واحدة وعنونة بسيطة التوثيق.', 'التوافر: توقف جهاز واحد يجب ألا يؤثر على الباقي.', 'أمان أساسي: جدار حماية وWi-Fi مشفّر وفصل الضيوف.'],
    },
  },
  {
    title: t('Livrables attendus', 'المخرجات المطلوبة'),
    items: {
      fr: ['Topologie réseau (schéma).', 'Inventaire du matériel.', 'Plan d’adressage IP.', 'Plan de connexion (ports et câbles).', 'Recommandations de sécurité et de configuration.'],
      ar: ['طوبولوجيا الشبكة (مخطط).', 'جرد العتاد.', 'خطة عنونة IP.', 'مخطط التوصيل (المنافذ والكابلات).', 'توصيات الأمان والإعداد.'],
    },
  },
];

export const SECURITY_RECS: L[] = [
  t('Activer le pare-feu du routeur : politique « tout bloquer en entrée », autoriser seulement les réponses aux connexions sortantes.', 'تفعيل جدار حماية الموجّه: سياسة «منع كل الوارد» والسماح فقط بالردود على الاتصالات الصادرة.'),
  t('Changer tous les mots de passe par défaut (routeur, commutateurs, point d’accès, imprimante) et utiliser des mots de passe longs et uniques.', 'تغيير كلمات المرور الافتراضية (الموجّه والمبدّلات ونقطة الوصول والطابعة) واستعمال كلمات طويلة وفريدة.'),
  t('Protéger le Wi-Fi en WPA3 (ou WPA2-AES) avec une phrase secrète robuste ; désactiver WPS.', 'تأمين Wi-Fi بـ WPA3 (أو WPA2-AES) بعبارة مرور قوية وتعطيل WPS.'),
  t('Créer un réseau Wi-Fi invité isolé (VLAN dédié) sans accès au serveur ni à l’imprimante.', 'إنشاء شبكة Wi-Fi للضيوف معزولة (VLAN مخصص) دون وصول إلى الخادم أو الطابعة.'),
  t('Segmenter par VLAN si l’agence grandit (postes, serveurs, invités) et filtrer le trafic entre VLAN.', 'التقسيم بواسطة VLAN عند نمو الوكالة (محطات، خوادم، ضيوف) وتصفية الحركة بينها.'),
  t('Désactiver les ports inutilisés des commutateurs et limiter l’administration à un réseau de gestion.', 'تعطيل المنافذ غير المستعملة في المبدّلات وحصر الإدارة في شبكة إدارة.'),
  t('Mettre à jour le micrologiciel (firmware) des équipements et les systèmes des postes ; installer un antivirus.', 'تحديث البرنامج الثابت للأجهزة وأنظمة المحطات وتثبيت مضاد فيروسات.'),
  t('Sauvegarder le serveur selon la règle 3-2-1 (3 copies, 2 supports, 1 hors site) et tester la restauration.', 'نسخ الخادم احتياطيًا وفق قاعدة 3-2-1 (3 نسخ وحاملان ونسخة خارج الموقع) واختبار الاستعادة.'),
  t('Limiter l’accès aux dossiers du serveur par groupes d’utilisateurs (principe du moindre privilège).', 'حصر الوصول إلى مجلدات الخادم بحسب مجموعات المستخدمين (مبدأ أقل الامتيازات).'),
  t('Former les utilisateurs au phishing et à la gestion des mots de passe.', 'تدريب المستخدمين على التصيّد وإدارة كلمات المرور.'),
];

export const CONFIG_RECS: L[] = [
  t('Réseau 192.168.1.0/24 (masque 255.255.255.0) ; passerelle = routeur en 192.168.1.1.', 'الشبكة 192.168.1.0/24 (القناع 255.255.255.0)؛ البوابة = الموجّه عند 192.168.1.1.'),
  t('Adresses statiques pour l’infrastructure : routeur .1, commutateurs .2–.9, serveur .10, imprimante .20, point d’accès .30.', 'عناوين ثابتة للبنية: الموجّه .1 والمبدّلات .2–.9 والخادم .10 والطابعة .20 ونقطة الوصول .30.'),
  t('DHCP sur le routeur : plage .100–.199 pour les postes et .200–.240 pour le Wi-Fi ; réservations DHCP pour l’imprimante et le serveur.', 'DHCP على الموجّه: النطاق .100–.199 للمحطات و.200–.240 لشبكة Wi-Fi مع حجوزات DHCP للطابعة والخادم.'),
  t('DNS : le routeur relaie vers des résolveurs fiables (ex. 1.1.1.1 et 8.8.8.8) ; NAT activé pour partager l’adresse publique.', 'DNS: يعيد الموجّه التوجيه إلى مُحلِّلات موثوقة (مثل 1.1.1.1 و8.8.8.8)؛ تفعيل NAT لمشاركة العنوان العام.'),
  t('Activer STP (Spanning Tree) sur les commutateurs pour éviter les boucles ; câbler le moins de liaisons redondantes possible.', 'تفعيل STP على المبدّلات لتفادي الحلقات مع تقليل الوصلات الاحتياطية.'),
  t('Nommer les équipements de façon cohérente (PC1…PC12, SW1, SW2, SRV1, PRN1, AP1) et étiqueter les câbles et les prises.', 'تسمية الأجهزة بشكل متسق (PC1…PC12 وSW1 وSW2 وSRV1 وPRN1 وAP1) ووسم الكابلات والمقابس.'),
  t('Régler le même serveur de temps (NTP) partout pour des journaux cohérents ; activer la journalisation sur le routeur.', 'ضبط خادم الوقت (NTP) نفسه في كل مكان لسجلات متسقة وتفعيل التسجيل في الموجّه.'),
  t('Sauvegarder les fichiers de configuration des équipements après chaque changement et tenir un registre des modifications.', 'حفظ ملفات إعداد الأجهزة بعد كل تغيير مع الاحتفاظ بسجل للتعديلات.'),
  t('Brancher le serveur et le routeur sur un onduleur (UPS) pour éviter les pannes de courant.', 'توصيل الخادم والموجّه بمنظّم طاقة احتياطي (UPS) لتفادي انقطاع الكهرباء.'),
];
