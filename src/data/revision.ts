import type { L, LL } from '../lib/i18n';

export interface RevisionSheet {
  id: string;
  module: string;
  title: L;
  points: LL;
  remember: L;
  formulas?: L[];
}

const t = (fr: string, ar: string): L => ({ fr, ar });

export const REVISION: RevisionSheet[] = [
  {
    id: 'm83',
    module: '8.3',
    title: t('Modèles et protocoles réseau', 'نماذج وبروتوكولات الشبكة'),
    points: {
      fr: [
        'Un protocole est un ensemble de règles régissant la communication entre équipements.',
        'Le modèle OSI comporte 7 couches : Physique, Liaison, Réseau, Transport, Session, Présentation, Application.',
        'Le modèle TCP/IP comporte 4 couches : Accès réseau, Internet, Transport, Application.',
        'Encapsulation : Données → Segment (couche 4) → Paquet (couche 3) → Trame (couche 2) → Bits (couche 1).',
        'TCP est fiable et orienté connexion (poignée de main SYN, SYN-ACK, ACK) ; UDP est rapide et sans connexion.',
        'IP adresse et achemine les paquets ; ICMP sert au diagnostic (ping, traceroute).',
        'DNS traduit les noms en adresses IP ; DHCP attribue la configuration IP (DORA).',
        'ARP associe une adresse IP à une adresse MAC dans le réseau local.',
        'HTTP (TCP 80) est en clair ; HTTPS (TCP 443) est chiffré par TLS.',
        'Ethernet (IEEE 802.3) définit les trames et les adresses MAC de 48 bits.',
      ],
      ar: [
        'البروتوكول مجموعة قواعد تنظّم الاتصال بين الأجهزة.',
        'يتكون نموذج OSI من 7 طبقات: الفيزيائية، ربط البيانات، الشبكة، النقل، الجلسة، العرض، التطبيقات.',
        'يتكون نموذج TCP/IP من 4 طبقات: النفاذ إلى الشبكة، الإنترنت، النقل، التطبيقات.',
        'التغليف: بيانات ← مقطع (الطبقة 4) ← حزمة (الطبقة 3) ← إطار (الطبقة 2) ← بتات (الطبقة 1).',
        'TCP موثوق وموجّه للاتصال (مصافحة SYN وSYN-ACK وACK)؛ وUDP سريع وبدون اتصال.',
        'يعنون IP الحزم ويوجّهها؛ ويُستخدم ICMP للتشخيص (ping وtraceroute).',
        'يترجم DNS الأسماء إلى عناوين IP؛ ويمنح DHCP إعدادات IP (DORA).',
        'يربط ARP عنوان IP بعنوان MAC داخل الشبكة المحلية.',
        'HTTP (‏TCP 80) بدون تشفير؛ وHTTPS (‏TCP 443) مشفّر بواسطة TLS.',
        'يحدد Ethernet (‏IEEE 802.3) الإطارات وعناوين MAC بطول 48 بتاً.',
      ],
    },
    remember: t(
      'OSI = modèle de référence à 7 couches ; TCP/IP = modèle réellement utilisé à 4 couches. Chaque couche ajoute son en-tête (encapsulation).',
      'OSI نموذج مرجعي من 7 طبقات؛ وTCP/IP النموذج المستخدم فعلياً من 4 طبقات. كل طبقة تضيف ترويستها (التغليف).'
    ),
  },
  {
    id: 'm84',
    module: '8.4',
    title: t('Adressage IP', 'العنونة بـ IP'),
    points: {
      fr: [
        'Une adresse IPv4 fait 32 bits, soit 4 octets en décimal pointé (0 à 255).',
        'Elle contient une partie réseau et une partie hôte, séparées par le masque.',
        'Adresses privées : 10.0.0.0/8, 172.16.0.0/12 (172.16 à 172.31), 192.168.0.0/16.',
        'APIPA 169.254.0.0/16 : échec DHCP ; loopback 127.0.0.1 : test de la pile locale.',
        'Statique pour serveurs et équipements ; dynamique (DHCP) pour les postes clients.',
        'Adresse réseau : bits hôte à 0 ; broadcast : bits hôte à 1 ; ni l’une ni l’autre n’est attribuable.',
        'La passerelle par défaut doit être dans le même sous-réseau que l’hôte.',
        'CIDR : préfixe /n = nombre de bits à 1 du masque (ex. /24 = 255.255.255.0).',
        'Subnetting : on emprunte b bits à la partie hôte, ce qui donne 2^b sous-réseaux.',
        'Classes historiques : A 1–126 (/8), B 128–191 (/16), C 192–223 (/24), D multicast 224–239, E 240–255.',
      ],
      ar: [
        'عنوان IPv4 من 32 بتاً أي 4 أوكتيتات بالعشري المنقوط (من 0 إلى 255).',
        'يتضمن جزء شبكة وجزء مضيف يفصل بينهما القناع.',
        'العناوين الخاصة: ‏10.0.0.0/8 و172.16.0.0/12 (من 172.16 إلى 172.31) و192.168.0.0/16.',
        'APIPA ‏169.254.0.0/16: فشل DHCP؛ والحلقة الراجعة 127.0.0.1: اختبار حزمة البروتوكولات المحلية.',
        'ثابتة للخوادم والأجهزة الشبكية؛ وديناميكية (DHCP) لأجهزة المستخدمين.',
        'عنوان الشبكة: بتات المضيف أصفار؛ والبث: بتات المضيف آحاد؛ ولا يُمنح أي منهما لجهاز.',
        'يجب أن تكون البوابة الافتراضية في نفس الشبكة الفرعية للمضيف.',
        'CIDR: البادئة ‎/n = عدد بتات الآحاد في القناع (مثلاً ‎/24 = 255.255.255.0).',
        'التقسيم: نستعير b بتات من جزء المضيف فنحصل على 2^b شبكة فرعية.',
        'الفئات التاريخية: A من 1 إلى 126 (‎/8)، B من 128 إلى 191 (‎/16)، C من 192 إلى 223 (‎/24)، D بث متعدد 224–239، E من 240 إلى 255.',
      ],
    },
    remember: t(
      'Pour tout sous-réseau en /n : taille du bloc = 2^(32−n), hôtes = bloc − 2. Pas du découpage = 256 − dernier octet du masque.',
      'لكل شبكة فرعية بالبادئة ‎/n: حجم الكتلة = 2^(32−n) والمضيفون = الكتلة − 2. وخطوة التقسيم = 256 − آخر أوكتيت في القناع.'
    ),
    formulas: [
      t('Hôtes utilisables = 2^(32 − n) − 2', 'المضيفون الصالحون = 2^(32 − n) − 2'),
      t('Nombre de sous-réseaux = 2^b (b = bits empruntés)', 'عدد الشبكات الفرعية = 2^b (b = البتات المستعارة)'),
      t('Adresse réseau = adresse IP ET masque', 'عنوان الشبكة = عنوان IP AND القناع'),
      t('Pas (taille du bloc) = 256 − valeur de l’octet du masque', 'الخطوة (حجم الكتلة) = 256 − قيمة أوكتيت القناع'),
      t('Exemple : /26 → 2^6 − 2 = 62 hôtes ; /24 → 254 ; /30 → 2', 'مثال: ‎/26 ← 2^6 − 2 = 62 مضيفاً؛ ‎/24 ← 254؛ ‎/30 ← 2'),
    ],
  },
  {
    id: 'm85',
    module: '8.5',
    title: t('Sécurité réseau', 'أمن الشبكات'),
    points: {
      fr: [
        'Triade CIA : Confidentialité, Intégrité, Disponibilité.',
        'Le pare-feu filtre le trafic selon des règles ; principe : tout ce qui n’est pas autorisé est interdit.',
        'L’antivirus détecte les malwares par signatures et comportement ; il doit être à jour.',
        'Le VPN crée un tunnel chiffré sur un réseau public (IPsec, OpenVPN, WireGuard).',
        'Chiffrement symétrique : une seule clé (AES) ; asymétrique : paire publique/privée (RSA) ; hachage : empreinte irréversible (SHA-256).',
        'MFA : combiner au moins deux facteurs (connaissance, possession, inhérence).',
        'Mot de passe robuste : long (12 caractères et plus), unique par service, gestionnaire recommandé.',
        'Wi-Fi : WPA3 ou WPA2-AES, WPS désactivé, mot de passe administrateur changé, firmware à jour.',
        'Malwares : virus, ver, cheval de Troie, ransomware, spyware.',
        'Menaces : DoS, MITM, sniffing, usurpation ARP, force brute, phishing et ingénierie sociale, chacune avec sa parade.',
      ],
      ar: [
        'ثالوث CIA: السرية والسلامة والتوفر.',
        'يرشّح جدار الحماية الحركة وفق قواعد؛ والمبدأ: كل ما لم يُسمح به ممنوع.',
        'يكشف مكافح الفيروسات البرمجيات الخبيثة بالتواقيع والسلوك ويجب أن يكون محدّثاً.',
        'تنشئ VPN نفقاً مشفراً عبر شبكة عامة (IPsec وOpenVPN وWireGuard).',
        'التشفير المتماثل: مفتاح واحد (AES)؛ وغير المتماثل: زوج عام/خاص (RSA)؛ والتجزئة: بصمة غير قابلة للعكس (SHA-256).',
        'MFA: الجمع بين عاملين على الأقل (المعرفة، الحيازة، الخصائص الذاتية).',
        'كلمة المرور القوية: طويلة (12 حرفاً فأكثر) وفريدة لكل خدمة مع التوصية بمدير كلمات مرور.',
        'Wi-Fi: ‏WPA3 أو WPA2-AES وتعطيل WPS وتغيير كلمة مرور الإدارة وتحديث البرنامج الثابت.',
        'البرمجيات الخبيثة: فيروس ودودة وحصان طروادة وفدية وتجسس.',
        'التهديدات: DoS وMITM وSniffing وانتحال ARP والقوة الغاشمة والتصيّد والهندسة الاجتماعية، ولكل منها دفاعه.',
      ],
    },
    remember: t(
      'Sécurité = défense en profondeur + moindre privilège + mises à jour + sauvegardes + sensibilisation des utilisateurs.',
      'الأمن = دفاع متعمق + أقل امتياز + تحديثات + نسخ احتياطية + توعية المستخدمين.'
    ),
  },
  {
    id: 'p1',
    module: 'P1',
    title: t('Projet : réseau de petite entreprise', 'مشروع: شبكة مؤسسة صغيرة'),
    points: {
      fr: [
        'Recenser les besoins : nombre de postes, imprimantes, serveurs, Wi-Fi, accès Internet.',
        'Topologie en étoile : un switch central relie les postes ; un routeur relie le LAN à Internet.',
        'Choisir un plan d’adressage privé, par exemple 192.168.1.0/24 (254 hôtes).',
        'Réserver des plages : équipements fixes en .1 à .99, DHCP en .100 à .200.',
        'Passerelle = routeur (192.168.1.1) ; DNS fourni par le DHCP.',
        'Segmenter si besoin (VLAN ou sous-réseaux /26 : 62 hôtes chacun) : administration, employés, invités.',
        'Sécuriser : pare-feu, Wi-Fi WPA3, mots de passe administrateur changés, antivirus, mises à jour.',
        'Prévoir sauvegardes et onduleur pour assurer la disponibilité.',
        'Câblage structuré (RJ45 catégorie 6) et étiquetage des prises et équipements.',
        'Documenter : schéma réseau, tableau d’adressage, procédure de dépannage.',
      ],
      ar: [
        'حصر الاحتياجات: عدد الأجهزة والطابعات والخوادم وWi-Fi والاتصال بالإنترنت.',
        'طوبولوجيا نجمية: مبدّل مركزي يربط الأجهزة وموجّه يربط الشبكة المحلية بالإنترنت.',
        'اختيار مخطط عنونة خاص مثل 192.168.1.0/24 (254 مضيفاً).',
        'حجز نطاقات: الأجهزة الثابتة من ‎.1 إلى ‎.99 وDHCP من ‎.100 إلى ‎.200.',
        'البوابة = الموجّه (192.168.1.1)؛ وخادم DNS يوزَّع عبر DHCP.',
        'التجزئة عند الحاجة (VLAN أو شبكات فرعية ‎/26 بـ 62 مضيفاً لكل منها): الإدارة والموظفون والضيوف.',
        'التأمين: جدار حماية وWi-Fi بـ WPA3 وتغيير كلمات مرور الإدارة ومكافح فيروسات وتحديثات.',
        'التخطيط لنسخ احتياطية ومزود طاقة غير منقطع لضمان التوفر.',
        'كابلات منظمة (RJ45 فئة 6) وترقيم المقابس والأجهزة.',
        'التوثيق: مخطط الشبكة وجدول العنونة وإجراء الصيانة.',
      ],
    },
    remember: t(
      'Un bon projet réseau = besoins → plan d’adressage → équipements → sécurité → documentation.',
      'مشروع الشبكة الجيد = الاحتياجات ← مخطط العنونة ← الأجهزة ← الأمن ← التوثيق.'
    ),
    formulas: [
      t('Hôtes d’un /24 = 2^8 − 2 = 254 ; d’un /26 = 2^6 − 2 = 62', 'مضيفو ‎/24 = 2^8 − 2 = 254؛ ومضيفو ‎/26 = 2^6 − 2 = 62'),
    ],
  },
  {
    id: 'p2',
    module: 'P2',
    title: t('Projet : dépannage réseau', 'مشروع: استكشاف أعطال الشبكة'),
    points: {
      fr: [
        'Méthode ascendante : partir de la couche physique et monter vers l’application.',
        'Étape 0 : vérifier câble, voyants, Wi-Fi activé, puis ipconfig (ou ip a).',
        'Étape 1 : ping 127.0.0.1 teste la pile TCP/IP locale. Échec : problème logiciel ou pilote.',
        'Étape 2 : ping de sa propre adresse IP teste la carte réseau et la configuration locale.',
        'Étape 3 : ping de la passerelle (ex. 192.168.1.1) teste le LAN. Échec : câble, switch, mauvais masque ou VLAN.',
        'Étape 4 : ping 8.8.8.8 teste la sortie vers Internet. Échec : problème de routeur ou de fournisseur d’accès.',
        'Étape 5 : ping www.exemple.dz teste le DNS. IP OK mais nom KO : serveur DNS mal configuré.',
        'Adresse 169.254.x.x : le client n’a pas reçu de bail DHCP (vérifier serveur et liaison).',
        'Outils : ipconfig /all, tracert (traceroute), nslookup, arp -a, netstat.',
        'Documenter le problème, la cause et la solution ; ne modifier qu’un paramètre à la fois.',
      ],
      ar: [
        'الطريقة التصاعدية: الانطلاق من الطبقة الفيزيائية والصعود نحو التطبيقات.',
        'الخطوة 0: فحص الكبل والمؤشرات وتفعيل Wi-Fi ثم تنفيذ ipconfig (أو ip a).',
        'الخطوة 1: الأمر ping 127.0.0.1 يختبر حزمة TCP/IP المحلية. الفشل: مشكلة برمجية أو في برنامج التشغيل.',
        'الخطوة 2: ping لعنوان IP الخاص بالجهاز يختبر بطاقة الشبكة والإعدادات المحلية.',
        'الخطوة 3: ping للبوابة (مثل 192.168.1.1) يختبر الشبكة المحلية. الفشل: كبل أو مبدّل أو قناع خاطئ أو VLAN.',
        'الخطوة 4: ping 8.8.8.8 يختبر الخروج نحو الإنترنت. الفشل: مشكلة في الموجّه أو مزود الخدمة.',
        'الخطوة 5: ping www.exemple.dz يختبر DNS. إذا نجح IP وفشل الاسم: خادم DNS مُهيّأ خطأ.',
        'العنوان 169.254.x.x: لم يحصل العميل على إيجار DHCP (افحص الخادم والوصلة).',
        'الأدوات: ‏ipconfig /all وtracert (traceroute) وnslookup وarp -a وnetstat.',
        'وثّق المشكلة وسببها وحلها؛ وغيّر معلمة واحدة فقط في كل مرة.',
      ],
    },
    remember: t(
      'Ordre des tests : 127.0.0.1 → IP locale → passerelle → 8.8.8.8 → nom de domaine. Le premier échec indique la zone en panne.',
      'ترتيب الاختبارات: 127.0.0.1 ← IP المحلي ← البوابة ← 8.8.8.8 ← اسم النطاق. أول فشل يحدد المنطقة المعطلة.'
    ),
  },
];
