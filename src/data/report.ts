import type { L, LL } from '../lib/i18n';

const t = (fr: string, ar: string): L => ({ fr, ar });

export const REPORT_TITLE = t('Rapport de projet — Réseaux informatiques', 'تقرير المشروع — الشبكات المعلوماتية');

export const INTRO: L[] = [
  t('Les réseaux informatiques sont au cœur de toute organisation moderne : partage de ressources, accès à Internet, services en ligne. Comprendre comment les données circulent, comment les machines sont adressées et comment protéger l’ensemble est une compétence fondamentale du technicien en informatique.',
    'تقع الشبكات المعلوماتية في قلب أي مؤسسة حديثة: مشاركة الموارد والوصول إلى الإنترنت والخدمات عبر الشبكة. وفهم كيفية تنقل البيانات وكيفية عنونة الأجهزة وكيفية حماية المنظومة مهارة أساسية لتقني المعلوماتية.'),
  t('SMART NETWORK LAB est une plateforme éducative interactive et bilingue (français / arabe) qui transforme ces notions en laboratoires manipulables : modèles OSI et TCP/IP, simulateur de transmission de paquets, calculateur IP, démonstration de pare-feu, conception d’un réseau d’entreprise et diagnostic de pannes.',
    'SMART NETWORK LAB منصة تعليمية تفاعلية ثنائية اللغة (الفرنسية والعربية) تحوّل هذه المفاهيم إلى مخابر قابلة للتجريب: نموذجا OSI وTCP/IP ومحاكي إرسال الحزم وحاسبة IP وعرض جدار الحماية وتصميم شبكة مؤسسة وتشخيص الأعطال.'),
];

export const OBJECTIVES: LL = {
  fr: [
    'Expliquer les modèles OSI et TCP/IP et les protocoles réseau essentiels (HTTP, HTTPS, DNS, DHCP, TCP, UDP, IP, ICMP, ARP, Ethernet).',
    'Comprendre l’encapsulation et la décapsulation des données lors d’une transmission.',
    'Maîtriser l’adressage IPv4 : masque, CIDR, adresse réseau, diffusion, sous-réseaux.',
    'Identifier les notions de base de la sécurité réseau : CIA, pare-feu, VPN, chiffrement, authentification.',
    'Concevoir le réseau d’une petite entreprise (topologie, inventaire, adressage, sécurité).',
    'Diagnostiquer méthodiquement une panne réseau à l’aide des outils ping, ipconfig, tracert et nslookup.',
    'Évaluer ses acquis par des quiz corrigés automatiquement et un examen final noté sur 20.',
  ],
  ar: [
    'شرح نموذجي OSI وTCP/IP وبروتوكولات الشبكة الأساسية (HTTP وHTTPS وDNS وDHCP وTCP وUDP وIP وICMP وARP وEthernet).',
    'فهم تغليف البيانات وفك تغليفها أثناء الإرسال.',
    'إتقان عنونة IPv4: القناع وCIDR وعنوان الشبكة والبث والشبكات الفرعية.',
    'التعرّف على أساسيات أمن الشبكات: CIA وجدار الحماية وVPN والتشفير والمصادقة.',
    'تصميم شبكة مؤسسة صغيرة (الطوبولوجيا والجرد والعنونة والأمان).',
    'تشخيص عطل الشبكة بمنهجية باستعمال ping وipconfig وtracert وnslookup.',
    'تقييم المكتسبات باختبارات تصحَّح آليًا وامتحان نهائي من 20.',
  ],
};

export const METHOD: { title: L; text: L }[] = [
  { title: t('1. Apprendre', '1. التعلّم'), text: t('Leçons structurées et bilingues : définition, fonctionnement, exemples et schémas.', 'دروس منظمة ثنائية اللغة: تعريف وطريقة عمل وأمثلة ومخططات.') },
  { title: t('2. Manipuler', '2. التجريب'), text: t('Laboratoires interactifs : simulateur de paquets, calculateur IP, pare-feu, topologie.', 'مخابر تفاعلية: محاكي الحزم وحاسبة IP وجدار الحماية والطوبولوجيا.') },
  { title: t('3. Pratiquer', '3. التطبيق'), text: t('Deux projets réalistes : réseau d’une petite entreprise et dépannage d’incidents.', 'مشروعان واقعيان: شبكة مؤسسة صغيرة وتشخيص حوادث.') },
  { title: t('4. Évaluer', '4. التقييم'), text: t('QCM, vrai/faux, associations et exercices pratiques corrigés automatiquement avec explications.', 'اختيار من متعدد وصح/خطأ ومطابقة وتمارين تطبيقية تصحَّح آليًا مع التفسير.') },
  { title: t('5. Réviser', '5. المراجعة'), text: t('Glossaire de plus de 50 termes et fiches de révision par module.', 'مسرد بأكثر من 50 مصطلحًا وملخصات مراجعة لكل وحدة.') },
];

export const MODULE_DETAILS: Record<string, { text: L; points: LL }> = {
  m83: {
    text: t('Ce module explique comment les équipements communiquent : le modèle OSI à sept couches, le modèle TCP/IP à quatre couches et dix protocoles fondamentaux.', 'يشرح هذا المقياس كيف تتواصل الأجهزة: نموذج OSI ذو الطبقات السبع ونموذج TCP/IP ذو الطبقات الأربع وعشرة بروتوكولات أساسية.'),
    points: { fr: ['OSI interactif : définition, fonctions, exemples, protocoles et applications par couche.', 'Comparaison interactive OSI ↔ TCP/IP.', 'Dix leçons de protocoles avec schéma d’échange.', 'Simulateur : encapsulation, transit par commutateur/routeur, décapsulation, en-têtes à chaque étape.'], ar: ['OSI تفاعلي: التعريف والوظائف والأمثلة والبروتوكولات والتطبيقات لكل طبقة.', 'مقارنة تفاعلية OSI ↔ TCP/IP.', 'عشرة دروس للبروتوكولات مع مخطط التبادل.', 'محاكٍ: التغليف والعبور عبر المبدّل/الموجّه وفك التغليف والترويسات في كل خطوة.'] },
  },
  m84: {
    text: t('Ce module couvre l’adressage IPv4 de la structure de l’adresse jusqu’au découpage en sous-réseaux, avec un calculateur validé par tests automatisés.', 'يغطي هذا المقياس عنونة IPv4 من بنية العنوان إلى تقسيم الشبكات الفرعية مع حاسبة موثّقة باختبارات آلية.'),
    points: { fr: ['Onze leçons : IPv4, public/privé, statique/dynamique, masque, passerelle, CIDR, classes.', 'Calculateur : masque, réseau, diffusion, première/dernière adresse, hôtes, classe, privé/public.', 'Découpage en sous-réseaux et aide au choix du préfixe.', 'Exercices générés aléatoirement avec correction et explication pas à pas.'], ar: ['إحدى عشرة درسًا: IPv4 وعام/خاص وثابت/ديناميكي والقناع والبوابة وCIDR والفئات.', 'حاسبة: القناع والشبكة والبث وأول/آخر عنوان والمضيفون والفئة وخاص/عام.', 'تقسيم الشبكات الفرعية ومساعد اختيار البادئة.', 'تمارين مولَّدة عشوائيًا مع تصحيح وتفسير خطوة بخطوة.'] },
  },
  m85: {
    text: t('Ce module présente les fondamentaux de la sécurité réseau et propose des activités sûres et pédagogiques.', 'يعرض هذا المقياس أساسيات أمن الشبكات مع أنشطة آمنة وتعليمية.'),
    points: { fr: ['Triade CIA, pare-feu, antivirus, VPN, chiffrement, authentification, mots de passe, Wi-Fi, malware, phishing, menaces.', 'Pare-feu interactif : règles ordonnées, politique par défaut, trafic autorisé ou bloqué.', 'Testeur local de robustesse de mot de passe et exercice d’identification de phishing.'], ar: ['ثلاثية CIA وجدار الحماية ومضاد الفيروسات وVPN والتشفير والمصادقة وكلمات المرور وWi-Fi والبرمجيات الخبيثة والتصيّد والتهديدات.', 'جدار حماية تفاعلي: قواعد مرتبة وسياسة افتراضية وحركة مسموحة أو محظورة.', 'مختبر محلي لقوة كلمة المرور وتمرين للتعرّف على التصيّد.'] },
  },
  p1: {
    text: t('Projet pratique : concevoir le réseau d’une petite agence de 12 postes avec imprimante, serveur de stockage, routeur, commutateurs et Wi-Fi.', 'مشروع تطبيقي: تصميم شبكة وكالة صغيرة من 12 محطة مع طابعة وخادم تخزين وموجّه ومبدّلات وWi-Fi.'),
    points: { fr: ['Concepteur interactif : ajouter, déplacer et relier les équipements.', 'Analyse automatique : type de topologie, boucles, vérifications du cahier des charges.', 'Livrables générés : inventaire, plan d’adressage, plan de connexion, recommandations.', 'Réseau d’exemple complet.'], ar: ['مصمّم تفاعلي: إضافة الأجهزة وتحريكها وتوصيلها.', 'تحليل تلقائي: نوع الطوبولوجيا والحلقات والتحقق من دفتر الشروط.', 'مخرجات مولَّدة: الجرد وخطة العنونة ومخطط التوصيل والتوصيات.', 'شبكة نموذجية كاملة.'] },
  },
  p2: {
    text: t('Projet pratique : quatre incidents réalistes à diagnostiquer avec un terminal simulé et des vérifications physiques.', 'مشروع تطبيقي: أربع حوادث واقعية يجب تشخيصها بطرفية محاكاة وفحوصات مادية.'),
    points: { fr: ['Incidents : poste isolé, rangée de postes, Wi-Fi OK / Ethernet KO, LAN OK / Internet KO.', 'Commandes simulées : ipconfig, ping, tracert, nslookup, arp.', 'Vérification des câbles, commutateurs et routeur.', 'Diagnostic validé puis rapport imprimable.'], ar: ['الحوادث: جهاز معزول وصف أجهزة وWi-Fi يعمل وEthernet لا يعمل وLAN سليم والإنترنت معطّل.', 'أوامر محاكاة: ipconfig وping وtracert وnslookup وarp.', 'فحص الكبلات والمبدّلات والموجّه.', 'تشخيص يُؤكَّد ثم تقرير قابل للطباعة.'] },
  },
};

export const CONCLUSION: L[] = [
  t('SMART NETWORK LAB réunit dans une seule application l’apprentissage, la manipulation et l’évaluation des notions de réseau du programme : modèles et protocoles, adressage IP, sécurité, conception et dépannage.',
    'يجمع SMART NETWORK LAB في تطبيق واحد التعلّم والتجريب والتقييم لمفاهيم الشبكات في المقرر: النماذج والبروتوكولات وعنونة IP والأمن والتصميم والتشخيص.'),
  t('Les simulations sont pédagogiques : aucun trafic réel n’est généré et aucune donnée n’est envoyée. La progression est enregistrée localement dans le navigateur.',
    'المحاكاة تعليمية: لا حركة حقيقية ولا بيانات تُرسل. ويُحفظ التقدّم محليًا في المتصفح.'),
  t('Perspectives : ajout de VLAN et du routage inter-VLAN dans le concepteur, IPv6, et exercices supplémentaires de configuration d’équipements.',
    'آفاق: إضافة VLAN والتوجيه بين الشبكات الافتراضية في المصمّم وIPv6 وتمارين إضافية لإعداد الأجهزة.'),
];
