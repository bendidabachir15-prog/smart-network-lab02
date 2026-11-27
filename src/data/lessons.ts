import type { L, LL } from '../lib/i18n';

export interface Lesson {
  id: string;
  title: L;
  body: L;
  points: LL;
  example?: L;
  tip?: L;
}

const t = (fr: string, ar: string): L => ({ fr, ar });
const tt = (fr: string[], ar: string[]): LL => ({ fr, ar });

/* ===================== Module 8.4 : Adressage IP ===================== */
export const IP_LESSONS: Lesson[] = [
  {
    id: 'ipv4',
    title: t('L’adresse IPv4', 'عنوان IPv4'),
    body: t(
      'Une adresse IPv4 est un identifiant logique de 32 bits attribué à une interface réseau. Elle permet d’identifier une machine et de l’atteindre à travers les réseaux. Elle est notée en décimal pointé, par exemple 192.168.1.10.',
      'عنوان IPv4 معرّف منطقي من 32 بتاً يُمنح لواجهة شبكة. يتيح تحديد الجهاز والوصول إليه عبر الشبكات. يُكتب بالنظام العشري المنقوط، مثل 192.168.1.10.'
    ),
    points: tt(
      ['32 bits au total, soit 2^32 ≈ 4,3 milliards d’adresses', 'Écriture décimale pointée : 4 nombres de 0 à 255', 'Une adresse est attribuée à chaque interface, pas à la machine', 'Épuisement des adresses : IPv6 (128 bits) en est le successeur'],
      ['32 بتاً إجمالاً، أي 2^32 ≈ 4.3 مليار عنوان', 'الكتابة العشرية المنقوطة: 4 أرقام من 0 إلى 255', 'يُمنح العنوان لكل واجهة وليس للجهاز', 'نفاد العناوين: IPv6 (128 بت) هو الخلف']
    ),
    example: t('192.168.1.10 en binaire : 11000000.10101000.00000001.00001010.', 'العنوان 192.168.1.10 بالثنائي: 11000000.10101000.00000001.00001010.'),
    tip: t('Pour vérifier la configuration IP d’un poste : ipconfig (Windows) ou ip a (Linux).', 'للتحقق من إعدادات IP في جهاز: ipconfig (ويندوز) أو ip a (لينكس).'),
  },
  {
    id: 'structure',
    title: t('Structure d’une adresse', 'بنية العنوان'),
    body: t(
      'Une adresse IPv4 comporte 4 octets de 8 bits chacun. Elle se divise en deux parties : la partie réseau, commune à toutes les machines du même réseau, et la partie hôte, propre à chaque machine. Le masque indique la frontière entre les deux.',
      'يتكون عنوان IPv4 من 4 بايتات (أوكتيت) كل منها 8 بتات. ينقسم إلى جزأين: جزء الشبكة المشترك بين كل أجهزة الشبكة، وجزء المضيف الخاص بكل جهاز. ويحدد القناع الحد الفاصل بينهما.'
    ),
    points: tt(
      ['Chaque octet vaut de 0 à 255 (2^8 = 256 valeurs)', 'Partie réseau : identifie le réseau', 'Partie hôte : identifie la machine dans le réseau', 'Le masque de sous-réseau sépare les deux parties'],
      ['قيمة كل أوكتيت من 0 إلى 255 (2^8 = 256 قيمة)', 'جزء الشبكة: يحدد الشبكة', 'جزء المضيف: يحدد الجهاز داخل الشبكة', 'قناع الشبكة الفرعية يفصل بين الجزأين']
    ),
    example: t('192.168.1.10 avec le masque 255.255.255.0 : réseau = 192.168.1, hôte = .10.', 'العنوان 192.168.1.10 مع القناع 255.255.255.0: الشبكة = 192.168.1 والمضيف = ‎.10.'),
  },
  {
    id: 'public-private',
    title: t('Adresses publiques et privées', 'العناوين العامة والخاصة'),
    body: t(
      'Les adresses publiques sont uniques sur Internet et attribuées par les opérateurs. Les adresses privées (RFC 1918) sont réservées aux réseaux internes, non routées sur Internet : elles sont réutilisables par chaque organisation. Le NAT permet à ces machines d’accéder à Internet via une adresse publique.',
      'العناوين العامة فريدة على الإنترنت ويمنحها مزودو الخدمة. أما العناوين الخاصة (RFC 1918) فمخصصة للشبكات الداخلية ولا تُوجَّه على الإنترنت، ويمكن لكل مؤسسة إعادة استخدامها. تتيح ترجمة العناوين NAT لهذه الأجهزة الوصول إلى الإنترنت عبر عنوان عام.'
    ),
    points: tt(
      ['10.0.0.0/8 : 10.0.0.0 à 10.255.255.255', '172.16.0.0/12 : 172.16.0.0 à 172.31.255.255', '192.168.0.0/16 : 192.168.0.0 à 192.168.255.255', 'APIPA 169.254.0.0/16 : adresse auto-attribuée quand le DHCP est injoignable', 'Loopback 127.0.0.0/8 : test local (127.0.0.1)'],
      ['‏10.0.0.0/8: من 10.0.0.0 إلى 10.255.255.255', '‏172.16.0.0/12: من 172.16.0.0 إلى 172.31.255.255', '‏192.168.0.0/16: من 192.168.0.0 إلى 192.168.255.255', 'APIPA ‏169.254.0.0/16: عنوان ذاتي عند تعذّر الوصول إلى DHCP', 'الحلقة الراجعة Loopback ‏127.0.0.0/8: اختبار محلي (127.0.0.1)']
    ),
    example: t('Un PC en 169.254.x.x signale presque toujours un échec d’obtention d’adresse auprès du serveur DHCP.', 'ظهور عنوان 169.254.x.x في حاسوب يدل غالباً على فشل الحصول على عنوان من خادم DHCP.'),
    tip: t('172.32.0.1 n’est PAS privée : la plage privée s’arrête à 172.31.255.255.', 'العنوان 172.32.0.1 ليس خاصاً: النطاق الخاص ينتهي عند 172.31.255.255.'),
  },
  {
    id: 'static-dynamic',
    title: t('Adressage statique et dynamique', 'العنونة الثابتة والديناميكية'),
    body: t(
      'En adressage statique, l’administrateur saisit manuellement l’adresse, le masque et la passerelle. En adressage dynamique, un serveur DHCP les attribue automatiquement pour une durée limitée (bail). Le choix dépend du rôle de l’équipement.',
      'في العنونة الثابتة يُدخل المسؤول العنوان والقناع والبوابة يدوياً. أما في العنونة الديناميكية فيمنحها خادم DHCP تلقائياً لمدة محدودة (الإيجار). ويعتمد الاختيار على دور الجهاز.'
    ),
    points: tt(
      ['Statique : serveurs, imprimantes, routeurs, caméras IP', 'Dynamique (DHCP) : postes clients, smartphones, portables', 'DHCP réduit les erreurs et les conflits d’adresses', 'On peut réserver une adresse à une MAC donnée (réservation DHCP)'],
      ['ثابت: الخوادم والطابعات والموجّهات وكاميرات IP', 'ديناميكي (DHCP): أجهزة المستخدمين والهواتف والحواسيب المحمولة', 'يقلل DHCP الأخطاء وتعارض العناوين', 'يمكن حجز عنوان لعنوان MAC معين (حجز DHCP)']
    ),
    example: t('Imprimante en 192.168.1.50 fixe ; postes en DHCP sur 192.168.1.100 à 192.168.1.200.', 'طابعة بعنوان ثابت 192.168.1.50؛ والأجهزة بـ DHCP ضمن 192.168.1.100 إلى 192.168.1.200.'),
  },
  {
    id: 'mask',
    title: t('Le masque de sous-réseau', 'قناع الشبكة الفرعية'),
    body: t(
      'Le masque est un nombre de 32 bits formé de 1 consécutifs (partie réseau) suivis de 0 (partie hôte). En appliquant un ET logique entre l’adresse et le masque, on obtient l’adresse du réseau. Un hôte compare ainsi la destination à son propre réseau pour savoir si elle est locale.',
      'القناع عدد من 32 بتاً يتكون من أصفار تسبقها أحاد متتالية (جزء الشبكة) ثم أصفار (جزء المضيف). بتطبيق عملية AND المنطقية بين العنوان والقناع نحصل على عنوان الشبكة. وبذلك يقارن الجهاز الوجهة بشبكته ليعرف هل هي محلية.'
    ),
    points: tt(
      ['255.255.255.0 = /24 ; 255.255.0.0 = /16 ; 255.0.0.0 = /8', '255.255.255.192 = /26 ; 255.255.255.128 = /25', 'Les 1 du masque doivent être contigus', 'Adresse réseau = adresse ET masque'],
      ['‏255.255.255.0 = ‎/24 ؛ 255.255.0.0 = ‎/16 ؛ 255.0.0.0 = ‎/8', '‏255.255.255.192 = ‎/26 ؛ 255.255.255.128 = ‎/25', 'يجب أن تكون أحاد القناع متتالية', 'عنوان الشبكة = العنوان AND القناع']
    ),
    example: t('192.168.1.77 ET 255.255.255.192 : 77 = 01001101, 192 = 11000000, ET = 01000000 = 64, soit le réseau 192.168.1.64.', 'العنوان 192.168.1.77 AND القناع 255.255.255.192: ‏77 = 01001101 و192 = 11000000 والناتج 01000000 = 64، أي الشبكة 192.168.1.64.'),
  },
  {
    id: 'gateway',
    title: t('La passerelle par défaut', 'البوابة الافتراضية'),
    body: t(
      'La passerelle par défaut est l’adresse du routeur local vers lequel un hôte envoie tous les paquets destinés à un autre réseau. Elle doit appartenir au même réseau que l’hôte. Sans passerelle, l’hôte ne communique qu’avec son réseau local.',
      'البوابة الافتراضية هي عنوان الموجّه المحلي الذي يرسل إليه المضيف كل الحزم الموجهة إلى شبكة أخرى. ويجب أن تنتمي إلى نفس شبكة المضيف. وبدونها لا يتصل الجهاز إلا بشبكته المحلية.'
    ),
    points: tt(
      ['C’est l’interface du routeur côté LAN', 'Souvent la première ou la dernière adresse utilisable (ex. .1 ou .254)', 'Doit être dans le même sous-réseau que l’hôte', 'Une mauvaise passerelle = pas d’accès à Internet mais LAN fonctionnel'],
      ['هي واجهة الموجّه المطلة على الشبكة المحلية', 'غالباً أول عنوان صالح أو آخره (مثل ‎.1 أو ‎.254)', 'يجب أن تكون في نفس الشبكة الفرعية للمضيف', 'بوابة خاطئة = لا إنترنت لكن الشبكة المحلية تعمل']
    ),
    example: t('PC 192.168.1.10/24 : la passerelle 192.168.1.1 convient ; 192.168.2.1 est invalide (autre réseau).', 'حاسوب 192.168.1.10/24: البوابة 192.168.1.1 مناسبة، أما 192.168.2.1 فغير صالحة (شبكة أخرى).'),
  },
  {
    id: 'network-address',
    title: t('L’adresse réseau', 'عنوان الشبكة'),
    body: t(
      'L’adresse réseau est la première adresse du bloc : tous les bits de la partie hôte sont à 0. Elle identifie le réseau lui-même et ne peut pas être attribuée à une machine. On l’obtient par un ET logique entre l’adresse IP et le masque.',
      'عنوان الشبكة هو أول عنوان في الكتلة: كل بتات جزء المضيف تساوي 0. يعرّف الشبكة نفسها ولا يمكن منحه لجهاز. نحصل عليه بعملية AND المنطقية بين عنوان IP والقناع.'
    ),
    points: tt(
      ['Partie hôte = que des 0', 'Non attribuable à un équipement', 'Apparaît dans les tables de routage', 'Première adresse du bloc'],
      ['جزء المضيف = أصفار فقط', 'لا يُمنح لأي جهاز', 'يظهر في جداول التوجيه', 'أول عنوان في الكتلة']
    ),
    example: t('172.16.45.9/16 : réseau 172.16.0.0 ; 192.168.10.130/25 : réseau 192.168.10.128.', 'العنوان 172.16.45.9/16: الشبكة 172.16.0.0؛ والعنوان 192.168.10.130/25: الشبكة 192.168.10.128.'),
  },
  {
    id: 'broadcast',
    title: t('L’adresse de diffusion (broadcast)', 'عنوان البث (Broadcast)'),
    body: t(
      'L’adresse de broadcast est la dernière adresse du bloc : tous les bits de la partie hôte sont à 1. Un paquet envoyé à cette adresse est reçu par toutes les machines du réseau. Elle n’est pas attribuable à un hôte.',
      'عنوان البث هو آخر عنوان في الكتلة: كل بتات جزء المضيف تساوي 1. تصل الحزمة المرسلة إليه إلى جميع أجهزة الشبكة. ولا يمكن منحه لمضيف.'
    ),
    points: tt(
      ['Partie hôte = que des 1', 'Dernière adresse du bloc, non attribuable', 'Utilisée par ARP, DHCP Discover', 'Plage utilisable = de réseau + 1 à broadcast − 1'],
      ['جزء المضيف = آحاد فقط', 'آخر عنوان في الكتلة ولا يُمنح', 'تستخدمه ARP وDHCP Discover', 'النطاق الصالح = من الشبكة + 1 إلى البث − 1']
    ),
    example: t('192.168.1.0/24 : broadcast 192.168.1.255 ; hôtes de .1 à .254. Pour 192.168.1.64/26 : broadcast .127.', 'الشبكة 192.168.1.0/24: البث 192.168.1.255 والمضيفون من ‎.1 إلى ‎.254. وللشبكة 192.168.1.64/26: البث ‎.127.'),
  },
  {
    id: 'cidr',
    title: t('La notation CIDR', 'ترميز CIDR'),
    body: t(
      'CIDR (Classless Inter-Domain Routing) note le masque par un préfixe /n, où n est le nombre de bits à 1. Il permet de créer des réseaux de taille quelconque, sans les classes. Le nombre d’hôtes utilisables vaut 2^(32−n) − 2.',
      'يكتب CIDR (التوجيه بين النطاقات بدون فئات) القناع على شكل بادئة ‎/n حيث n عدد بتات الآحاد. يتيح إنشاء شبكات بأي حجم دون الاعتماد على الفئات. وعدد المضيفين الصالحين = 2^(32−n) − 2.'
    ),
    points: tt(
      ['/24 : 2^8 − 2 = 254 hôtes', '/26 : 2^6 − 2 = 62 hôtes', '/30 : 2^2 − 2 = 2 hôtes (liaison point à point)', 'Taille du bloc = 2^(32−n) adresses'],
      ['‏/24: ‏2^8 − 2 = 254 مضيفاً', '‏/26: ‏2^6 − 2 = 62 مضيفاً', '‏/30: ‏2^2 − 2 = مضيفان (وصلة نقطة لنقطة)', 'حجم الكتلة = 2^(32−n) عنواناً']
    ),
    example: t('192.168.1.0/24 = 192.168.1.0 avec le masque 255.255.255.0.', 'الشبكة 192.168.1.0/24 تعني 192.168.1.0 مع القناع 255.255.255.0.'),
    tip: t('Astuce : bloc = 256 − dernier octet du masque (ex. 256 − 192 = 64).', 'نصيحة: حجم الكتلة = 256 − آخر أوكتيت في القناع (مثلاً 256 − 192 = 64).'),
  },
  {
    id: 'subnetting',
    title: t('Le découpage en sous-réseaux', 'تقسيم الشبكة إلى شبكات فرعية'),
    body: t(
      'Découper un réseau (subnetting), c’est emprunter des bits à la partie hôte pour créer plusieurs sous-réseaux. Avec b bits empruntés, on obtient 2^b sous-réseaux. On isole ainsi les services (pare-feu, sécurité, diffusion limitée) et on économise les adresses.',
      'تقسيم الشبكة (Subnetting) هو استعارة بتات من جزء المضيف لإنشاء عدة شبكات فرعية. باستعارة b بتات نحصل على 2^b شبكة فرعية. بذلك نعزل الخدمات ونحدّ من البث ونوفّر العناوين.'
    ),
    points: tt(
      ['1) Déterminer le nombre de sous-réseaux : 4 = 2^2, donc 2 bits empruntés', '2) Nouveau préfixe : /24 + 2 = /26 (masque 255.255.255.192)', '3) Taille du bloc : 2^(32−26) = 64 adresses, soit 62 hôtes', '4) Pas = 256 − 192 = 64 : les réseaux démarrent à 0, 64, 128, 192', '5) Pour chacun : réseau, hôtes (+1 à −2), broadcast'],
      ['1) تحديد عدد الشبكات الفرعية: 4 = 2^2 إذن استعارة بتين', '2) البادئة الجديدة: ‎/24 + 2 = ‎/26 (القناع 255.255.255.192)', '3) حجم الكتلة: 2^(32−26) = 64 عنواناً أي 62 مضيفاً', '4) الخطوة = 256 − 192 = 64: تبدأ الشبكات عند 0 و64 و128 و192', '5) لكل شبكة: العنوان، المضيفون (من +1 إلى −2)، والبث']
    ),
    example: t(
      '192.168.1.0/24 en 4 sous-réseaux /26 : (1) 192.168.1.0, hôtes .1 à .62, broadcast .63 ; (2) 192.168.1.64, hôtes .65 à .126, broadcast .127 ; (3) 192.168.1.128, hôtes .129 à .190, broadcast .191 ; (4) 192.168.1.192, hôtes .193 à .254, broadcast .255.',
      'تقسيم 192.168.1.0/24 إلى 4 شبكات فرعية ‎/26: (1) ‏192.168.1.0 والمضيفون من ‎.1 إلى ‎.62 والبث ‎.63؛ (2) ‏192.168.1.64 والمضيفون من ‎.65 إلى ‎.126 والبث ‎.127؛ (3) ‏192.168.1.128 والمضيفون من ‎.129 إلى ‎.190 والبث ‎.191؛ (4) ‏192.168.1.192 والمضيفون من ‎.193 إلى ‎.254 والبث ‎.255.'
    ),
    tip: t('Vérification : 4 × 64 = 256 adresses, soit le /24 initial entier.', 'تحقق: 4 × 64 = 256 عنواناً أي كامل الشبكة ‎/24 الأصلية.'),
  },
  {
    id: 'classes',
    title: t('Les classes d’adresses (historique)', 'فئات العناوين (تاريخياً)'),
    body: t(
      'Historiquement, l’espace IPv4 était divisé en classes selon les premiers bits de l’adresse, chacune avec un masque fixe. Ce système gaspillait des adresses et a été remplacé par CIDR, qui utilise des préfixes de longueur variable. Les classes restent utiles pour le vocabulaire.',
      'كان فضاء IPv4 تاريخياً مقسماً إلى فئات بحسب البتات الأولى من العنوان، ولكل فئة قناع ثابت. أدى هذا النظام إلى هدر العناوين فحلّ محله CIDR ببادئات متغيرة الطول. وتبقى الفئات مفيدة للمصطلحات.'
    ),
    points: tt(
      ['Classe A : 1 à 126, masque /8 (127 réservé au loopback)', 'Classe B : 128 à 191, masque /16', 'Classe C : 192 à 223, masque /24', 'Classe D : 224 à 239, multicast (pas d’hôtes)', 'Classe E : 240 à 255, expérimentale'],
      ['الفئة A: من 1 إلى 126 والقناع ‎/8 (127 محجوز للحلقة الراجعة)', 'الفئة B: من 128 إلى 191 والقناع ‎/16', 'الفئة C: من 192 إلى 223 والقناع ‎/24', 'الفئة D: من 224 إلى 239 للبث المتعدد (Multicast) دون مضيفين', 'الفئة E: من 240 إلى 255 تجريبية']
    ),
    example: t('10.1.2.3 est de classe A, 172.20.0.5 de classe B, 192.168.1.1 de classe C, 224.0.0.5 de classe D.', 'العنوان 10.1.2.3 من الفئة A و172.20.0.5 من الفئة B و192.168.1.1 من الفئة C و224.0.0.5 من الفئة D.'),
    tip: t('Aujourd’hui, le CIDR a remplacé les classes : on raisonne en préfixe /n.', 'اليوم حلّ CIDR محل الفئات: نعمل بالبادئة ‎/n.'),
  },
];

/* ===================== Module 8.5 : Sécurité ===================== */
export const SEC_LESSONS: Lesson[] = [
  {
    id: 'fundamentals',
    title: t('Fondamentaux de la sécurité réseau', 'أساسيات أمن الشبكات'),
    body: t(
      'La sécurité des réseaux vise à protéger les données, les équipements et les services contre les accès non autorisés, les altérations et les interruptions. Elle repose sur la prévention, la détection et la réaction. Aucune mesure isolée n’est suffisante : on combine plusieurs couches de protection (défense en profondeur).',
      'يهدف أمن الشبكات إلى حماية البيانات والأجهزة والخدمات من الوصول غير المصرح به والتعديل والتعطيل. ويقوم على الوقاية والكشف والاستجابة. ولا يكفي إجراء واحد بمفرده، لذلك تُجمع عدة طبقات حماية (الدفاع المتعمق).'
    ),
    points: tt(
      ['Actifs à protéger : données, équipements, services, utilisateurs', 'Menace : événement pouvant nuire ; vulnérabilité : faiblesse exploitable ; risque : probabilité × impact', 'Principe du moindre privilège : seulement les droits nécessaires', 'Défense en profondeur : plusieurs barrières complémentaires', 'Le maillon humain est souvent le plus faible'],
      ['الأصول المراد حمايتها: البيانات والأجهزة والخدمات والمستخدمون', 'التهديد: حدث قد يسبب ضرراً؛ الثغرة: ضعف يمكن استغلاله؛ الخطر: الاحتمال × الأثر', 'مبدأ أقل امتياز: منح الصلاحيات الضرورية فقط', 'الدفاع المتعمق: حواجز متعددة متكاملة', 'العنصر البشري غالباً أضعف حلقة']
    ),
  },
  {
    id: 'confidentiality',
    title: t('Confidentialité', 'السرية'),
    body: t(
      'La confidentialité garantit que seules les personnes autorisées accèdent à l’information. Elle est assurée par le chiffrement, le contrôle d’accès et l’authentification. Sa perte correspond à une fuite de données.',
      'تضمن السرية أن المعلومة لا يطّلع عليها إلا المخوّلون. وتتحقق بالتشفير والتحكم في الوصول والمصادقة. وفقدانها يعني تسرّب البيانات.'
    ),
    points: tt(
      ['Chiffrer les données en transit (HTTPS, VPN) et au repos (disque)', 'Contrôler les accès par droits et profils', 'Classifier les informations selon leur sensibilité', 'Menace typique : écoute (sniffing), vol de mots de passe'],
      ['تشفير البيانات أثناء النقل (HTTPS، VPN) وعند التخزين (القرص)', 'التحكم في الوصول بالصلاحيات والملفات الشخصية', 'تصنيف المعلومات حسب حساسيتها', 'تهديد نموذجي: التنصت (Sniffing) وسرقة كلمات المرور']
    ),
    example: t('Un dossier RH accessible uniquement au service RH et chiffré sur le serveur.', 'مجلد الموارد البشرية متاح لمصلحة الموارد البشرية فقط ومشفّر على الخادم.'),
  },
  {
    id: 'integrity',
    title: t('Intégrité', 'السلامة'),
    body: t(
      'L’intégrité garantit que les données ne sont pas modifiées de façon non autorisée, ni accidentellement ni volontairement. On la contrôle avec les fonctions de hachage, les signatures numériques et les sommes de contrôle. Toute modification doit pouvoir être détectée.',
      'تضمن السلامة عدم تعديل البيانات بشكل غير مصرح به، سواء عن طريق الخطأ أو عمداً. ويُتحقق منها بدوال التجزئة والتوقيعات الرقمية ومجاميع التحقق. ويجب أن يكون أي تعديل قابلاً للكشف.'
    ),
    points: tt(
      ['Hachage (SHA-256) : empreinte qui change si un seul bit change', 'Signature numérique : intégrité + authenticité de l’émetteur', 'Contrôle des versions et journalisation des modifications', 'Sauvegardes pour restaurer un état sain'],
      ['التجزئة (SHA-256): بصمة تتغير إذا تغيّر بت واحد', 'التوقيع الرقمي: سلامة + أصالة المرسل', 'ضبط الإصدارات وتسجيل التعديلات', 'النسخ الاحتياطية لاستعادة حالة سليمة']
    ),
    example: t('Comparer l’empreinte SHA-256 d’un logiciel téléchargé avec celle publiée par l’éditeur.', 'مقارنة بصمة SHA-256 لبرنامج تم تنزيله مع البصمة التي ينشرها الناشر.'),
  },
  {
    id: 'availability',
    title: t('Disponibilité et triade CIA', 'التوفر وثالوث CIA'),
    body: t(
      'La disponibilité garantit que les systèmes et données sont accessibles quand on en a besoin. Avec la confidentialité et l’intégrité, elle forme la triade CIA (Confidentiality, Integrity, Availability), socle de la sécurité de l’information. Une attaque par déni de service vise la disponibilité.',
      'يضمن التوفر إتاحة الأنظمة والبيانات عند الحاجة إليها. وهو مع السرية والسلامة يشكّل ثالوث CIA (السرية، السلامة، التوفر)، أساس أمن المعلومات. وتستهدف هجمات الحرمان من الخدمة التوفر.'
    ),
    points: tt(
      ['Redondance : doubles alimentations, liens et serveurs de secours', 'Sauvegardes régulières et plan de reprise d’activité', 'Onduleur (UPS) contre les coupures électriques', 'Supervision pour détecter rapidement les pannes'],
      ['التكرار: مصادر طاقة وروابط وخوادم احتياطية', 'نسخ احتياطية منتظمة وخطة استئناف النشاط', 'مزود طاقة غير منقطع (UPS) ضد انقطاع الكهرباء', 'المراقبة لاكتشاف الأعطال بسرعة']
    ),
    example: t('Un site de e-commerce hébergé sur deux serveurs : si l’un tombe, l’autre assure le service.', 'متجر إلكتروني على خادمين: إذا تعطل أحدهما يواصل الآخر تقديم الخدمة.'),
    tip: t('Moyen mnémotechnique : C = secret, I = non modifié, A = accessible.', 'للحفظ: C = سري، I = غير معدَّل، A = متاح.'),
  },
  {
    id: 'firewall',
    title: t('Le pare-feu (firewall)', 'جدار الحماية (Firewall)'),
    body: t(
      'Un pare-feu filtre le trafic entre deux zones selon des règles (adresses IP, ports, protocoles). Il peut être matériel ou logiciel. Il applique en général le principe « tout ce qui n’est pas explicitement autorisé est interdit ».',
      'يرشّح جدار الحماية الحركة بين منطقتين وفق قواعد (عناوين IP، المنافذ، البروتوكولات). وقد يكون عتادياً أو برمجياً. ويطبّق عادة مبدأ «كل ما لم يُسمح به صراحةً فهو ممنوع».'
    ),
    points: tt(
      ['Filtrage sans état (paquet par paquet) ou avec état (suivi des connexions)', 'Règles évaluées dans l’ordre, la première qui correspond s’applique', 'Politique par défaut : refuser (deny all) puis autoriser le nécessaire', 'DMZ : zone isolée pour les serveurs exposés (web, messagerie)', 'Ne protège pas contre un utilisateur trompé ou un fichier malveillant autorisé'],
      ['ترشيح بدون حالة (حزمة حزمة) أو مع حالة (تتبّع الاتصالات)', 'تُقيَّم القواعد بالترتيب وتُطبَّق أول قاعدة مطابقة', 'السياسة الافتراضية: الرفض (deny all) ثم السماح بالضروري', 'المنطقة المنزوعة السلاح DMZ: منطقة معزولة للخوادم المكشوفة (ويب، بريد)', 'لا يحمي من مستخدم تم خداعه أو من ملف خبيث مسموح به']
    ),
    example: t('Règle : autoriser TCP 443 du LAN vers Internet ; bloquer tout le reste en entrée.', 'قاعدة: السماح بـ TCP 443 من الشبكة المحلية نحو الإنترنت وحظر كل ما عدا ذلك في الدخول.'),
  },
  {
    id: 'antivirus',
    title: t('L’antivirus', 'برنامج مكافحة الفيروسات'),
    body: t(
      'Un antivirus détecte, bloque et supprime les logiciels malveillants. Il combine la détection par signatures (base de motifs connus), l’analyse heuristique et comportementale. Il doit être constamment mis à jour pour reconnaître les nouvelles menaces.',
      'يكتشف برنامج مكافحة الفيروسات البرمجيات الخبيثة ويحظرها ويزيلها. يجمع بين الكشف بالتواقيع (قاعدة أنماط معروفة) والتحليل الاستدلالي والسلوكي. ويجب تحديثه باستمرار ليتعرف على التهديدات الجديدة.'
    ),
    points: tt(
      ['Protection en temps réel et analyses planifiées', 'Mises à jour automatiques des signatures', 'Quarantaine des fichiers suspects', 'Complète les mises à jour système, ne les remplace pas', 'Un seul antivirus actif par poste pour éviter les conflits'],
      ['حماية آنية وفحوص مجدولة', 'تحديث تلقائي للتواقيع', 'عزل الملفات المشبوهة (الحجر)', 'يكمل تحديثات النظام ولا يغني عنها', 'برنامج واحد فعّال لكل جهاز لتجنب التعارض']
    ),
  },
  {
    id: 'vpn',
    title: t('Le VPN', 'الشبكة الخاصة الافتراضية VPN'),
    body: t(
      'Un VPN (Virtual Private Network) crée un tunnel chiffré à travers un réseau public comme Internet. Il protège la confidentialité des échanges et permet d’accéder au réseau de l’entreprise à distance comme si l’on y était connecté. Il existe des VPN site à site et des VPN d’accès distant.',
      'تنشئ الشبكة الخاصة الافتراضية VPN نفقاً مشفراً عبر شبكة عامة كالإنترنت. تحمي سرية التبادلات وتتيح الوصول إلى شبكة المؤسسة عن بعد وكأن المستخدم متصل بها. ومنها VPN بين المواقع (Site-to-Site) وVPN للوصول عن بعد.'
    ),
    points: tt(
      ['Tunnel chiffré et authentifié entre deux points', 'Protocoles courants : IPsec, OpenVPN, WireGuard, SSL/TLS', 'Site à site : relie deux réseaux d’entreprise', 'Accès distant : un télétravailleur vers le siège', 'Utile sur Wi-Fi public ; ne rend pas anonyme à lui seul'],
      ['نفق مشفّر وموثَّق بين نقطتين', 'بروتوكولات شائعة: IPsec وOpenVPN وWireGuard وSSL/TLS', 'بين المواقع: يربط شبكتين لمؤسسة', 'الوصول عن بعد: موظف عن بعد نحو المقر', 'مفيد في شبكات Wi-Fi العامة؛ ولا يجعلك مجهولاً بمفرده']
    ),
    example: t('Un employé en télétravail se connecte en VPN pour atteindre le serveur de fichiers interne.', 'موظف يعمل عن بعد يتصل عبر VPN للوصول إلى خادم الملفات الداخلي.'),
  },
  {
    id: 'encryption',
    title: t('Chiffrement et hachage', 'التشفير والتجزئة'),
    body: t(
      'Le chiffrement rend les données illisibles sans clé. Le chiffrement symétrique utilise la même clé pour chiffrer et déchiffrer (rapide, ex. AES) ; l’asymétrique utilise une paire de clés publique/privée (ex. RSA). Le hachage produit une empreinte à sens unique pour vérifier l’intégrité : il n’est pas réversible.',
      'يجعل التشفير البيانات غير مقروءة دون مفتاح. يستخدم التشفير المتماثل نفس المفتاح للتشفير وفك التشفير (سريع، مثل AES)، ويستخدم التشفير غير المتماثل زوج مفاتيح عام/خاص (مثل RSA). أما التجزئة فتنتج بصمة أحادية الاتجاه للتحقق من السلامة ولا يمكن عكسها.'
    ),
    points: tt(
      ['Symétrique : une clé secrète partagée, rapide (AES)', 'Asymétrique : clé publique pour chiffrer, clé privée pour déchiffrer (RSA)', 'TLS combine les deux : asymétrique pour échanger la clé, symétrique pour les données', 'Hachage : SHA-256, empreinte de taille fixe, irréversible', 'Les mots de passe se stockent hachés (avec sel), jamais en clair'],
      ['متماثل: مفتاح سري مشترك وسرعة عالية (AES)', 'غير متماثل: المفتاح العام للتشفير والخاص لفك التشفير (RSA)', 'يجمع TLS بين الاثنين: غير المتماثل لتبادل المفتاح والمتماثل للبيانات', 'التجزئة: SHA-256 بصمة بحجم ثابت غير قابلة للعكس', 'تُخزَّن كلمات المرور مجزأة (مع ملح) وليس بنص واضح']
    ),
    example: t('Pour envoyer un message à Sara : on le chiffre avec sa clé publique ; seule sa clé privée peut le déchiffrer.', 'لإرسال رسالة إلى سارة: تُشفَّر بمفتاحها العام ولا يفكّها إلا مفتاحها الخاص.'),
  },
  {
    id: 'authentication',
    title: t('Authentification et MFA', 'المصادقة والمصادقة متعددة العوامل'),
    body: t(
      'L’authentification vérifie l’identité d’un utilisateur avant d’accorder l’accès. Elle repose sur trois types de facteurs : ce que l’on sait (mot de passe), ce que l’on possède (téléphone, carte) et ce que l’on est (empreinte digitale). L’authentification multifacteur (MFA) combine au moins deux facteurs de types différents.',
      'تتحقق المصادقة من هوية المستخدم قبل منحه الوصول. وتعتمد على ثلاثة أنواع من العوامل: ما يعرفه (كلمة مرور)، وما يملكه (هاتف، بطاقة)، وما هو عليه (بصمة الإصبع). وتجمع المصادقة متعددة العوامل (MFA) عاملين مختلفين على الأقل.'
    ),
    points: tt(
      ['Facteur de connaissance, de possession, d’inhérence', 'MFA : mot de passe + code à usage unique ou application d’authentification', 'Authentification ≠ autorisation (identité ≠ droits accordés)', 'Active la MFA en priorité sur messagerie, banque et comptes administrateurs'],
      ['عامل المعرفة وعامل الحيازة وعامل الخصائص الذاتية', 'MFA: كلمة مرور + رمز لمرة واحدة أو تطبيق مصادقة', 'المصادقة ≠ التفويض (الهوية ≠ الصلاحيات الممنوحة)', 'فعّل MFA أولاً على البريد والبنك وحسابات المسؤولين']
    ),
    example: t('Connexion au compte : mot de passe, puis code à 6 chiffres généré sur le smartphone.', 'الدخول إلى الحساب: كلمة المرور ثم رمز من 6 أرقام يولَّد على الهاتف.'),
  },
  {
    id: 'passwords',
    title: t('Mots de passe robustes', 'كلمات المرور القوية'),
    body: t(
      'Un mot de passe robuste est long, imprévisible et unique à chaque service. La longueur compte plus que la complexité apparente. Un gestionnaire de mots de passe permet d’en utiliser de différents sans les mémoriser tous.',
      'كلمة المرور القوية طويلة وغير متوقعة وفريدة لكل خدمة. فالطول أهم من التعقيد الظاهري. ويتيح مدير كلمات المرور استخدام كلمات مختلفة دون حفظها كلها.'
    ),
    points: tt(
      ['Au moins 12 à 14 caractères ; une phrase de passe est idéale', 'Un mot de passe différent par compte', 'Éviter dates de naissance, prénoms, « 123456 », « azerty »', 'Utiliser un gestionnaire de mots de passe et la MFA', 'Ne jamais partager ni noter son mot de passe en clair'],
      ['12 إلى 14 حرفاً على الأقل؛ وعبارة المرور مثالية', 'كلمة مرور مختلفة لكل حساب', 'تجنّب تواريخ الميلاد والأسماء و«123456» و«azerty»', 'استخدم مدير كلمات مرور والمصادقة متعددة العوامل', 'لا تشارك كلمة مرورك ولا تدوّنها بوضوح']
    ),
    example: t('« Le-chat-mange-3-oranges-bleues ! » est plus solide et mémorisable que « P@ssw0rd ».', '«الشمس-تشرق-من-الشرق-7-مرات!» أقوى وأسهل حفظاً من «P@ssw0rd».'),
  },
  {
    id: 'wifi',
    title: t('Sécuriser le Wi-Fi', 'تأمين شبكة Wi-Fi'),
    body: t(
      'Un réseau Wi-Fi mal protégé expose tout le réseau local. Il faut utiliser le chiffrement WPA3, ou à défaut WPA2-AES (WPA2-PSK avec AES/CCMP), avec une phrase de passe longue. Les anciens protocoles WEP et WPA(TKIP) sont obsolètes et cassables.',
      'تعرّض شبكة Wi-Fi غير المحمية الشبكة المحلية كلها للخطر. يجب استخدام تشفير WPA3 أو عند تعذره WPA2-AES (‏WPA2-PSK مع AES/CCMP) مع عبارة مرور طويلة. أما WEP وWPA(TKIP) فقديمان وقابلان للكسر.'
    ),
    points: tt(
      ['Choisir WPA3 (ou WPA2-AES) ; proscrire WEP et réseau ouvert', 'Désactiver le WPS (code PIN faible)', 'Changer le mot de passe administrateur du routeur et le SSID par défaut', 'Mettre à jour le micrologiciel (firmware) du routeur', 'Réseau invité séparé pour les visiteurs'],
      ['اختر WPA3 (أو WPA2-AES) وتجنب WEP والشبكة المفتوحة', 'عطّل WPS (رمز PIN ضعيف)', 'غيّر كلمة مرور إدارة الموجّه واسم الشبكة SSID الافتراضي', 'حدّث البرنامج الثابت (Firmware) للموجّه', 'شبكة ضيوف منفصلة للزوار']
    ),
    tip: t('Masquer le SSID n’est pas une vraie protection ; le chiffrement et la phrase de passe le sont.', 'إخفاء SSID ليس حماية حقيقية؛ الحماية في التشفير وعبارة المرور.'),
  },
  {
    id: 'malware',
    title: t('Les logiciels malveillants (malwares)', 'البرمجيات الخبيثة (Malware)'),
    body: t(
      'Un malware est un logiciel conçu pour nuire : voler, détruire, espionner ou bloquer. Il se propage par pièces jointes, sites compromis, supports USB ou logiciels piratés. Connaître ses types aide à reconnaître les symptômes et à s’en protéger.',
      'البرمجية الخبيثة برنامج صُمّم للإضرار: السرقة أو التدمير أو التجسس أو التعطيل. تنتشر عبر المرفقات والمواقع المخترقة ووسائط USB والبرامج المقرصنة. ومعرفة أنواعها تساعد على ملاحظة الأعراض والوقاية.'
    ),
    points: tt(
      ['Virus : s’attache à un fichier et se propage à l’exécution', 'Ver (worm) : se propage seul par le réseau', 'Cheval de Troie : se déguise en programme légitime', 'Ransomware : chiffre les fichiers et réclame une rançon', 'Spyware : espionne l’activité de l’utilisateur'],
      ['الفيروس: يلتصق بملف وينتشر عند التشغيل', 'الدودة (Worm): تنتشر ذاتياً عبر الشبكة', 'حصان طروادة: يتنكر في هيئة برنامج شرعي', 'برمجية الفدية (Ransomware): تشفّر الملفات وتطلب فدية', 'برمجية التجسس (Spyware): تراقب نشاط المستخدم']
    ),
    tip: t('Défense : mises à jour, antivirus, sauvegardes hors ligne, ne jamais exécuter de pièce jointe douteuse.', 'الوقاية: التحديثات ومكافح الفيروسات ونسخ احتياطية غير متصلة وعدم تشغيل أي مرفق مشبوه.'),
  },
  {
    id: 'phishing',
    title: t('L’hameçonnage (phishing)', 'التصيّد الاحتيالي (Phishing)'),
    body: t(
      'Le phishing consiste à tromper l’utilisateur par un faux message (courriel, SMS, site) imitant un organisme de confiance afin de lui faire divulguer des identifiants ou cliquer sur un lien piégé. Il exploite la confiance et l’urgence, pas une faille technique.',
      'التصيّد هو خداع المستخدم برسالة مزيفة (بريد، SMS، موقع) تنتحل جهة موثوقة لدفعه إلى كشف بيانات دخوله أو النقر على رابط مفخخ. يستغل الثقة والاستعجال لا ثغرة تقنية.'
    ),
    points: tt(
      ['Signes : urgence, menace, fautes, expéditeur inhabituel, lien douteux', 'Survoler le lien avant de cliquer : vérifier le vrai domaine', 'Ne jamais saisir ses identifiants après un lien reçu : passer par le site officiel', 'Activer la MFA : un mot de passe volé ne suffit plus', 'Signaler le message au service informatique'],
      ['علاماته: استعجال وتهديد وأخطاء لغوية ومرسل غير معتاد ورابط مريب', 'مرّر المؤشر على الرابط قبل النقر للتحقق من النطاق الحقيقي', 'لا تُدخل بياناتك بعد رابط وصلك: ادخل عبر الموقع الرسمي', 'فعّل MFA: كلمة مرور مسروقة لا تكفي', 'أبلغ مصلحة المعلوماتية عن الرسالة']
    ),
    example: t('Faux courriel « Votre compte sera suspendu sous 24 h » avec un lien vers un faux site de banque.', 'بريد مزيف «سيتم تعليق حسابك خلال 24 ساعة» برابط إلى موقع بنك مزيف.'),
  },
  {
    id: 'threats',
    title: t('Principales menaces réseau', 'أبرز تهديدات الشبكة'),
    body: t(
      'Les menaces réseau visent la confidentialité, l’intégrité ou la disponibilité. Les connaître permet de choisir les bonnes contre-mesures. Ce cours les présente sous l’angle de la défense uniquement.',
      'تستهدف تهديدات الشبكة السرية أو السلامة أو التوفر. ومعرفتها تساعد على اختيار الإجراءات المضادة المناسبة. يعرضها هذا الدرس من زاوية الدفاع فقط.'
    ),
    points: tt(
      ['Déni de service (DoS/DDoS) : saturer un service pour le rendre indisponible. Parade : filtrage, limitation de débit, redondance', 'Homme du milieu (MITM) : interception des échanges. Parade : HTTPS/TLS, VPN, certificats vérifiés', 'Écoute (sniffing) : lecture du trafic non chiffré. Parade : chiffrement, switchs plutôt que hubs', 'Usurpation ARP : fausses correspondances IP-MAC. Parade : Dynamic ARP Inspection, tables ARP statiques pour les équipements critiques', 'Force brute : essais massifs de mots de passe. Parade : verrouillage de compte, mots de passe longs, MFA', 'Ingénierie sociale : manipulation de personnes. Parade : sensibilisation, procédures de vérification'],
      ['الحرمان من الخدمة (DoS/DDoS): إغراق خدمة لتعطيلها. الدفاع: الترشيح وتحديد معدل الحركة والتكرار', 'الرجل في المنتصف (MITM): اعتراض التبادلات. الدفاع: HTTPS/TLS وVPN والتحقق من الشهادات', 'التنصت (Sniffing): قراءة الحركة غير المشفرة. الدفاع: التشفير واستعمال المبدّلات بدل الموزّعات', 'انتحال ARP: مطابقات IP-MAC مزيفة. الدفاع: Dynamic ARP Inspection وجداول ARP ثابتة للأجهزة الحساسة', 'القوة الغاشمة: محاولات كثيفة لتخمين كلمات المرور. الدفاع: قفل الحساب وكلمات مرور طويلة وMFA', 'الهندسة الاجتماعية: التلاعب بالأشخاص. الدفاع: التوعية وإجراءات التحقق']
    ),
    tip: t('Chaque menace a une parade : retenir le couple menace/contre-mesure.', 'لكل تهديد إجراء مضاد: احفظ الثنائية تهديد/إجراء مضاد.'),
  },
  {
    id: 'best-practices',
    title: t('Bonnes pratiques de sécurité', 'أفضل ممارسات الأمن'),
    body: t(
      'La sécurité est un processus continu qui associe technique, organisation et comportement. Quelques règles simples réduisent fortement les risques. L’essentiel : mettre à jour, sauvegarder, limiter les droits et former les utilisateurs.',
      'الأمن عملية مستمرة تجمع الجانب التقني والتنظيمي والسلوكي. وتقلل بضع قواعد بسيطة المخاطر بشكل كبير. الأساس: التحديث والنسخ الاحتياطي وتقييد الصلاحيات وتدريب المستخدمين.'
    ),
    points: tt(
      ['Appliquer rapidement les mises à jour système et applicatives', 'Sauvegarder selon la règle 3-2-1 (3 copies, 2 supports, 1 hors site)', 'Moindre privilège et comptes nominatifs ; supprimer les comptes inutiles', 'Segmenter le réseau (VLAN, DMZ) et activer le pare-feu', 'MFA, mots de passe robustes, sensibilisation au phishing', 'Journaliser et surveiller les événements de sécurité'],
      ['تطبيق تحديثات النظام والتطبيقات بسرعة', 'النسخ الاحتياطي وفق قاعدة 3-2-1 (3 نسخ، وسيطان، نسخة خارج الموقع)', 'أقل امتياز وحسابات شخصية وحذف الحسابات غير اللازمة', 'تجزئة الشبكة (VLAN، DMZ) وتفعيل جدار الحماية', 'المصادقة متعددة العوامل وكلمات مرور قوية والتوعية بالتصيّد', 'تسجيل أحداث الأمن ومراقبتها']
    ),
    example: t('Petite entreprise : mises à jour automatiques, sauvegarde nocturne, Wi-Fi WPA3, MFA sur la messagerie.', 'مؤسسة صغيرة: تحديثات تلقائية ونسخ احتياطي ليلي وWi-Fi بـ WPA3 وMFA على البريد.'),
  },
];
