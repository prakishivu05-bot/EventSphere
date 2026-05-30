import { create } from 'zustand';

const TRANSLATIONS = {
  en: {
    name: 'English', flag: '🇺🇸', dir: 'ltr',
    nav: { home: 'Home', events: 'Events', search: 'Search', dashboard: 'Dashboard', login: 'Login', register: 'Register', logout: 'Logout', notifications: 'Notifications', recommendations: 'Recommendations' },
    landing: { hero: 'Discover & Experience', heroSub: 'Extraordinary Events', heroDesc: 'AI-powered event discovery for the modern world. Find conferences, concerts, and meetups tailored just for you.', search: 'Search events, artists, venues...', exploreBtn: 'Explore Events', createBtn: 'Create Event', featured: 'Featured Events', trending: 'Trending Now', aiPowered: 'AI Powered', free: 'Free', register: 'Register Now' },
    events: { title: 'All Events', create: 'Create Event', filter: 'Filter', sort: 'Sort', noEvents: 'No events found', date: 'Date', location: 'Location', capacity: 'Capacity', price: 'Price', category: 'Category' },
    auth: { login: 'Login', register: 'Register', email: 'Email', password: 'Password', name: 'Full Name', loginBtn: 'Sign In', registerBtn: 'Create Account', haveAccount: 'Already have an account?', noAccount: "Don't have an account?", forgotPassword: 'Forgot password?' },
    dashboard: { welcome: 'Welcome back', overview: 'Overview', tickets: 'My Tickets', registrations: 'My Registrations', saved: 'Saved Events', reviews: 'My Reviews', settings: 'Settings', attended: 'Events Attended', spent: 'Total Spent' },
    common: { save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', close: 'Close', loading: 'Loading...', success: 'Success!', error: 'Error', back: 'Back', next: 'Next', submit: 'Submit', viewAll: 'View All', learnMore: 'Learn More', free: 'Free', paid: 'Paid' },
  },
  es: {
    name: 'Español', flag: '🇪🇸', dir: 'ltr',
    nav: { home: 'Inicio', events: 'Eventos', search: 'Buscar', dashboard: 'Panel', login: 'Iniciar sesión', register: 'Registrarse', logout: 'Cerrar sesión', notifications: 'Notificaciones', recommendations: 'Recomendaciones' },
    landing: { hero: 'Descubre y Vive', heroSub: 'Eventos Extraordinarios', heroDesc: 'Descubrimiento de eventos con IA para el mundo moderno. Encuentra conferencias, conciertos y meetups personalizados.', search: 'Buscar eventos, artistas, lugares...', exploreBtn: 'Explorar Eventos', createBtn: 'Crear Evento', featured: 'Eventos Destacados', trending: 'Tendencia Ahora', aiPowered: 'Con IA', free: 'Gratis', register: 'Regístrate Ahora' },
    events: { title: 'Todos los Eventos', create: 'Crear Evento', filter: 'Filtrar', sort: 'Ordenar', noEvents: 'No se encontraron eventos', date: 'Fecha', location: 'Ubicación', capacity: 'Capacidad', price: 'Precio', category: 'Categoría' },
    auth: { login: 'Iniciar Sesión', register: 'Registrarse', email: 'Correo electrónico', password: 'Contraseña', name: 'Nombre Completo', loginBtn: 'Entrar', registerBtn: 'Crear Cuenta', haveAccount: '¿Ya tienes una cuenta?', noAccount: '¿No tienes una cuenta?', forgotPassword: '¿Olvidaste tu contraseña?' },
    dashboard: { welcome: 'Bienvenido de nuevo', overview: 'Resumen', tickets: 'Mis Entradas', registrations: 'Mis Registros', saved: 'Eventos Guardados', reviews: 'Mis Reseñas', settings: 'Configuración', attended: 'Eventos Asistidos', spent: 'Total Gastado' },
    common: { save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', edit: 'Editar', close: 'Cerrar', loading: 'Cargando...', success: '¡Éxito!', error: 'Error', back: 'Atrás', next: 'Siguiente', submit: 'Enviar', viewAll: 'Ver Todo', learnMore: 'Saber Más', free: 'Gratis', paid: 'De Pago' },
  },
  fr: {
    name: 'Français', flag: '🇫🇷', dir: 'ltr',
    nav: { home: 'Accueil', events: 'Événements', search: 'Rechercher', dashboard: 'Tableau de bord', login: 'Connexion', register: "S'inscrire", logout: 'Déconnexion', notifications: 'Notifications', recommendations: 'Recommandations' },
    landing: { hero: 'Découvrez & Vivez', heroSub: 'Des Événements Extraordinaires', heroDesc: "Découverte d'événements alimentée par l'IA. Trouvez des conférences, concerts et meetups adaptés à vous.", search: 'Rechercher des événements, artistes, lieux...', exploreBtn: 'Explorer les Événements', createBtn: 'Créer un Événement', featured: 'Événements en Vedette', trending: 'Tendance Maintenant', aiPowered: 'Propulsé par IA', free: 'Gratuit', register: "S'inscrire Maintenant" },
    events: { title: 'Tous les Événements', create: 'Créer un Événement', filter: 'Filtrer', sort: 'Trier', noEvents: 'Aucun événement trouvé', date: 'Date', location: 'Lieu', capacity: 'Capacité', price: 'Prix', category: 'Catégorie' },
    auth: { login: 'Connexion', register: "S'inscrire", email: 'Email', password: 'Mot de passe', name: 'Nom Complet', loginBtn: 'Se Connecter', registerBtn: 'Créer un Compte', haveAccount: 'Vous avez déjà un compte?', noAccount: "Vous n'avez pas de compte?", forgotPassword: 'Mot de passe oublié?' },
    dashboard: { welcome: 'Bon retour', overview: 'Aperçu', tickets: 'Mes Billets', registrations: 'Mes Inscriptions', saved: 'Événements Sauvegardés', reviews: 'Mes Avis', settings: 'Paramètres', attended: 'Événements Assistés', spent: 'Total Dépensé' },
    common: { save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', edit: 'Modifier', close: 'Fermer', loading: 'Chargement...', success: 'Succès!', error: 'Erreur', back: 'Retour', next: 'Suivant', submit: 'Soumettre', viewAll: 'Voir Tout', learnMore: 'En Savoir Plus', free: 'Gratuit', paid: 'Payant' },
  },
  hi: {
    name: 'हिन्दी', flag: '🇮🇳', dir: 'ltr',
    nav: { home: 'होम', events: 'इवेंट्स', search: 'खोजें', dashboard: 'डैशबोर्ड', login: 'लॉगिन', register: 'रजिस्टर', logout: 'लॉगआउट', notifications: 'सूचनाएं', recommendations: 'अनुशंसाएं' },
    landing: { hero: 'खोजें और अनुभव करें', heroSub: 'असाधारण इवेंट्स', heroDesc: 'आधुनिक दुनिया के लिए AI-संचालित इवेंट खोज। कॉन्फ्रेंस, कॉन्सर्ट और मीटअप खोजें।', search: 'इवेंट, कलाकार, स्थान खोजें...', exploreBtn: 'इवेंट्स एक्सप्लोर करें', createBtn: 'इवेंट बनाएं', featured: 'विशेष इवेंट्स', trending: 'ट्रेंडिंग', aiPowered: 'AI संचालित', free: 'मुफ्त', register: 'अभी रजिस्टर करें' },
    events: { title: 'सभी इवेंट्स', create: 'इवेंट बनाएं', filter: 'फ़िल्टर', sort: 'क्रमबद्ध', noEvents: 'कोई इवेंट नहीं मिला', date: 'तारीख', location: 'स्थान', capacity: 'क्षमता', price: 'कीमत', category: 'श्रेणी' },
    auth: { login: 'लॉगिन', register: 'रजिस्टर', email: 'ईमेल', password: 'पासवर्ड', name: 'पूरा नाम', loginBtn: 'साइन इन', registerBtn: 'खाता बनाएं', haveAccount: 'पहले से खाता है?', noAccount: 'खाता नहीं है?', forgotPassword: 'पासवर्ड भूल गए?' },
    dashboard: { welcome: 'वापस स्वागत है', overview: 'अवलोकन', tickets: 'मेरे टिकट', registrations: 'मेरे पंजीकरण', saved: 'सहेजे इवेंट्स', reviews: 'मेरी समीक्षाएं', settings: 'सेटिंग्स', attended: 'भाग लिए इवेंट्स', spent: 'कुल खर्च' },
    common: { save: 'सहेजें', cancel: 'रद्द करें', delete: 'हटाएं', edit: 'संपादित करें', close: 'बंद करें', loading: 'लोड हो रहा है...', success: 'सफलता!', error: 'त्रुटि', back: 'वापस', next: 'अगला', submit: 'जमा करें', viewAll: 'सब देखें', learnMore: 'और जानें', free: 'मुफ्त', paid: 'भुगतान' },
  },
  ar: {
    name: 'العربية', flag: '🇸🇦', dir: 'rtl',
    nav: { home: 'الرئيسية', events: 'الفعاليات', search: 'بحث', dashboard: 'لوحة التحكم', login: 'تسجيل الدخول', register: 'التسجيل', logout: 'تسجيل الخروج', notifications: 'الإشعارات', recommendations: 'التوصيات' },
    landing: { hero: 'اكتشف وعش', heroSub: 'أحداثًا استثنائية', heroDesc: 'اكتشاف الفعاليات المدعوم بالذكاء الاصطناعي. ابحث عن المؤتمرات والحفلات واللقاءات المناسبة لك.', search: 'ابحث عن فعاليات وفنانين وأماكن...', exploreBtn: 'استكشف الفعاليات', createBtn: 'إنشاء فعالية', featured: 'الفعاليات المميزة', trending: 'الأكثر رواجاً', aiPowered: 'بالذكاء الاصطناعي', free: 'مجاني', register: 'سجل الآن' },
    events: { title: 'جميع الفعاليات', create: 'إنشاء فعالية', filter: 'تصفية', sort: 'فرز', noEvents: 'لم يتم العثور على فعاليات', date: 'التاريخ', location: 'الموقع', capacity: 'السعة', price: 'السعر', category: 'الفئة' },
    auth: { login: 'تسجيل الدخول', register: 'التسجيل', email: 'البريد الإلكتروني', password: 'كلمة المرور', name: 'الاسم الكامل', loginBtn: 'دخول', registerBtn: 'إنشاء حساب', haveAccount: 'لديك حساب بالفعل؟', noAccount: 'ليس لديك حساب؟', forgotPassword: 'نسيت كلمة المرور؟' },
    dashboard: { welcome: 'مرحباً بعودتك', overview: 'نظرة عامة', tickets: 'تذاكري', registrations: 'تسجيلاتي', saved: 'الفعاليات المحفوظة', reviews: 'مراجعاتي', settings: 'الإعدادات', attended: 'الفعاليات المحضورة', spent: 'إجمالي الإنفاق' },
    common: { save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', close: 'إغلاق', loading: 'جارٍ التحميل...', success: 'نجاح!', error: 'خطأ', back: 'رجوع', next: 'التالي', submit: 'إرسال', viewAll: 'عرض الكل', learnMore: 'اعرف المزيد', free: 'مجاني', paid: 'مدفوع' },
  },
};

export const useI18nStore = create((set, get) => ({
  locale: localStorage.getItem('eventsphere_locale') || 'en',
  translations: TRANSLATIONS,

  setLocale: (locale) => {
    localStorage.setItem('eventsphere_locale', locale);
    const dir = TRANSLATIONS[locale]?.dir || 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = locale;
    set({ locale });
  },

  t: (section, key) => {
    const { locale } = get();
    return TRANSLATIONS[locale]?.[section]?.[key] || TRANSLATIONS['en']?.[section]?.[key] || key;
  },

  getLocaleInfo: () => {
    const { locale } = get();
    return { code: locale, name: TRANSLATIONS[locale]?.name, flag: TRANSLATIONS[locale]?.flag, dir: TRANSLATIONS[locale]?.dir };
  },

  getAllLocales: () => {
    return Object.entries(TRANSLATIONS).map(([code, data]) => ({ code, name: data.name, flag: data.flag }));
  },
}));
