import type { L, LL } from '../lib/i18n';

export interface Protocol {
  id: string;
  name: string;
  fullName: L;
  port: L;
  definition: L;
  purpose: L;
  how: LL;
  example: L;
  osi: number[];
  tcpip: L;
  diagram: { actors: [L, L]; messages: { dir: 'lr' | 'rl'; label: L }[] };
  fields?: { name: string; size: string; desc: L }[];
  icon: string;
}

const t = (fr: string, ar: string): L => ({ fr, ar });

export const PROTOCOLS: Protocol[] = [
  {
    id: 'http',
    name: 'HTTP',
    fullName: t('HyperText Transfer Protocol', 'بروتوكول نقل النص التشعبي'),
    port: t('TCP 80', 'TCP 80'),
    definition: t(
      'Protocole applicatif de type requête/réponse qui permet à un navigateur (client) de récupérer des ressources web (pages HTML, images, fichiers) auprès d’un serveur.',
      'بروتوكول تطبيقي يعتمد نمط الطلب/الاستجابة، يتيح للمتصفح (العميل) جلب موارد الويب (صفحات HTML، صور، ملفات) من الخادم.'
    ),
    purpose: t(
      'Échanger des documents et des données sur le Web. HTTP est sans état : chaque requête est indépendante, et les cookies servent à conserver une session. Les données circulent en clair.',
      'تبادل المستندات والبيانات على الويب. HTTP بروتوكول عديم الحالة: كل طلب مستقل، وتُستخدم ملفات تعريف الارتباط (Cookies) للحفاظ على الجلسة. البيانات تُنقل بدون تشفير.'
    ),
    how: {
      fr: [
        'Le navigateur résout le nom de domaine en adresse IP (DNS).',
        'Il établit une connexion TCP avec le serveur sur le port 80.',
        'Il envoie une requête HTTP (méthode GET/POST, URL, en-têtes).',
        'Le serveur traite la requête et renvoie une réponse avec un code d’état (200, 404, 500…) et le contenu.',
        'Le navigateur affiche la ressource ; la connexion est fermée ou réutilisée (keep-alive).',
      ],
      ar: [
        'يحوّل المتصفح اسم النطاق إلى عنوان IP عبر DNS.',
        'ينشئ اتصال TCP مع الخادم على المنفذ 80.',
        'يرسل طلب HTTP (الطريقة GET/POST، الرابط URL، الترويسات).',
        'يعالج الخادم الطلب ويعيد استجابة تتضمن رمز الحالة (200، 404، 500…) والمحتوى.',
        'يعرض المتصفح المورد؛ ثم يُغلق الاتصال أو يُعاد استخدامه (keep-alive).',
      ],
    },
    example: t(
      'Saisir http://exemple.dz/index.html : le navigateur envoie « GET /index.html HTTP/1.1 » et reçoit « 200 OK » avec la page.',
      'عند إدخال http://exemple.dz/index.html يرسل المتصفح «GET /index.html HTTP/1.1» ويتلقى «200 OK» مع الصفحة.'
    ),
    osi: [7],
    tcpip: t('Couche Application', 'طبقة التطبيقات'),
    diagram: {
      actors: [t('Navigateur (client)', 'المتصفح (العميل)'), t('Serveur web', 'خادم الويب')],
      messages: [
        { dir: 'lr', label: t('Connexion TCP (port 80)', 'اتصال TCP (المنفذ 80)') },
        { dir: 'lr', label: t('GET /index.html HTTP/1.1', 'GET /index.html HTTP/1.1') },
        { dir: 'rl', label: t('200 OK + page HTML', '200 OK + صفحة HTML') },
        { dir: 'lr', label: t('GET /logo.png', 'GET /logo.png') },
        { dir: 'rl', label: t('200 OK + image', '200 OK + صورة') },
      ],
    },
    icon: 'Globe',
  },
  {
    id: 'https',
    name: 'HTTPS',
    fullName: t('HyperText Transfer Protocol Secure', 'بروتوكول نقل النص التشعبي الآمن'),
    port: t('TCP 443', 'TCP 443'),
    definition: t(
      'HTTP transporté dans un tunnel chiffré TLS (Transport Layer Security) : même échanges que HTTP, mais protégés.',
      'هو HTTP منقول داخل نفق مشفّر بواسطة TLS (Transport Layer Security): نفس تبادلات HTTP لكن محمية.'
    ),
    purpose: t(
      'Garantir la confidentialité (chiffrement), l’intégrité (données non modifiées) et l’authentification du serveur (certificat numérique) lors des échanges web.',
      'ضمان السرية (التشفير) والسلامة (عدم تعديل البيانات) والتحقق من هوية الخادم (الشهادة الرقمية) أثناء تبادلات الويب.'
    ),
    how: {
      fr: [
        'Le client ouvre une connexion TCP vers le port 443.',
        'Poignée de main TLS : le client propose ses algorithmes (ClientHello), le serveur choisit et envoie son certificat.',
        'Le client vérifie le certificat (autorité de certification, date, nom de domaine).',
        'Client et serveur établissent une clé de session symétrique partagée.',
        'Les requêtes et réponses HTTP sont ensuite chiffrées avec cette clé.',
      ],
      ar: [
        'يفتح العميل اتصال TCP نحو المنفذ 443.',
        'مصافحة TLS: يقترح العميل خوارزمياته (ClientHello) ويختار الخادم ويرسل شهادته.',
        'يتحقق العميل من الشهادة (سلطة الشهادات، التاريخ، اسم النطاق).',
        'يتفق الطرفان على مفتاح جلسة متماثل مشترك.',
        'تُشفَّر بعد ذلك طلبات HTTP واستجاباته بهذا المفتاح.',
      ],
    },
    example: t(
      'Un site bancaire en https:// affiche un cadenas : un attaquant sur le Wi-Fi public ne peut pas lire les identifiants échangés.',
      'موقع بنكي يبدأ بـ https:// يعرض قفلاً: لا يستطيع مهاجم على شبكة Wi-Fi عامة قراءة بيانات الدخول المتبادلة.'
    ),
    osi: [7],
    tcpip: t('Couche Application (TLS entre Application et Transport)', 'طبقة التطبيقات (يعمل TLS بين التطبيقات والنقل)'),
    diagram: {
      actors: [t('Navigateur', 'المتصفح'), t('Serveur HTTPS', 'خادم HTTPS')],
      messages: [
        { dir: 'lr', label: t('Connexion TCP (port 443)', 'اتصال TCP (المنفذ 443)') },
        { dir: 'lr', label: t('ClientHello (algorithmes)', 'ClientHello (الخوارزميات)') },
        { dir: 'rl', label: t('ServerHello + certificat', 'ServerHello + الشهادة') },
        { dir: 'lr', label: t('Échange de clé de session', 'تبادل مفتاح الجلسة') },
        { dir: 'rl', label: t('Finished : canal chiffré prêt', 'Finished: القناة المشفرة جاهزة') },
        { dir: 'lr', label: t('Requête HTTP chiffrée', 'طلب HTTP مشفّر') },
        { dir: 'rl', label: t('Réponse HTTP chiffrée', 'استجابة HTTP مشفّرة') },
      ],
    },
    icon: 'Lock',
  },
  {
    id: 'dns',
    name: 'DNS',
    fullName: t('Domain Name System', 'نظام أسماء النطاقات'),
    port: t('UDP/TCP 53', 'UDP/TCP 53'),
    definition: t(
      'Annuaire distribué et hiérarchique qui traduit les noms de domaine (www.exemple.dz) en adresses IP, et inversement.',
      'دليل موزّع وهرمي يترجم أسماء النطاقات (www.exemple.dz) إلى عناوين IP والعكس.'
    ),
    purpose: t(
      'Permettre d’utiliser des noms faciles à retenir plutôt que des adresses IP. Les requêtes utilisent UDP 53 ; TCP 53 sert aux réponses volumineuses et aux transferts de zone.',
      'إتاحة استخدام أسماء سهلة التذكر بدل عناوين IP. تستخدم الاستعلامات UDP 53، ويُستخدم TCP 53 للاستجابات الكبيرة ونقل المناطق.'
    ),
    how: {
      fr: [
        'L’application demande la résolution d’un nom ; le système consulte d’abord son cache local.',
        'Sinon, il envoie une requête au serveur DNS configuré (résolveur).',
        'Le résolveur interroge si besoin les serveurs racine, puis le serveur du TLD (.dz), puis le serveur faisant autorité.',
        'Le serveur faisant autorité renvoie l’enregistrement (A pour IPv4, AAAA pour IPv6, MX, CNAME…).',
        'Le résolveur met la réponse en cache (selon le TTL) et la transmet au client.',
      ],
      ar: [
        'يطلب التطبيق تحليل اسم؛ يفحص النظام أولاً ذاكرة التخزين المؤقت المحلية.',
        'وإلا يرسل استعلاماً إلى خادم DNS المُهيّأ (المحلِّل).',
        'يستعلم المحلِّل عند الحاجة خوادم الجذر، ثم خادم النطاق الأعلى (.dz)، ثم الخادم صاحب الصلاحية.',
        'يعيد الخادم صاحب الصلاحية السجل (A لـ IPv4، AAAA لـ IPv6، MX، CNAME…).',
        'يخزّن المحلِّل الاستجابة مؤقتاً (حسب TTL) ويمررها إلى العميل.',
      ],
    },
    example: t(
      'nslookup www.exemple.dz renvoie l’enregistrement A 93.184.216.34 (adresse fictive d’illustration).',
      'الأمر nslookup www.exemple.dz يعيد سجل A بالعنوان 93.184.216.34 (عنوان توضيحي).'
    ),
    osi: [7],
    tcpip: t('Couche Application', 'طبقة التطبيقات'),
    diagram: {
      actors: [t('Client', 'العميل'), t('Serveur DNS', 'خادم DNS')],
      messages: [
        { dir: 'lr', label: t('Requête : A www.exemple.dz ?', 'استعلام: A www.exemple.dz ؟') },
        { dir: 'rl', label: t('Réponse : 93.184.216.34 (TTL 300 s)', 'استجابة: 93.184.216.34 (TTL 300 ث)') },
        { dir: 'lr', label: t('Requête : AAAA www.exemple.dz ?', 'استعلام: AAAA www.exemple.dz ؟') },
        { dir: 'rl', label: t('Réponse : adresse IPv6 ou NOERROR vide', 'استجابة: عنوان IPv6 أو NOERROR فارغ') },
      ],
    },
    icon: 'Search',
  },
  {
    id: 'dhcp',
    name: 'DHCP',
    fullName: t('Dynamic Host Configuration Protocol', 'بروتوكول التهيئة الديناميكية للمضيف'),
    port: t('UDP 67 (serveur) / UDP 68 (client)', 'UDP 67 (الخادم) / UDP 68 (العميل)'),
    definition: t(
      'Protocole qui attribue automatiquement aux machines leur configuration IP : adresse, masque, passerelle et serveurs DNS.',
      'بروتوكول يمنح الأجهزة تلقائياً إعداداتها: عنوان IP، القناع، البوابة وخوادم DNS.'
    ),
    purpose: t(
      'Éviter la configuration manuelle et les conflits d’adresses. L’adresse est prêtée pour une durée limitée (bail, ou lease) puis renouvelée.',
      'تجنّب التهيئة اليدوية وتعارض العناوين. يُمنح العنوان لفترة محدودة (الإيجار Lease) ثم يُجدَّد.'
    ),
    how: {
      fr: [
        'DISCOVER : le client, sans adresse, diffuse (broadcast) une demande pour trouver un serveur DHCP.',
        'OFFER : le serveur propose une adresse IP avec ses paramètres.',
        'REQUEST : le client demande officiellement l’adresse proposée.',
        'ACK : le serveur confirme et fixe la durée du bail.',
        'À la moitié du bail, le client tente de le renouveler.',
      ],
      ar: [
        'DISCOVER: يبث العميل (Broadcast) طلباً للبحث عن خادم DHCP لأنه لا يملك عنواناً بعد.',
        'OFFER: يقترح الخادم عنوان IP مع بقية الإعدادات.',
        'REQUEST: يطلب العميل رسمياً العنوان المقترح.',
        'ACK: يؤكد الخادم ويحدد مدة الإيجار.',
        'عند منتصف مدة الإيجار يحاول العميل تجديده.',
      ],
    },
    example: t(
      'Une box Wi-Fi (serveur DHCP) donne 192.168.1.25/24, passerelle 192.168.1.1 et DNS 192.168.1.1 à un smartphone qui se connecte.',
      'يمنح جهاز الإنترنت المنزلي (خادم DHCP) الهاتف الذي يتصل العنوان 192.168.1.25/24 والبوابة 192.168.1.1 وخادم DNS 192.168.1.1.'
    ),
    osi: [7],
    tcpip: t('Couche Application', 'طبقة التطبيقات'),
    diagram: {
      actors: [t('Client', 'العميل'), t('Serveur DHCP', 'خادم DHCP')],
      messages: [
        { dir: 'lr', label: t('DHCPDISCOVER (broadcast)', 'DHCPDISCOVER (بث)') },
        { dir: 'rl', label: t('DHCPOFFER : 192.168.1.25', 'DHCPOFFER: ‏192.168.1.25') },
        { dir: 'lr', label: t('DHCPREQUEST : j’accepte .25', 'DHCPREQUEST: أقبل العنوان .25') },
        { dir: 'rl', label: t('DHCPACK : bail 24 h', 'DHCPACK: إيجار 24 ساعة') },
      ],
    },
    icon: 'Wifi',
  },
  {
    id: 'tcp',
    name: 'TCP',
    fullName: t('Transmission Control Protocol', 'بروتوكول التحكم في الإرسال'),
    port: t('Multiplexage par ports (ex. HTTP 80, SSH 22)', 'تعدد الإرسال بالمنافذ (مثل HTTP 80، SSH 22)'),
    definition: t(
      'Protocole de transport orienté connexion, fiable : il garantit la livraison, l’ordre et l’absence de doublons des données.',
      'بروتوكول نقل موجّه للاتصال وموثوق: يضمن وصول البيانات بالترتيب وبدون تكرار.'
    ),
    purpose: t(
      'Offrir un transport fiable aux applications (web, courriel, fichiers) grâce à la connexion, aux numéros de séquence, aux accusés de réception, à la retransmission, au contrôle de flux (fenêtre) et au contrôle de congestion.',
      'توفير نقل موثوق للتطبيقات (ويب، بريد، ملفات) عبر الاتصال وأرقام التسلسل وإشعارات الاستلام وإعادة الإرسال والتحكم في التدفق (النافذة) والتحكم في الازدحام.'
    ),
    how: {
      fr: [
        'Ouverture en trois temps (three-way handshake) : SYN, SYN-ACK, ACK.',
        'Les données sont découpées en segments numérotés (numéro de séquence).',
        'Le récepteur envoie des accusés de réception (ACK) ; un segment non acquitté est retransmis.',
        'La fenêtre (window) limite la quantité de données envoyées sans ACK (contrôle de flux).',
        'Fermeture de la connexion par des segments FIN/ACK.',
      ],
      ar: [
        'الفتح على ثلاث مراحل (مصافحة ثلاثية): SYN ثم SYN-ACK ثم ACK.',
        'تُقسَّم البيانات إلى مقاطع مرقّمة (رقم التسلسل).',
        'يرسل المستقبل إشعارات استلام (ACK)؛ ويُعاد إرسال أي مقطع لم يُؤكَّد.',
        'تحدد النافذة (window) كمية البيانات المرسلة دون ACK (التحكم في التدفق).',
        'يُغلق الاتصال بمقاطع FIN/ACK.',
      ],
    },
    example: t(
      'Le téléchargement d’un fichier ou l’envoi d’un courriel : la perte d’un seul segment est détectée et corrigée.',
      'تنزيل ملف أو إرسال بريد إلكتروني: يُكتشف فقدان أي مقطع ويُصحَّح.'
    ),
    osi: [4],
    tcpip: t('Couche Transport', 'طبقة النقل'),
    diagram: {
      actors: [t('Client', 'العميل'), t('Serveur', 'الخادم')],
      messages: [
        { dir: 'lr', label: t('SYN (seq = x)', 'SYN (seq = x)') },
        { dir: 'rl', label: t('SYN-ACK (seq = y, ack = x+1)', 'SYN-ACK (seq = y, ack = x+1)') },
        { dir: 'lr', label: t('ACK (ack = y+1)', 'ACK (ack = y+1)') },
        { dir: 'lr', label: t('Données (segments)', 'بيانات (مقاطع)') },
        { dir: 'rl', label: t('ACK des données', 'ACK للبيانات') },
        { dir: 'lr', label: t('FIN', 'FIN') },
        { dir: 'rl', label: t('FIN-ACK', 'FIN-ACK') },
      ],
    },
    fields: [
      { name: 'Source Port', size: '16 bits', desc: t('Port de l’application émettrice.', 'منفذ التطبيق المرسل.') },
      { name: 'Destination Port', size: '16 bits', desc: t('Port de l’application destinataire.', 'منفذ التطبيق المستقبل.') },
      { name: 'Sequence Number', size: '32 bits', desc: t('Numéro du premier octet du segment (ordre).', 'رقم أول بايت في المقطع (الترتيب).') },
      { name: 'Acknowledgment Number', size: '32 bits', desc: t('Prochain octet attendu par le récepteur.', 'البايت التالي المتوقَّع من المستقبل.') },
      { name: 'Data Offset', size: '4 bits', desc: t('Longueur de l’en-tête en mots de 32 bits.', 'طول الترويسة بوحدات 32 بت.') },
      { name: 'Flags', size: '9 bits', desc: t('SYN, ACK, FIN, RST, PSH, URG…', 'SYN وACK وFIN وRST وPSH وURG…') },
      { name: 'Window Size', size: '16 bits', desc: t('Quantité de données que le récepteur accepte (flux).', 'كمية البيانات التي يقبلها المستقبل (التدفق).') },
      { name: 'Checksum', size: '16 bits', desc: t('Détection d’erreurs sur l’en-tête et les données.', 'كشف الأخطاء في الترويسة والبيانات.') },
    ],
    icon: 'Link',
  },
  {
    id: 'udp',
    name: 'UDP',
    fullName: t('User Datagram Protocol', 'بروتوكول بيانات المستخدم'),
    port: t('Multiplexage par ports (ex. DNS 53, DHCP 67/68)', 'تعدد الإرسال بالمنافذ (مثل DNS 53، DHCP 67/68)'),
    definition: t(
      'Protocole de transport sans connexion et non fiable : il envoie des datagrammes sans établissement, ni accusé de réception, ni retransmission.',
      'بروتوكول نقل بدون اتصال وغير موثوق: يرسل بيانات (Datagrams) دون إنشاء اتصال أو إشعار استلام أو إعادة إرسال.'
    ),
    purpose: t(
      'Privilégier la rapidité et la faible surcharge (en-tête de 8 octets) pour les échanges courts ou temps réel : DNS, DHCP, voix sur IP, vidéo en direct, jeux en ligne.',
      'تفضيل السرعة وقلة الحمل الإضافي (ترويسة 8 بايت) للتبادلات القصيرة أو الآنية: DNS وDHCP والصوت عبر IP والبث المباشر والألعاب.'
    ),
    how: {
      fr: [
        'L’application remet ses données à UDP avec le port de destination.',
        'UDP ajoute un en-tête de 8 octets (ports, longueur, somme de contrôle).',
        'Le datagramme est transmis à IP sans connexion préalable.',
        'Le récepteur vérifie la somme de contrôle et délivre les données au port visé.',
        'Aucune retransmission : si un datagramme est perdu, l’application décide quoi faire.',
      ],
      ar: [
        'يسلّم التطبيق بياناته إلى UDP مع منفذ الوجهة.',
        'يضيف UDP ترويسة من 8 بايت (المنافذ، الطول، مجموع التحقق).',
        'يُمرَّر الـ Datagram إلى IP دون اتصال مسبق.',
        'يتحقق المستقبل من مجموع التحقق ويسلّم البيانات إلى المنفذ المقصود.',
        'لا إعادة إرسال: إذا فُقد Datagram يقرر التطبيق ما يفعله.',
      ],
    },
    example: t(
      'Un appel vidéo : perdre quelques paquets est préférable à un retard dû aux retransmissions.',
      'مكالمة فيديو: فقدان بعض الحزم أفضل من التأخير الناتج عن إعادة الإرسال.'
    ),
    osi: [4],
    tcpip: t('Couche Transport', 'طبقة النقل'),
    diagram: {
      actors: [t('Client', 'العميل'), t('Serveur', 'الخادم')],
      messages: [
        { dir: 'lr', label: t('Datagramme 1 (sans connexion)', 'Datagram 1 (بدون اتصال)') },
        { dir: 'lr', label: t('Datagramme 2', 'Datagram 2') },
        { dir: 'rl', label: t('Réponse applicative (ex. DNS)', 'استجابة تطبيقية (مثل DNS)') },
        { dir: 'lr', label: t('Datagramme 3 (perdu : pas de retransmission)', 'Datagram 3 (مفقود: لا إعادة إرسال)') },
      ],
    },
    fields: [
      { name: 'Source Port', size: '16 bits', desc: t('Port de l’émetteur (optionnel en pratique).', 'منفذ المرسل (اختياري عملياً).') },
      { name: 'Destination Port', size: '16 bits', desc: t('Port du service visé.', 'منفذ الخدمة المقصودة.') },
      { name: 'Length', size: '16 bits', desc: t('Longueur en-tête + données, en octets.', 'طول الترويسة + البيانات بالبايت.') },
      { name: 'Checksum', size: '16 bits', desc: t('Contrôle d’erreurs (facultatif en IPv4).', 'فحص الأخطاء (اختياري في IPv4).') },
      { name: 'Data', size: t('variable', 'متغير').fr, desc: t('Données de l’application.', 'بيانات التطبيق.') },
    ],
    icon: 'Zap',
  },
  {
    id: 'ip',
    name: 'IP',
    fullName: t('Internet Protocol', 'بروتوكول الإنترنت'),
    port: t('Pas de port (couche 3) ; numéro de protocole : TCP 6, UDP 17, ICMP 1', 'لا يوجد منفذ (الطبقة 3)؛ رقم البروتوكول: TCP 6، UDP 17، ICMP 1'),
    definition: t(
      'Protocole de la couche réseau qui adresse les paquets (adresses IP source et destination) et les achemine de routeur en routeur à travers les réseaux.',
      'بروتوكول طبقة الشبكة يعنون الحزم (عنوان IP للمصدر والوجهة) ويوجّهها من موجّه إلى آخر عبر الشبكات.'
    ),
    purpose: t(
      'Assurer l’adressage logique et le routage de bout en bout. IP est non fiable (« au mieux ») : il ne garantit ni livraison ni ordre ; la fiabilité relève de TCP.',
      'تأمين العنونة المنطقية والتوجيه من طرف إلى طرف. IP غير موثوق («بأفضل جهد»): لا يضمن التسليم ولا الترتيب، والموثوقية مهمة TCP.'
    ),
    how: {
      fr: [
        'L’hôte encapsule le segment de transport dans un paquet IP (adresses source et destination).',
        'Il compare l’adresse de destination à son réseau grâce au masque.',
        'Destination locale : envoi direct ; sinon, envoi à la passerelle par défaut.',
        'Chaque routeur consulte sa table de routage, décrémente le TTL de 1 et transmet vers le saut suivant.',
        'Si le TTL atteint 0, le paquet est détruit et un message ICMP est renvoyé ; sinon, le paquet arrive à destination.',
      ],
      ar: [
        'يغلّف المضيف مقطع النقل داخل حزمة IP (عنوان المصدر والوجهة).',
        'يقارن عنوان الوجهة بشبكته باستخدام القناع.',
        'إن كانت الوجهة محلية يُرسل مباشرة، وإلا يُرسل إلى البوابة الافتراضية.',
        'يرجع كل موجّه إلى جدول التوجيه ويُنقص TTL بمقدار 1 ويمرر الحزمة إلى القفزة التالية.',
        'إذا بلغ TTL الصفر تُتلَف الحزمة ويُرسل رد ICMP، وإلا تصل إلى وجهتها.',
      ],
    },
    example: t(
      'Un PC 192.168.1.10 vers 8.8.8.8 : la destination est hors réseau, le paquet part vers la passerelle 192.168.1.1.',
      'حاسوب 192.168.1.10 نحو 8.8.8.8: الوجهة خارج الشبكة، فتُرسل الحزمة إلى البوابة 192.168.1.1.'
    ),
    osi: [3],
    tcpip: t('Couche Internet', 'طبقة الإنترنت'),
    diagram: {
      actors: [t('Hôte A (192.168.1.10)', 'المضيف A (192.168.1.10)'), t('Routeur / Hôte B', 'الموجّه / المضيف B')],
      messages: [
        { dir: 'lr', label: t('Paquet IP (TTL = 64)', 'حزمة IP (TTL = 64)') },
        { dir: 'lr', label: t('Routeur : TTL = 63, saut suivant', 'الموجّه: TTL = 63، القفزة التالية') },
        { dir: 'rl', label: t('Paquet IP de réponse', 'حزمة IP للرد') },
        { dir: 'lr', label: t('Paquet avec TTL = 1', 'حزمة بـ TTL = 1') },
        { dir: 'rl', label: t('ICMP Time Exceeded (TTL = 0)', 'ICMP Time Exceeded (TTL = 0)') },
      ],
    },
    fields: [
      { name: 'Version', size: '4 bits', desc: t('Version du protocole (4 pour IPv4).', 'إصدار البروتوكول (4 لـ IPv4).') },
      { name: 'IHL', size: '4 bits', desc: t('Longueur de l’en-tête en mots de 32 bits (min. 5 = 20 octets).', 'طول الترويسة بوحدات 32 بت (الأدنى 5 = 20 بايت).') },
      { name: 'Total Length', size: '16 bits', desc: t('Longueur totale du paquet en octets.', 'الطول الكلي للحزمة بالبايت.') },
      { name: 'TTL', size: '8 bits', desc: t('Durée de vie : décrémentée à chaque routeur.', 'مدة الحياة: تنقص عند كل موجّه.') },
      { name: 'Protocol', size: '8 bits', desc: t('Protocole transporté (6 = TCP, 17 = UDP, 1 = ICMP).', 'البروتوكول المنقول (6 = TCP، 17 = UDP، 1 = ICMP).') },
      { name: 'Header Checksum', size: '16 bits', desc: t('Contrôle d’erreurs de l’en-tête.', 'فحص أخطاء الترويسة.') },
      { name: 'Source Address', size: '32 bits', desc: t('Adresse IP de l’émetteur.', 'عنوان IP للمرسل.') },
      { name: 'Destination Address', size: '32 bits', desc: t('Adresse IP du destinataire.', 'عنوان IP للمستقبل.') },
    ],
    icon: 'Route',
  },
  {
    id: 'icmp',
    name: 'ICMP',
    fullName: t('Internet Control Message Protocol', 'بروتوكول رسائل التحكم في الإنترنت'),
    port: t('Pas de port ; protocole IP n° 1', 'لا يوجد منفذ؛ بروتوكول IP رقم 1'),
    definition: t(
      'Protocole de diagnostic et de signalement d’erreurs, encapsulé directement dans IP. C’est la base des commandes ping et traceroute.',
      'بروتوكول للتشخيص والإبلاغ عن الأخطاء، يُغلَّف مباشرة داخل IP. وهو أساس الأمرين ping وtraceroute.'
    ),
    purpose: t(
      'Informer l’émetteur des problèmes de livraison (destination inaccessible, TTL expiré) et tester la connectivité. Il ne transporte pas de données applicatives.',
      'إعلام المرسل بمشاكل التسليم (وجهة لا يمكن الوصول إليها، انتهاء TTL) واختبار الاتصال. لا ينقل بيانات تطبيقية.'
    ),
    how: {
      fr: [
        'Un hôte envoie un Echo Request (type 8) avec un identifiant et un numéro de séquence.',
        'Le destinataire répond par un Echo Reply (type 0).',
        'ping mesure le temps aller-retour (RTT) et les pertes.',
        'Si un routeur détruit un paquet (TTL = 0), il renvoie Time Exceeded (type 11) ; traceroute exploite ce message pour lister les routeurs.',
        'Si la destination est injoignable, un message Destination Unreachable (type 3) est renvoyé.',
      ],
      ar: [
        'يرسل مضيف رسالة Echo Request (النوع 8) مع معرّف ورقم تسلسل.',
        'يرد المستقبل بـ Echo Reply (النوع 0).',
        'يقيس ping زمن الذهاب والإياب (RTT) ونسبة الفقد.',
        'إذا أتلف موجّه حزمة (TTL = 0) يعيد Time Exceeded (النوع 11)؛ ويستغل traceroute هذه الرسالة لسرد الموجّهات.',
        'إذا تعذّر الوصول إلى الوجهة تُعاد رسالة Destination Unreachable (النوع 3).',
      ],
    },
    example: t(
      'ping 192.168.1.1 : « Réponse de 192.168.1.1 : octets=32 temps<1ms TTL=64 » prouve que la passerelle répond.',
      'الأمر ping 192.168.1.1: الرد «Reply from 192.168.1.1: bytes=32 time<1ms TTL=64» يثبت أن البوابة تستجيب.'
    ),
    osi: [3],
    tcpip: t('Couche Internet', 'طبقة الإنترنت'),
    diagram: {
      actors: [t('Hôte A (ping)', 'المضيف A (ping)'), t('Hôte B', 'المضيف B')],
      messages: [
        { dir: 'lr', label: t('Echo Request (type 8, seq 1)', 'Echo Request (النوع 8، seq 1)') },
        { dir: 'rl', label: t('Echo Reply (type 0, seq 1)', 'Echo Reply (النوع 0، seq 1)') },
        { dir: 'lr', label: t('Echo Request (type 8, seq 2)', 'Echo Request (النوع 8، seq 2)') },
        { dir: 'rl', label: t('Echo Reply (type 0, seq 2)', 'Echo Reply (النوع 0، seq 2)') },
      ],
    },
    fields: [
      { name: 'Type', size: '8 bits', desc: t('Nature du message (0 = Echo Reply, 3 = Unreachable, 8 = Echo Request, 11 = Time Exceeded).', 'نوع الرسالة (0 = Echo Reply، 3 = Unreachable، 8 = Echo Request، 11 = Time Exceeded).') },
      { name: 'Code', size: '8 bits', desc: t('Précise le type (ex. réseau/hôte injoignable).', 'يحدد النوع بدقة (مثل شبكة/مضيف غير قابل للوصول).') },
      { name: 'Checksum', size: '16 bits', desc: t('Contrôle d’erreurs du message ICMP.', 'فحص أخطاء رسالة ICMP.') },
      { name: 'Identifier', size: '16 bits', desc: t('Associe les réponses à une session ping.', 'يربط الردود بجلسة ping.') },
      { name: 'Sequence Number', size: '16 bits', desc: t('Numéro du paquet dans la session.', 'رقم الحزمة داخل الجلسة.') },
      { name: 'Data', size: t('variable', 'متغير').fr, desc: t('Données de test (32 octets par défaut sous Windows).', 'بيانات الاختبار (32 بايت افتراضياً في ويندوز).') },
    ],
    icon: 'Activity',
  },
  {
    id: 'arp',
    name: 'ARP',
    fullName: t('Address Resolution Protocol', 'بروتوكول تحليل العناوين'),
    port: t('Pas de port ; EtherType 0x0806', 'لا يوجد منفذ؛ EtherType 0x0806'),
    definition: t(
      'Protocole qui retrouve l’adresse MAC correspondant à une adresse IPv4 sur le réseau local. Il fait le lien entre les couches 3 et 2 (OSI 2/3).',
      'بروتوكول يجد عنوان MAC المقابل لعنوان IPv4 داخل الشبكة المحلية. يربط بين الطبقتين 3 و2 (OSI 2/3).'
    ),
    purpose: t(
      'Permettre l’envoi d’une trame Ethernet : il faut l’adresse MAC du destinataire (ou de la passerelle). Les correspondances IP-MAC sont mémorisées dans le cache ARP (arp -a).',
      'تمكين إرسال إطار Ethernet: يلزم عنوان MAC للمستقبل (أو للبوابة). تُحفظ المطابقات IP-MAC في ذاكرة ARP (الأمر arp -a).'
    ),
    how: {
      fr: [
        'L’hôte A veut joindre 192.168.1.20 et consulte son cache ARP.',
        'Absence d’entrée : il diffuse (broadcast FF:FF:FF:FF:FF:FF) « Qui a 192.168.1.20 ? ».',
        'Tous les hôtes du réseau local reçoivent la requête ; seul le propriétaire de l’adresse répond.',
        'Il répond en unicast : « 192.168.1.20 est à AA:BB:CC:DD:EE:02 ».',
        'A enregistre la correspondance dans son cache, puis envoie sa trame.',
      ],
      ar: [
        'يريد المضيف A الوصول إلى 192.168.1.20 فيفحص ذاكرة ARP لديه.',
        'إن لم يجد سجلاً يبث (Broadcast إلى FF:FF:FF:FF:FF:FF) سؤال «من يملك 192.168.1.20؟».',
        'تصل الرسالة إلى جميع أجهزة الشبكة المحلية، ولا يجيب إلا مالك العنوان.',
        'يرد بإرسال مباشر (Unicast): «العنوان 192.168.1.20 عند AA:BB:CC:DD:EE:02».',
        'يحفظ A المطابقة في ذاكرته ثم يرسل إطاره.',
      ],
    },
    example: t(
      'Avant un premier ping vers la passerelle, le PC envoie un ARP Request ; la table obtenue : 192.168.1.1 → AA:BB:CC:DD:EE:01.',
      'قبل أول ping نحو البوابة يرسل الحاسوب ARP Request؛ فيحصل على المطابقة 192.168.1.1 ← AA:BB:CC:DD:EE:01.'
    ),
    osi: [2],
    tcpip: t('Couche Accès réseau (fait le lien avec la couche Internet : OSI 2/3)', 'طبقة النفاذ إلى الشبكة (تربط مع طبقة الإنترنت: OSI 2/3)'),
    diagram: {
      actors: [t('Hôte A (192.168.1.10)', 'المضيف A (192.168.1.10)'), t('Hôte B (192.168.1.20)', 'المضيف B (192.168.1.20)')],
      messages: [
        { dir: 'lr', label: t('Cache ARP vide : A prépare la requête', 'ذاكرة ARP فارغة: A يجهّز الطلب') },
        { dir: 'lr', label: t('ARP Request (broadcast) : qui a 192.168.1.20 ?', 'ARP Request (بث): من يملك 192.168.1.20؟') },
        { dir: 'rl', label: t('ARP Reply (unicast) : 192.168.1.20 est à AA:BB:CC:DD:EE:02', 'ARP Reply (مباشر): 192.168.1.20 عند AA:BB:CC:DD:EE:02') },
        { dir: 'lr', label: t('Trame Ethernet vers AA:BB:CC:DD:EE:02', 'إطار Ethernet نحو AA:BB:CC:DD:EE:02') },
        { dir: 'rl', label: t('Trame Ethernet de réponse vers A', 'إطار Ethernet للرد نحو A') },
      ],
    },
    fields: [
      { name: 'Hardware Type', size: '16 bits', desc: t('Type de réseau (1 = Ethernet).', 'نوع الشبكة (1 = Ethernet).') },
      { name: 'Protocol Type', size: '16 bits', desc: t('Protocole de couche 3 (0x0800 = IPv4).', 'بروتوكول الطبقة 3 (0x0800 = IPv4).') },
      { name: 'HLEN / PLEN', size: '8 + 8 bits', desc: t('Longueurs des adresses : 6 (MAC) et 4 (IPv4) octets.', 'أطوال العناوين: 6 (MAC) و4 (IPv4) بايت.') },
      { name: 'Operation', size: '16 bits', desc: t('1 = requête, 2 = réponse.', '1 = طلب، 2 = استجابة.') },
      { name: 'Sender MAC', size: '48 bits', desc: t('Adresse MAC de l’émetteur.', 'عنوان MAC للمرسل.') },
      { name: 'Sender IP', size: '32 bits', desc: t('Adresse IP de l’émetteur.', 'عنوان IP للمرسل.') },
      { name: 'Target MAC', size: '48 bits', desc: t('MAC cible (00:… dans une requête).', 'MAC المستهدف (00:… في الطلب).') },
      { name: 'Target IP', size: '32 bits', desc: t('Adresse IP recherchée.', 'عنوان IP المطلوب.') },
    ],
    icon: 'Network',
  },
  {
    id: 'ethernet',
    name: 'Ethernet',
    fullName: t('Ethernet (IEEE 802.3)', 'إيثرنت (IEEE 802.3)'),
    port: t('Pas de port ; adresses MAC (48 bits) ; EtherType 0x0800 = IPv4', 'لا يوجد منفذ؛ عناوين MAC (48 بت)؛ EtherType 0x0800 = IPv4'),
    definition: t(
      'Standard de réseau local filaire (IEEE 802.3) qui définit le format des trames et l’accès au support (couche 2) ainsi que la signalisation physique (couche 1).',
      'معيار الشبكات المحلية السلكية (IEEE 802.3) يحدد صيغة الإطارات والنفاذ إلى الوسط (الطبقة 2) والإشارات الفيزيائية (الطبقة 1).'
    ),
    purpose: t(
      'Transporter les trames entre équipements d’un même réseau local, identifiés par leur adresse MAC. Le commutateur (switch) apprend les adresses MAC et n’envoie la trame que vers le bon port.',
      'نقل الإطارات بين أجهزة الشبكة المحلية الواحدة المعرَّفة بعناوين MAC. يتعلّم المبدّل (Switch) العناوين ويرسل الإطار إلى المنفذ الصحيح فقط.'
    ),
    how: {
      fr: [
        'La couche 3 transmet le paquet IP ; Ethernet l’encapsule dans une trame.',
        'Il ajoute en-tête (MAC destination, MAC source, EtherType) et FCS en fin de trame.',
        'La carte réseau transmet les bits sur le support (câble cuivre ou fibre).',
        'Le switch lit la MAC source (apprentissage) et transmet la trame selon la MAC destination.',
        'Le destinataire vérifie le FCS (CRC) : trame erronée rejetée ; sinon, le paquet est remis à la couche 3.',
      ],
      ar: [
        'تسلّم الطبقة 3 حزمة IP فيغلّفها Ethernet داخل إطار.',
        'يضيف ترويسة (MAC الوجهة، MAC المصدر، EtherType) وحقل FCS في نهاية الإطار.',
        'ترسل بطاقة الشبكة البتات عبر الوسط (كبل نحاسي أو ألياف).',
        'يقرأ المبدّل عنوان MAC المصدر (التعلّم) ويحوّل الإطار حسب MAC الوجهة.',
        'يتحقق المستقبل من FCS (CRC): يُرفض الإطار الخاطئ، وإلا تُسلَّم الحزمة إلى الطبقة 3.',
      ],
    },
    example: t(
      'Deux PC reliés à un switch : trame de AA:BB:CC:DD:EE:01 vers AA:BB:CC:DD:EE:02, EtherType 0x0800 (IPv4).',
      'حاسوبان موصولان بمبدّل: إطار من AA:BB:CC:DD:EE:01 إلى AA:BB:CC:DD:EE:02 بنوع 0x0800 (IPv4).'
    ),
    osi: [2, 1],
    tcpip: t('Couche Accès réseau', 'طبقة النفاذ إلى الشبكة'),
    diagram: {
      actors: [t('PC A (MAC …01)', 'الحاسوب A (MAC …01)'), t('PC B (MAC …02)', 'الحاسوب B (MAC …02)')],
      messages: [
        { dir: 'lr', label: t('Trame : dest …02, src …01, IPv4', 'إطار: الوجهة …02، المصدر …01، IPv4') },
        { dir: 'rl', label: t('Trame : dest …01, src …02, IPv4', 'إطار: الوجهة …01، المصدر …02، IPv4') },
        { dir: 'lr', label: t('Trame broadcast : dest FF:FF:FF:FF:FF:FF', 'إطار بث: الوجهة FF:FF:FF:FF:FF:FF') },
        { dir: 'rl', label: t('Trame rejetée si FCS incorrect', 'يُرفض الإطار إذا كان FCS غير صحيح') },
      ],
    },
    fields: [
      { name: 'Preamble + SFD', size: '7 + 1 octets', desc: t('Synchronisation et délimiteur de début de trame.', 'تزامن وفاصل بداية الإطار.') },
      { name: 'Destination MAC', size: '6 octets (48 bits)', desc: t('Adresse MAC du destinataire.', 'عنوان MAC للمستقبل.') },
      { name: 'Source MAC', size: '6 octets (48 bits)', desc: t('Adresse MAC de l’émetteur.', 'عنوان MAC للمرسل.') },
      { name: 'EtherType', size: '2 octets', desc: t('Protocole transporté (0x0800 IPv4, 0x0806 ARP, 0x86DD IPv6).', 'البروتوكول المنقول (0x0800 IPv4، 0x0806 ARP، 0x86DD IPv6).') },
      { name: 'Payload', size: '46 à 1500 octets', desc: t('Données (paquet IP) ; MTU = 1500 octets.', 'البيانات (حزمة IP)؛ MTU = 1500 بايت.') },
      { name: 'FCS (CRC)', size: '4 octets', desc: t('Détection d’erreurs sur la trame.', 'كشف الأخطاء في الإطار.') },
    ],
    icon: 'Cable',
  },
];
