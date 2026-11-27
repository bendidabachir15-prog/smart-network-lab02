import type { L, LL } from '../lib/i18n';

export interface OsiLayer {
  n: number;
  name: L;
  color: string;
  pdu: L;
  devices: L;
  definition: L;
  functions: LL;
  examples: LL;
  protocols: string[];
  realWorld: LL;
  tcpip: number; // index into TCPIP
}

export const OSI: OsiLayer[] = [
  {
    n: 7,
    name: { fr: 'Application', ar: 'التطبيقات' },
    color: '#0ea5e9',
    pdu: { fr: 'Données', ar: 'بيانات' },
    devices: { fr: 'Applications, passerelles applicatives', ar: 'التطبيقات، بوابات التطبيقات' },
    definition: {
      fr: 'Couche la plus proche de l’utilisateur : elle fournit aux applications l’accès aux services réseau (web, courriel, transfert de fichiers).',
      ar: 'الطبقة الأقرب إلى المستخدم: تمنح التطبيقات إمكانية الوصول إلى خدمات الشبكة (الويب، البريد، نقل الملفات).',
    },
    functions: {
      fr: ['Fournir des services réseau aux applications', 'Identifier les partenaires de communication', 'Définir le format des requêtes et réponses applicatives'],
      ar: ['تزويد التطبيقات بخدمات الشبكة', 'تحديد أطراف الاتصال', 'تعريف صيغة الطلبات والاستجابات في التطبيقات'],
    },
    examples: {
      fr: ['Ouvrir une page web dans un navigateur', 'Envoyer un courriel', 'Résoudre un nom de domaine'],
      ar: ['فتح صفحة ويب في المتصفح', 'إرسال بريد إلكتروني', 'ترجمة اسم نطاق إلى عنوان'],
    },
    protocols: ['HTTP', 'HTTPS', 'DNS', 'DHCP', 'SMTP', 'IMAP', 'FTP', 'SSH', 'Telnet'],
    realWorld: {
      fr: ['Navigation web (Chrome, Firefox)', 'Messagerie (Outlook, Gmail)', 'Transfert de fichiers vers un serveur'],
      ar: ['تصفح الويب (Chrome وFirefox)', 'البريد (Outlook وGmail)', 'رفع الملفات إلى خادم'],
    },
    tcpip: 0,
  },
  {
    n: 6,
    name: { fr: 'Présentation', ar: 'العرض' },
    color: '#38bdf8',
    pdu: { fr: 'Données', ar: 'بيانات' },
    devices: { fr: 'Applications, bibliothèques de chiffrement', ar: 'التطبيقات، مكتبات التشفير' },
    definition: {
      fr: 'Elle traduit, compresse et chiffre les données afin que la couche application du destinataire puisse les comprendre.',
      ar: 'تترجم البيانات وتضغطها وتشفّرها ليتمكن تطبيق المستقبل من فهمها.',
    },
    functions: {
      fr: ['Encodage et conversion de formats (ASCII, UTF-8)', 'Compression des données', 'Chiffrement et déchiffrement (TLS/SSL)'],
      ar: ['ترميز البيانات وتحويل الصيغ (ASCII وUTF-8)', 'ضغط البيانات', 'التشفير وفك التشفير (TLS/SSL)'],
    },
    examples: {
      fr: ['Afficher une image JPEG ou PNG', 'Chiffrer une connexion bancaire', 'Convertir un texte en UTF-8'],
      ar: ['عرض صورة JPEG أو PNG', 'تشفير اتصال مصرفي', 'تحويل نص إلى UTF-8'],
    },
    protocols: ['TLS/SSL', 'JPEG', 'MPEG', 'ASCII', 'UTF-8'],
    realWorld: {
      fr: ['Cadenas du navigateur (HTTPS)', 'Lecture de vidéos compressées', 'Affichage correct des caractères arabes'],
      ar: ['قفل المتصفح (HTTPS)', 'تشغيل فيديو مضغوط', 'عرض الحروف العربية بشكل صحيح'],
    },
    tcpip: 0,
  },
  {
    n: 5,
    name: { fr: 'Session', ar: 'الجلسة' },
    color: '#22d3ee',
    pdu: { fr: 'Données', ar: 'بيانات' },
    devices: { fr: 'Systèmes d’exploitation, applications', ar: 'أنظمة التشغيل، التطبيقات' },
    definition: {
      fr: 'Elle ouvre, gère et ferme les sessions (dialogues) entre deux applications, et peut poser des points de reprise.',
      ar: 'تفتح الجلسات (الحوارات) بين تطبيقين وتديرها وتغلقها، ويمكنها وضع نقاط استئناف.',
    },
    functions: {
      fr: ['Établir, maintenir et terminer une session', 'Synchronisation et points de contrôle', 'Gérer le dialogue (half-duplex / full-duplex)'],
      ar: ['إنشاء الجلسة والحفاظ عليها وإنهاؤها', 'المزامنة ونقاط التحقق', 'إدارة الحوار (نصف مزدوج / مزدوج كامل)'],
    },
    examples: {
      fr: ['Rester connecté à un site après authentification', 'Reprendre un téléchargement interrompu', 'Session de visioconférence'],
      ar: ['البقاء متصلًا بموقع بعد المصادقة', 'استئناف تنزيل انقطع', 'جلسة اجتماع مرئي'],
    },
    protocols: ['NetBIOS', 'RPC', 'PPTP', 'SIP', 'Sockets (API)'],
    realWorld: {
      fr: ['Session de bureau à distance', 'Appel VoIP (SIP)', 'Partage de fichiers Windows'],
      ar: ['جلسة سطح مكتب بعيد', 'مكالمة VoIP (SIP)', 'مشاركة ملفات ويندوز'],
    },
    tcpip: 0,
  },
  {
    n: 4,
    name: { fr: 'Transport', ar: 'النقل' },
    color: '#34d399',
    pdu: { fr: 'Segment (TCP) / Datagramme (UDP)', ar: 'مقطع (TCP) / داتاغرام (UDP)' },
    devices: { fr: 'Hôtes, pare-feu (filtrage par ports)', ar: 'المضيفات، جدران الحماية (تصفية المنافذ)' },
    definition: {
      fr: 'Elle assure la communication de bout en bout entre processus : segmentation, numéros de port, fiabilité (TCP) ou rapidité (UDP).',
      ar: 'تؤمّن الاتصال من طرف إلى طرف بين العمليات: التجزئة وأرقام المنافذ والموثوقية (TCP) أو السرعة (UDP).',
    },
    functions: {
      fr: ['Segmenter et réassembler les données', 'Adresser les applications par numéros de port', 'Contrôle d’erreurs, de flux et de congestion (TCP)'],
      ar: ['تجزئة البيانات وإعادة تجميعها', 'عنونة التطبيقات بأرقام المنافذ', 'التحكم في الأخطاء والتدفق والازدحام (TCP)'],
    },
    examples: {
      fr: ['TCP port 443 pour le web sécurisé', 'UDP port 53 pour une requête DNS', 'Poignée de main en trois temps (SYN, SYN-ACK, ACK)'],
      ar: ['TCP المنفذ 443 للويب الآمن', 'UDP المنفذ 53 لاستعلام DNS', 'مصافحة ثلاثية (SYN وSYN-ACK وACK)'],
    },
    protocols: ['TCP', 'UDP', 'SCTP'],
    realWorld: {
      fr: ['Téléchargement fiable d’un fichier (TCP)', 'Streaming et jeux en ligne (UDP)', 'Règles de pare-feu par port'],
      ar: ['تنزيل ملف بموثوقية (TCP)', 'البث والألعاب عبر الإنترنت (UDP)', 'قواعد جدار الحماية حسب المنفذ'],
    },
    tcpip: 1,
  },
  {
    n: 3,
    name: { fr: 'Réseau', ar: 'الشبكة' },
    color: '#a3e635',
    pdu: { fr: 'Paquet', ar: 'حزمة (Packet)' },
    devices: { fr: 'Routeurs, commutateurs de niveau 3', ar: 'الموجّهات، المبدّلات من المستوى 3' },
    definition: {
      fr: 'Elle adresse logiquement les machines (adresses IP) et choisit le meilleur chemin pour acheminer les paquets d’un réseau à un autre.',
      ar: 'تعنون الأجهزة منطقيًا (عناوين IP) وتختار أفضل مسار لتمرير الحزم من شبكة إلى أخرى.',
    },
    functions: {
      fr: ['Adressage logique (IPv4, IPv6)', 'Routage entre réseaux', 'Fragmentation et gestion de la durée de vie (TTL)'],
      ar: ['العنونة المنطقية (IPv4 وIPv6)', 'التوجيه بين الشبكات', 'التجزئة وإدارة مدة الحياة (TTL)'],
    },
    examples: {
      fr: ['Un paquet traverse plusieurs routeurs pour atteindre un serveur', 'Commande ping (ICMP)', 'Attribution d’une adresse 192.168.1.10'],
      ar: ['حزمة تعبر عدة موجّهات للوصول إلى خادم', 'أمر ping (ICMP)', 'إسناد العنوان 192.168.1.10'],
    },
    protocols: ['IPv4', 'IPv6', 'ICMP', 'IPsec', 'OSPF', 'RIP', 'BGP'],
    realWorld: {
      fr: ['Box Internet / routeur domestique', 'Routage d’un opérateur télécom', 'Traceroute pour trouver une panne'],
      ar: ['راوتر المنزل', 'توجيه مزوّد الاتصالات', 'تتبع المسار لاكتشاف عطل'],
    },
    tcpip: 2,
  },
  {
    n: 2,
    name: { fr: 'Liaison de données', ar: 'ربط البيانات' },
    color: '#fbbf24',
    pdu: { fr: 'Trame (Frame)', ar: 'إطار (Frame)' },
    devices: { fr: 'Commutateurs, points d’accès, cartes réseau', ar: 'المبدّلات، نقاط الوصول، بطاقات الشبكة' },
    definition: {
      fr: 'Elle transfère les trames entre deux équipements d’un même réseau local, avec adressage physique (MAC) et détection d’erreurs.',
      ar: 'تنقل الإطارات بين جهازين في الشبكة المحلية نفسها مع العنونة الفيزيائية (MAC) واكتشاف الأخطاء.',
    },
    functions: {
      fr: ['Adressage physique (adresses MAC)', 'Délimitation des trames et détection d’erreurs (FCS/CRC)', 'Contrôle d’accès au support (CSMA/CD, CSMA/CA)'],
      ar: ['العنونة الفيزيائية (عناوين MAC)', 'تحديد الإطارات واكتشاف الأخطاء (FCS/CRC)', 'التحكم في الوصول إلى الوسط (CSMA/CD وCSMA/CA)'],
    },
    examples: {
      fr: ['Le commutateur apprend les adresses MAC de ses ports', 'Trame Ethernet entre un PC et un switch', 'Association d’un PC à une borne Wi-Fi'],
      ar: ['المبدّل يتعلّم عناوين MAC لمنافذه', 'إطار إيثرنت بين حاسوب ومبدّل', 'اتصال حاسوب بنقطة وصول Wi-Fi'],
    },
    protocols: ['Ethernet (IEEE 802.3)', 'Wi-Fi (IEEE 802.11)', 'ARP (frontière 2/3)', 'PPP', 'VLAN 802.1Q', 'STP'],
    realWorld: {
      fr: ['Switch d’une salle informatique', 'Filtrage par adresse MAC', 'VLAN séparant services d’une entreprise'],
      ar: ['مبدّل قاعة معلوماتية', 'التصفية حسب عنوان MAC', 'VLAN يفصل أقسام الشركة'],
    },
    tcpip: 3,
  },
  {
    n: 1,
    name: { fr: 'Physique', ar: 'الفيزيائية' },
    color: '#f87171',
    pdu: { fr: 'Bits', ar: 'بتات (Bits)' },
    devices: { fr: 'Câbles, concentrateurs (hubs), répéteurs, connecteurs', ar: 'الكابلات، الموزّعات (Hubs)، المكرّرات، الموصّلات' },
    definition: {
      fr: 'Elle transmet les bits bruts sur un support physique : signaux électriques, lumineux ou radio, connecteurs et débits.',
      ar: 'تنقل البتات الخام عبر وسط فيزيائي: إشارات كهربائية أو ضوئية أو لاسلكية، والموصّلات والسرعات.',
    },
    functions: {
      fr: ['Transformer les bits en signaux', 'Définir câbles, connecteurs (RJ45) et tensions', 'Synchronisation, débit et topologie physique'],
      ar: ['تحويل البتات إلى إشارات', 'تحديد الكابلات والموصّلات (RJ45) والجهود', 'التزامن والسرعة والطوبولوجيا الفيزيائية'],
    },
    examples: {
      fr: ['Câble Ethernet UTP Cat 6', 'Fibre optique entre deux bâtiments', 'Ondes radio 2,4 GHz / 5 GHz du Wi-Fi'],
      ar: ['كابل إيثرنت UTP من الفئة 6', 'ألياف ضوئية بين مبنيين', 'موجات الراديو 2.4 / 5 جيغاهرتز للواي فاي'],
    },
    protocols: ['Ethernet PHY', 'RJ45', 'USB', 'DSL', 'Bluetooth', 'IEEE 802.11 PHY'],
    realWorld: {
      fr: ['Câblage d’un bureau', 'Test d’un câble défectueux', 'Remplacement d’un câble débranché'],
      ar: ['تمديد كابلات مكتب', 'اختبار كابل معطوب', 'استبدال كابل مفصول'],
    },
    tcpip: 3,
  },
];

export interface TcpLayer {
  name: L;
  color: string;
  osi: number[]; // OSI layer numbers covered
  definition: L;
  functions: LL;
  protocols: string[];
  pdu: L;
}

export const TCPIP: TcpLayer[] = [
  {
    name: { fr: 'Application', ar: 'التطبيقات' },
    color: '#0ea5e9',
    osi: [7, 6, 5],
    definition: {
      fr: 'Regroupe les couches application, présentation et session d’OSI : les protocoles utilisés directement par les logiciels.',
      ar: 'تجمع طبقات التطبيقات والعرض والجلسة في OSI: البروتوكولات التي تستعملها البرمجيات مباشرة.',
    },
    functions: {
      fr: ['Services applicatifs (web, courriel, DNS, DHCP)', 'Représentation et chiffrement des données', 'Gestion du dialogue applicatif'],
      ar: ['خدمات التطبيقات (ويب، بريد، DNS، DHCP)', 'تمثيل البيانات وتشفيرها', 'إدارة حوار التطبيقات'],
    },
    protocols: ['HTTP', 'HTTPS', 'DNS', 'DHCP', 'SMTP', 'FTP', 'SSH'],
    pdu: { fr: 'Données / Message', ar: 'بيانات / رسالة' },
  },
  {
    name: { fr: 'Transport', ar: 'النقل' },
    color: '#34d399',
    osi: [4],
    definition: {
      fr: 'Correspond à la couche transport d’OSI : communication de bout en bout via les ports, avec TCP (fiable) ou UDP (rapide).',
      ar: 'تقابل طبقة النقل في OSI: اتصال من طرف إلى طرف عبر المنافذ مع TCP (موثوق) أو UDP (سريع).',
    },
    functions: {
      fr: ['Segmentation', 'Numéros de port', 'Fiabilité et contrôle de flux (TCP)'],
      ar: ['التجزئة', 'أرقام المنافذ', 'الموثوقية والتحكم في التدفق (TCP)'],
    },
    protocols: ['TCP', 'UDP'],
    pdu: { fr: 'Segment / Datagramme', ar: 'مقطع / داتاغرام' },
  },
  {
    name: { fr: 'Internet', ar: 'الإنترنت (الشبكة)' },
    color: '#a3e635',
    osi: [3],
    definition: {
      fr: 'Correspond à la couche réseau d’OSI : adressage IP et routage des paquets à travers des réseaux interconnectés.',
      ar: 'تقابل طبقة الشبكة في OSI: عنونة IP وتوجيه الحزم عبر شبكات مترابطة.',
    },
    functions: {
      fr: ['Adressage IP', 'Routage', 'Diagnostic et erreurs (ICMP)'],
      ar: ['عنونة IP', 'التوجيه', 'التشخيص والأخطاء (ICMP)'],
    },
    protocols: ['IP', 'ICMP', 'ARP*', 'IPsec'],
    pdu: { fr: 'Paquet', ar: 'حزمة' },
  },
  {
    name: { fr: 'Accès réseau', ar: 'النفاذ إلى الشبكة' },
    color: '#fbbf24',
    osi: [2, 1],
    definition: {
      fr: 'Regroupe les couches liaison de données et physique d’OSI : tout ce qui est nécessaire pour envoyer des trames sur le support.',
      ar: 'تجمع طبقتي ربط البيانات والفيزيائية في OSI: كل ما يلزم لإرسال الإطارات عبر الوسط.',
    },
    functions: {
      fr: ['Adressage MAC', 'Trames et détection d’erreurs', 'Signaux, câbles et ondes radio'],
      ar: ['عنونة MAC', 'الإطارات واكتشاف الأخطاء', 'الإشارات والكابلات وموجات الراديو'],
    },
    protocols: ['Ethernet', 'Wi-Fi', 'PPP', 'ARP*'],
    pdu: { fr: 'Trame / Bits', ar: 'إطار / بتات' },
  },
];
