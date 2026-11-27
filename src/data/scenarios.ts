import type { L } from '../lib/i18n';

const t = (fr: string, ar: string): L => ({ fr, ar });

export type Res = 'ok' | 'unreach' | 'timeout' | 'general';
export type Cat = 'self' | 'gw' | 'lan' | 'inet' | 'name';

/** One workstation/adapter the learner can run commands from. */
export interface TestCtx {
  id: string;
  label: L;
  host: string;
  adapter: string;
  link: boolean; // physical link up?
  ip: string | null; // null = no address
  mask: string;
  gw: string | null;
  dns: string | null;
  dhcp: boolean;
  mac: string;
  ping: Record<Cat, Res>;
  override?: Record<string, Res>; // per-IP exceptions (e.g. neighbours on the same switch)
  dnsOk: boolean;
  hops?: ({ ip: string; ms: number } | null)[]; // tracert to an Internet host; null = timeout
}

export interface Check { id: string; label: L; result: L; key?: boolean }
export interface Option { id: string; label: L }

export interface Scenario {
  id: string;
  title: L;
  short: L;
  description: L;
  contexts: TestCtx[];
  checks: Check[];
  faults: Option[];
  fault: string;
  solutions: Option[];
  solution: string;
  explanation: L;
}

const MASK = '255.255.255.0';
const healthy = (id: string, label: L, host: string, ip: string, mac: string, adapter = 'Ethernet'): TestCtx => ({
  id, label, host, adapter, link: true, ip, mask: MASK, gw: '192.168.1.1', dns: '192.168.1.1', dhcp: true, mac, dnsOk: true,
  ping: { self: 'ok', gw: 'ok', lan: 'ok', inet: 'ok', name: 'ok' },
  hops: [{ ip: '192.168.1.1', ms: 1 }, { ip: '10.20.0.1', ms: 6 }, { ip: '41.200.12.1', ms: 11 }, { ip: '8.8.8.8', ms: 24 }],
});

export const SCENARIOS: Scenario[] = [
  /* ---------------------------------------------------------------- 1 */
  {
    id: 'ts-1',
    title: t('Un poste n’accède pas au réseau', 'جهاز واحد لا يصل إلى الشبكة'),
    short: t('PC-07 isolé', 'PC-07 معزول'),
    description: t(
      'Le poste PC-07 du service comptabilité n’ouvre plus aucune page ni dossier partagé depuis ce matin. Ses voisins travaillent normalement. Aucun message d’erreur précis n’est affiché, seulement l’icône réseau barrée.',
      'الجهاز PC-07 في قسم المحاسبة لا يفتح أي صفحة ولا مجلدًا مشتركًا منذ هذا الصباح، بينما يعمل جيرانه بشكل طبيعي. لا تظهر رسالة خطأ دقيقة بل أيقونة الشبكة مشطوبة فقط.'),
    contexts: [
      { id: 'pc07', label: t('PC-07 (poste en panne)', 'PC-07 (الجهاز المعطّل)'), host: 'PC-07', adapter: 'Ethernet', link: false, ip: null, mask: '', gw: null, dns: null, dhcp: true, mac: 'AA-BB-CC-00-00-07', dnsOk: false,
        ping: { self: 'general', gw: 'general', lan: 'general', inet: 'general', name: 'general' } },
      healthy('pc08', t('PC-08 (voisin fonctionnel)', 'PC-08 (جار يعمل)'), 'PC-08', '192.168.1.108', 'AA-BB-CC-00-00-08'),
    ],
    checks: [
      { id: 'nic', label: t('Voyants de la carte réseau de PC-07', 'مؤشرات بطاقة الشبكة في PC-07'), result: t('Aucun voyant allumé : pas de liaison physique détectée.', 'لا يوجد أي مؤشر مضاء: لا توجد وصلة فيزيائية.') },
      { id: 'port', label: t('Voyant du port 7 du commutateur', 'مؤشر المنفذ 7 في المبدّل'), result: t('Éteint. Les autres ports (6 et 8) clignotent en vert.', 'مطفأ. المنفذان 6 و8 يومضان بالأخضر.') },
      { id: 'cable', label: t('Cordon de brassage PC-07 ↔ prise murale (testeur de câble)', 'سلك التوصيل PC-07 ↔ المقبس (جهاز اختبار الكبل)'), result: t('Défaut détecté : paire 3-6 coupée, connecteur RJ45 écrasé côté poste.', 'تم اكتشاف عطل: الزوج 3-6 مقطوع وموصّل RJ45 مهشّم من جهة الجهاز.'), key: true },
      { id: 'sw', label: t('État du commutateur et du routeur', 'حالة المبدّل والموجّه'), result: t('Alimentés, voyants normaux, les autres postes ont accès à Internet.', 'يعملان والمؤشرات سليمة وبقية الأجهزة لديها إنترنت.') },
      { id: 'dhcp', label: t('Serveur DHCP (routeur)', 'خادم DHCP (الموجّه)'), result: t('Actif : PC-08 et les autres postes ont reçu un bail.', 'نشط: PC-08 وبقية الأجهزة حصلت على إيجار.') },
    ],
    faults: [
      { id: 'cable', label: t('Câble réseau ou prise de PC-07 défectueux (pas de liaison)', 'كبل الشبكة أو مقبس PC-07 معطوب (لا وصلة)') },
      { id: 'dhcp', label: t('Le serveur DHCP est arrêté', 'خادم DHCP متوقف') },
      { id: 'dns', label: t('Le serveur DNS est mal configuré', 'خادم DNS مهيّأ بشكل خاطئ') },
      { id: 'wan', label: t('La liaison Internet du fournisseur est coupée', 'وصلة الإنترنت لدى المزوّد مقطوعة') },
      { id: 'switch', label: t('Le commutateur entier est en panne', 'المبدّل بأكمله معطّل') },
    ],
    fault: 'cable',
    solutions: [
      { id: 'cable', label: t('Remplacer le cordon / sertir un nouveau connecteur RJ45, puis vérifier le voyant du port et ipconfig', 'استبدال السلك / تركيب موصّل RJ45 جديد ثم التحقق من مؤشر المنفذ وipconfig') },
      { id: 'dhcp', label: t('Redémarrer le service DHCP du routeur', 'إعادة تشغيل خدمة DHCP في الموجّه') },
      { id: 'dns', label: t('Saisir 8.8.8.8 comme serveur DNS du poste', 'إدخال 8.8.8.8 كخادم DNS في الجهاز') },
      { id: 'wan', label: t('Appeler le fournisseur d’accès', 'الاتصال بمزوّد خدمة الإنترنت') },
    ],
    solution: 'cable',
    explanation: t(
      'ipconfig indique « Media disconnected » : la couche 1 est en cause. Le voyant du port est éteint et le testeur confirme un câble défectueux. Un poste voisin fonctionne, donc le commutateur, le DHCP et le routeur sont sains.',
      'يُظهر ipconfig «Media disconnected» أي أن المشكلة في الطبقة 1. مؤشر المنفذ مطفأ والاختبار يؤكد كبلًا معطوبًا. الجار يعمل إذن المبدّل وDHCP والموجّه سليمة.'),
  },

  /* ---------------------------------------------------------------- 2 */
  {
    id: 'ts-2',
    title: t('Toute une rangée d’ordinateurs perd la connexion', 'صف كامل من الحواسيب يفقد الاتصال'),
    short: t('Rangée B hors réseau', 'الصف B خارج الشبكة'),
    description: t(
      'Les six postes de la rangée B (PC-B1 à PC-B6) n’ont plus accès à Internet, au serveur de fichiers ni à l’imprimante. Les postes de la rangée A fonctionnent. Les postes de la rangée B semblent pourtant « connectés ».',
      'محطات الصف B الست (من PC-B1 إلى PC-B6) فقدت الوصول إلى الإنترنت وخادم الملفات والطابعة، بينما محطات الصف A تعمل. ومع ذلك تبدو محطات الصف B «متصلة».'),
    contexts: [
      { ...healthy('b3', t('PC-B3 (rangée B, en panne)', 'PC-B3 (الصف B، معطّل)'), 'PC-B3', '192.168.1.113', 'AA-BB-CC-00-0B-03'),
        ping: { self: 'ok', gw: 'timeout', lan: 'timeout', inet: 'timeout', name: 'timeout' }, dnsOk: false,
        override: { '192.168.1.111': 'ok', '192.168.1.112': 'ok', '192.168.1.114': 'ok', '192.168.1.115': 'ok', '192.168.1.116': 'ok' },
        hops: [null, null, null, null] },
      healthy('a2', t('PC-A2 (rangée A, fonctionnelle)', 'PC-A2 (الصف A، يعمل)'), 'PC-A2', '192.168.1.102', 'AA-BB-CC-00-0A-02'),
    ],
    checks: [
      { id: 'nics', label: t('Voyants des cartes réseau de la rangée B', 'مؤشرات بطاقات الشبكة في الصف B'), result: t('Voyants verts allumés : la liaison avec SW2 est établie.', 'المؤشرات الخضراء مضاءة: الوصلة مع SW2 قائمة.') },
      { id: 'sw2', label: t('Commutateur SW2 (rangée B)', 'المبدّل SW2 (الصف B)'), result: t('Alimenté. Les ports des six postes clignotent. Le port d’uplink Gi0/24 est éteint.', 'يعمل. منافذ المحطات الست تومض. منفذ الربط Gi0/24 مطفأ.') },
      { id: 'uplink', label: t('Câble d’uplink SW2 ↔ SW1 (commutateur cœur)', 'كبل الربط SW2 ↔ SW1 (المبدّل الرئيسي)'), result: t('Le connecteur est débranché du côté SW1 (port 24) : câble arraché lors du nettoyage.', 'الموصّل مفصول من جهة SW1 (المنفذ 24): الكبل سُحب أثناء التنظيف.'), key: true },
      { id: 'sw1', label: t('Commutateur cœur SW1', 'المبدّل الرئيسي SW1'), result: t('Voyants normaux, sauf le port 24 (éteint).', 'المؤشرات سليمة ما عدا المنفذ 24 (مطفأ).') },
      { id: 'router', label: t('Routeur', 'الموجّه'), result: t('Voyants LAN et WAN normaux ; la rangée A navigue sans problème.', 'مؤشرا LAN وWAN سليمان؛ الصف A يتصفح دون مشكلة.') },
    ],
    faults: [
      { id: 'uplink', label: t('Lien d’uplink entre SW2 et le commutateur cœur coupé (câble débranché)', 'وصلة الربط بين SW2 والمبدّل الرئيسي مقطوعة (كبل مفصول)') },
      { id: 'dhcp', label: t('Le serveur DHCP est en panne', 'خادم DHCP معطّل') },
      { id: 'drivers', label: t('Les pilotes réseau des six postes sont corrompus', 'تعريفات الشبكة في المحطات الست تالفة') },
      { id: 'wan', label: t('La liaison Internet du fournisseur est coupée', 'وصلة الإنترنت لدى المزوّد مقطوعة') },
      { id: 'dns', label: t('Mauvais serveur DNS sur les postes', 'خادم DNS خاطئ في الأجهزة') },
    ],
    fault: 'uplink',
    solutions: [
      { id: 'uplink', label: t('Rebrancher (ou remplacer) le câble d’uplink SW2 ↔ SW1 et vérifier le voyant du port 24', 'إعادة توصيل (أو استبدال) كبل الربط SW2 ↔ SW1 والتحقق من مؤشر المنفذ 24') },
      { id: 'drivers', label: t('Réinstaller les pilotes sur les six postes', 'إعادة تثبيت التعريفات على المحطات الست') },
      { id: 'dhcp', label: t('Redémarrer le serveur DHCP', 'إعادة تشغيل خادم DHCP') },
      { id: 'wan', label: t('Contacter le fournisseur d’accès', 'الاتصال بمزوّد الخدمة') },
    ],
    solution: 'uplink',
    explanation: t(
      'Les postes gardent leur adresse (bail DHCP en cache) et voient leurs voisins de SW2, mais aucun équipement hors de SW2 : le groupe est isolé. Quand toute une rangée tombe, on cherche l’élément commun : ici l’uplink du commutateur.',
      'تحتفظ الأجهزة بعناوينها (إيجار DHCP مخزّن) وترى جيرانها في SW2 لكنها لا ترى أي جهاز خارجه: المجموعة معزولة. عندما يسقط صف كامل نبحث عن العنصر المشترك: هنا وصلة الربط في المبدّل.'),
  },

  /* ---------------------------------------------------------------- 3 */
  {
    id: 'ts-3',
    title: t('Le Wi-Fi fonctionne mais pas l’Ethernet', 'الـ Wi-Fi يعمل لكن Ethernet لا يعمل'),
    short: t('Ordinateur portable : Wi-Fi OK, câble KO', 'حاسوب محمول: Wi-Fi يعمل والكبل لا'),
    description: t(
      'Un ordinateur portable navigue correctement en Wi-Fi. Dès qu’on le branche par câble à la prise murale pour profiter d’un meilleur débit, plus rien ne fonctionne, alors que le voyant de la prise est vert.',
      'حاسوب محمول يتصفح بشكل سليم عبر Wi-Fi. وعند توصيله بالكبل بالمقبس الجداري للحصول على سرعة أفضل لا يعمل شيء رغم أن مؤشر المقبس أخضر.'),
    contexts: [
      { id: 'eth', label: t('Carte Ethernet du portable', 'بطاقة Ethernet في المحمول'), host: 'LAPTOP-12', adapter: 'Ethernet', link: true, ip: '192.168.0.50', mask: MASK, gw: '192.168.0.1', dns: '8.8.8.8', dhcp: false, mac: 'AA-BB-CC-00-12-01', dnsOk: false,
        ping: { self: 'ok', gw: 'unreach', lan: 'unreach', inet: 'unreach', name: 'unreach' }, hops: [null, null, null, null] },
      healthy('wifi', t('Carte Wi-Fi du portable', 'بطاقة Wi-Fi في المحمول'), 'LAPTOP-12', '192.168.1.134', 'AA-BB-CC-00-12-02', 'Wi-Fi'),
    ],
    checks: [
      { id: 'cable', label: t('Câble et prise murale', 'الكبل والمقبس الجداري'), result: t('Voyants de liaison verts côté carte et côté commutateur : le câble est bon.', 'مؤشرا الوصلة أخضران من جهة البطاقة والمبدّل: الكبل سليم.') },
      { id: 'port', label: t('Port du commutateur', 'منفذ المبدّل'), result: t('Actif, 1 Gb/s, VLAN par défaut. Un autre poste branché sur ce même port reçoit une adresse.', 'نشط بسرعة 1 غ.ب/ث وVLAN افتراضي. جهاز آخر على المنفذ نفسه يحصل على عنوان.') },
      { id: 'cfg', label: t('Propriétés IPv4 de la carte Ethernet', 'خصائص IPv4 لبطاقة Ethernet'), result: t('Configuration manuelle (statique) : 192.168.0.50 / 255.255.255.0, passerelle 192.168.0.1. Reste d’un ancien réseau.', 'إعداد يدوي (ثابت): 192.168.0.50 / 255.255.255.0 والبوابة 192.168.0.1. بقايا من شبكة قديمة.'), key: true },
      { id: 'dhcp', label: t('Serveur DHCP du routeur', 'خادم DHCP في الموجّه'), result: t('Actif : le réseau local est 192.168.1.0/24, passerelle 192.168.1.1.', 'نشط: الشبكة المحلية 192.168.1.0/24 والبوابة 192.168.1.1.') },
      { id: 'ap', label: t('Point d’accès Wi-Fi et routeur', 'نقطة الوصول Wi-Fi والموجّه'), result: t('Fonctionnent normalement (le Wi-Fi obtient 192.168.1.134 par DHCP).', 'يعملان بشكل طبيعي (Wi-Fi يحصل على 192.168.1.134 عبر DHCP).') },
    ],
    faults: [
      { id: 'static', label: t('Adresse IP statique erronée sur la carte Ethernet (mauvais sous-réseau)', 'عنوان IP ثابت خاطئ على بطاقة Ethernet (شبكة فرعية خاطئة)') },
      { id: 'cable', label: t('Câble Ethernet défectueux', 'كبل Ethernet معطوب') },
      { id: 'dhcp', label: t('Le serveur DHCP est arrêté', 'خادم DHCP متوقف') },
      { id: 'port', label: t('Port du commutateur désactivé', 'منفذ المبدّل معطّل') },
      { id: 'wan', label: t('Coupure de la ligne Internet', 'انقطاع خط الإنترنت') },
    ],
    fault: 'static',
    solutions: [
      { id: 'dhcp', label: t('Passer la carte Ethernet en « Obtenir une adresse IP automatiquement » (DHCP), puis contrôler avec ipconfig', 'ضبط بطاقة Ethernet على «الحصول على عنوان IP تلقائيًا» (DHCP) ثم التحقق بـ ipconfig') },
      { id: 'cable', label: t('Remplacer le câble Ethernet', 'استبدال كبل Ethernet') },
      { id: 'port', label: t('Réactiver le port sur le commutateur', 'إعادة تفعيل المنفذ في المبدّل') },
      { id: 'wan', label: t('Contacter le fournisseur d’accès', 'الاتصال بمزوّد الخدمة') },
    ],
    solution: 'dhcp',
    explanation: t(
      'La liaison physique est bonne (voyants verts), mais l’adresse 192.168.0.50 n’appartient pas au réseau 192.168.1.0/24 : la passerelle déclarée est inexistante, donc rien ne sort. Le Wi-Fi, lui, utilise DHCP et fonctionne.',
      'الوصلة الفيزيائية سليمة (مؤشرات خضراء) لكن العنوان 192.168.0.50 لا ينتمي إلى الشبكة 192.168.1.0/24: البوابة المعلنة غير موجودة فلا يخرج شيء. أما Wi-Fi فيستعمل DHCP ويعمل.'),
  },

  /* ---------------------------------------------------------------- 4 */
  {
    id: 'ts-4',
    title: t('Le réseau local fonctionne, mais pas Internet', 'الشبكة المحلية تعمل لكن الإنترنت لا يعمل'),
    short: t('LAN OK, Internet KO', 'LAN سليم والإنترنت معطّل'),
    description: t(
      'Tous les employés accèdent au serveur de fichiers et à l’imprimante, mais personne ne peut ouvrir un site web ni envoyer de courriel. Le problème touche aussi bien les postes câblés que le Wi-Fi.',
      'جميع الموظفين يصلون إلى خادم الملفات والطابعة لكن لا أحد يستطيع فتح موقع ويب أو إرسال بريد. المشكلة تمس الأجهزة السلكية والـ Wi-Fi معًا.'),
    contexts: [
      { ...healthy('pc05', t('PC-05 (poste de test)', 'PC-05 (جهاز الاختبار)'), 'PC-05', '192.168.1.105', 'AA-BB-CC-00-00-05'),
        ping: { self: 'ok', gw: 'ok', lan: 'ok', inet: 'timeout', name: 'general' }, dnsOk: false,
        hops: [{ ip: '192.168.1.1', ms: 1 }, null, null, null] },
    ],
    checks: [
      { id: 'lan', label: t('Voyants du commutateur et des postes', 'مؤشرات المبدّل والأجهزة'), result: t('Normaux : le réseau local est sain.', 'سليمة: الشبكة المحلية سليمة.') },
      { id: 'router', label: t('Routeur : voyants et page d’état', 'الموجّه: المؤشرات وصفحة الحالة'), result: t('Voyant LAN vert ; voyant WAN/Internet éteint. Page d’état : « WAN : déconnecté ».', 'مؤشر LAN أخضر؛ مؤشر WAN/الإنترنت مطفأ. صفحة الحالة: «WAN: غير متصل».'), key: true },
      { id: 'wan', label: t('Câble et boîtier de l’opérateur (modem / ONT)', 'كبل وصندوق المشغّل (مودم / ONT)'), result: t('Le câble WAN est mal enfiché dans le routeur et le voyant « Signal » du boîtier clignote en orange.', 'كبل WAN غير مثبّت جيدًا في الموجّه ومؤشر «الإشارة» في الصندوق يومض بالبرتقالي.') },
      { id: 'pc', label: t('Configuration du poste (passerelle et DNS)', 'إعدادات الجهاز (البوابة وDNS)'), result: t('Passerelle 192.168.1.1 et DNS 192.168.1.1 corrects, attribués par DHCP.', 'البوابة 192.168.1.1 وDNS 192.168.1.1 صحيحان ومُمنحان عبر DHCP.') },
      { id: 'others', label: t('Autres appareils (téléphones en Wi-Fi)', 'أجهزة أخرى (هواتف عبر Wi-Fi)'), result: t('Même symptôme : connectés au Wi-Fi mais « pas d’Internet ».', 'العرض نفسه: متصلة بـ Wi-Fi لكن «لا يوجد إنترنت».') },
    ],
    faults: [
      { id: 'wan', label: t('Liaison WAN du routeur vers le fournisseur d’accès coupée', 'وصلة WAN من الموجّه إلى مزوّد الخدمة مقطوعة') },
      { id: 'cable', label: t('Câble du poste défectueux', 'كبل الجهاز معطوب') },
      { id: 'dnspc', label: t('Mauvais DNS configuré sur le poste', 'DNS خاطئ في الجهاز') },
      { id: 'mask', label: t('Masque de sous-réseau erroné', 'قناع الشبكة الفرعية خاطئ') },
      { id: 'switch', label: t('Boucle réseau sur le commutateur', 'حلقة شبكية في المبدّل') },
    ],
    fault: 'wan',
    solutions: [
      { id: 'wan', label: t('Rebrancher le câble WAN / redémarrer le modem puis le routeur ; si le voyant reste éteint, appeler le fournisseur', 'إعادة توصيل كبل WAN / إعادة تشغيل المودم ثم الموجّه؛ وإن بقي المؤشر مطفأً الاتصال بالمزوّد') },
      { id: 'dnspc', label: t('Changer le DNS du poste', 'تغيير DNS في الجهاز') },
      { id: 'cable', label: t('Remplacer le câble du poste', 'استبدال كبل الجهاز') },
      { id: 'mask', label: t('Corriger le masque en 255.255.255.0', 'تصحيح القناع إلى 255.255.255.0') },
    ],
    solution: 'wan',
    explanation: t(
      'Le ping vers la passerelle réussit (LAN sain) mais celui vers 8.8.8.8 échoue, et tracert s’arrête juste après le routeur. Comme l’échec porte sur une adresse IP (pas un nom), le DNS n’est pas la cause : la sortie du routeur vers l’opérateur est coupée.',
      'ينجح ping نحو البوابة (الشبكة المحلية سليمة) ويفشل نحو 8.8.8.8 ويتوقف tracert بعد الموجّه مباشرة. ولأن الفشل يخص عنوان IP (لا اسمًا) فليس DNS هو السبب: المخرج من الموجّه نحو المشغّل مقطوع.'),
  },
];
