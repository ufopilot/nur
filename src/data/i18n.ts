import {
  ReciterId,
  UiLang,
  VisualModeId,
  VisualThemeId,
} from '../types';

export interface UiCopy {
  // Nav & Top Bar
  navSurahs: string;
  navAppearance: string;
  navBookmarks: string;
  navExport: string;
  zenEnter: string;
  zenExit: string;

  // Stage
  loadingSurah: string;
  noVerseData: string;
  ayahLabel: string;
  versesLabel: string;
  meccan: string;
  medinan: string;

  // Player
  seekPosition: string;
  chooseReciter: string;
  prevAyah: string;
  nextAyah: string;
  play: string;
  pause: string;
  repeatAyah: string;
  bookmarkAdd: string;
  bookmarkRemove: string;
  shareLink: string;
  shareLinkTitle: string;
  mute: string;
  unmute: string;
  volume: string;

  // Surah Drawer
  surahsHeading: string;
  surahsCount: (count: number, surah: number, ayah: number) => string;
  searchPlaceholder: string;
  ayahJumpPlaceholder: string;
  ayahJumpLabel: string;
  featuredTitle: string;
  noSurahFound: string;
  close: string;
  tabs: {
    all: string;
    moods: string;
    meccan: string;
    medinan: string;
    short: string;
    medium: string;
    long: string;
  };
  moods: Record<string, { label: string; description: string }>;

  // Appearance Drawer
  appearanceHeading: string;
  uiLanguageHeading: string;
  uiLanguageDe: string;
  uiLanguageAr: string;
  visualModeHeading: string;
  visualModes: Record<VisualModeId, { label: string; desc: string }>;
  colorThemeHeading: string;
  themes: Record<VisualThemeId, string>;
  translationHeading: string;
  reciterHeading: string;
  reciterStyles: Record<ReciterId, string>;
  displayFlowHeading: string;
  toggleTranslation: string;
  toggleTransliteration: string;
  toggleWordHighlight: string;
  toggleAutoAdvance: string;
  arabicScaleLabel: string;
  reactivityLabel: string;
  shortcutsHeading: string;
  shortcutSpace: string;
  shortcutPlayPause: string;
  shortcutArrows: string;
  shortcutPrevNext: string;
  shortcutZen: string;
  shortcutSurahs: string;

  // Bookmarks Drawer
  bookmarksHeading: string;
  bookmarksCount: (count: number) => string;
  bookmarksEmptyTitle: string;
  bookmarksEmptyBody: string;
  bookmarkDeleteLabel: string;

  // Export Modal
  exportHeading: string;
  exportSubheading: string;
  formatSquare: string;
  formatPortrait: string;
  formatLandscape: string;
  withTranslation: string;
  arabicOnly: string;
  downloadPng: string;
  saved: string;
  exportFilePrefix: string;

  // Toasts
  toastAudioError: string;
  toastAudioUnavailable: string;
  toastBookmarkRemoved: string;
  toastBookmarkSaved: string;
  toastLinkCopied: string;
  toastCopyFallback: string;
}

export const UI_COPY: Record<UiLang, UiCopy> = {
  de: {
    navSurahs: 'Suren',
    navAppearance: 'Darstellung',
    navBookmarks: 'Lesezeichen',
    navExport: 'Export',
    zenEnter: 'Ruhe-Modus',
    zenExit: 'Ruhe beenden',

    loadingSurah: 'Sure wird geladen…',
    noVerseData: 'Keine Versdaten verfügbar.',
    ayahLabel: 'Vers',
    versesLabel: 'Verse',
    meccan: 'Mekkanisch',
    medinan: 'Medinensisch',

    seekPosition: 'Wiedergabeposition',
    chooseReciter: 'Rezitator wählen',
    prevAyah: 'Vorheriger Vers',
    nextAyah: 'Nächster Vers',
    play: 'Abspielen',
    pause: 'Pause',
    repeatAyah: 'Vers wiederholen',
    bookmarkAdd: 'Vers merken',
    bookmarkRemove: 'Lesezeichen entfernen',
    shareLink: 'Link teilen',
    shareLinkTitle: 'Link zu diesem Vers kopieren',
    mute: 'Stummschalten',
    unmute: 'Ton aktivieren',
    volume: 'Lautstärke',

    surahsHeading: 'Suren & Themen',
    surahsCount: (count, surah, ayah) => `${count} Suren · Aktuell ${surah}:${ayah}`,
    searchPlaceholder: 'Sure suchen (Name, Nummer, Bedeutung)…',
    ayahJumpPlaceholder: 'Vers',
    ayahJumpLabel: 'Direkt zu Vers springen',
    featuredTitle: 'Beliebte Rezitationen',
    noSurahFound: 'Keine passende Sure gefunden.',
    close: 'Schließen',
    tabs: {
      all: 'Alle',
      moods: 'Themen',
      meccan: 'Mekkanisch',
      medinan: 'Medinensisch',
      short: 'Kurz',
      medium: 'Mittel',
      long: 'Lang',
    },
    moods: {
      calm: {
        label: 'Trost & Ruhe',
        description: 'Versichernde Suren für stille Momente und Zuversicht',
      },
      gratitude: {
        label: 'Barmherzigkeit & Dank',
        description: 'Lobpreis, Schöpfungsordnung und Güte',
      },
      night: {
        label: 'Abend & Einkehr',
        description: 'Tiefe Kontemplation vor dem Schlafen',
      },
      protection: {
        label: 'Schutz & Klarheit',
        description: 'Kurze klassische Rezitationen für jeden Tag',
      },
      wonder: {
        label: 'Licht & Schöpfung',
        description: 'Kosmische Bildsprache und innere Erkenntnis',
      },
    },

    appearanceHeading: 'Darstellung',
    uiLanguageHeading: 'App-Sprache',
    uiLanguageDe: 'Deutsch',
    uiLanguageAr: 'العربية',
    visualModeHeading: 'Visueller Modus',
    visualModes: {
      aurora: { label: 'Aurora', desc: 'Atmende Lichtwellen' },
      geometry: { label: 'Geometrie', desc: 'Islamische Sternmuster' },
      minimal: { label: 'Minimal', desc: 'Stille & Typografie' },
    },
    colorThemeHeading: 'Farbschema',
    themes: {
      emerald: 'Smaragd',
      sapphire: 'Saphir',
      amber: 'Bernstein',
      silver: 'Schiefer',
    },
    translationHeading: 'Übersetzung',
    reciterHeading: 'Rezitator',
    reciterStyles: {
      alafasy: 'Murattal',
      ghamdi: 'Melodisch',
      husary: 'Klassisch',
      husarymujawwad: 'Mujawwad',
      abdulbasit: 'Murattal',
      minshawi: 'Melodisch',
      sudais: 'Mekka',
      shuraym: 'Mekka',
      muaiqly: 'Mekka',
      shaatree: 'Ruhig',
      ajamy: 'Melodisch',
      rifai: 'Gefühlvoll',
      hudhaify: 'Medina',
      ayyoub: 'Medina',
      basfar: 'Murattal',
    },
    displayFlowHeading: 'Anzeige & Fluss',
    toggleTranslation: 'Übersetzung anzeigen',
    toggleTransliteration: 'Transliteration anzeigen',
    toggleWordHighlight: 'Wort-für-Wort-Highlight',
    toggleAutoAdvance: 'Automatisch zum nächsten Vers',
    arabicScaleLabel: 'Arabische Schriftgröße',
    reactivityLabel: 'Audio-Reaktivität',
    shortcutsHeading: 'Tastaturkürzel',
    shortcutSpace: 'Leertaste',
    shortcutPlayPause: 'Play / Pause',
    shortcutArrows: '← / →',
    shortcutPrevNext: 'Vor / Zurück',
    shortcutZen: 'Ruhe-Modus',
    shortcutSurahs: 'Suren-Liste',

    bookmarksHeading: 'Lesezeichen',
    bookmarksCount: (count) =>
      `${count} ${count === 1 ? 'Vers' : 'Verse'} lokal gespeichert`,
    bookmarksEmptyTitle: 'Noch keine Verse gemerkt',
    bookmarksEmptyBody:
      'Klicke in der Wiedergabeleiste auf das Lesezeichen-Symbol, um Verse im Browser zu speichern.',
    bookmarkDeleteLabel: 'Lesezeichen löschen',

    exportHeading: 'Ayah-Karte exportieren',
    exportSubheading: 'Direkt im Browser als hochauflösendes PNG erstellt',
    formatSquare: 'Quadrat',
    formatPortrait: 'Story',
    formatLandscape: 'Querformat',
    withTranslation: 'Mit Übersetzung',
    arabicOnly: 'Nur Arabisch',
    downloadPng: 'PNG herunterladen',
    saved: 'Gespeichert',
    exportFilePrefix: 'attanzil-sure',

    toastAudioError: 'Audio konnte nicht geladen werden.',
    toastAudioUnavailable: 'Audio-Wiedergabe nicht möglich.',
    toastBookmarkRemoved: 'Lesezeichen entfernt',
    toastBookmarkSaved: 'Vers gespeichert',
    toastLinkCopied: 'Link kopiert',
    toastCopyFallback: 'URL in der Adressleiste kopieren',
  },

  ar: {
    navSurahs: 'السور',
    navAppearance: 'المظهر',
    navBookmarks: 'العلامات',
    navExport: 'تصدير',
    zenEnter: 'وضع السكينة',
    zenExit: 'إنهاء السكينة',

    loadingSurah: 'جارٍ تحميل السورة…',
    noVerseData: 'لا توجد بيانات للآية حالياً.',
    ayahLabel: 'آية',
    versesLabel: 'آيات',
    meccan: 'مكية',
    medinan: 'مدنية',

    seekPosition: 'موضع التشغيل',
    chooseReciter: 'اختيار القارئ',
    prevAyah: 'الآية السابقة',
    nextAyah: 'الآية التالية',
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    repeatAyah: 'تكرار الآية',
    bookmarkAdd: 'حفظ الآية',
    bookmarkRemove: 'إزالة العلامة',
    shareLink: 'مشاركة الرابط',
    shareLinkTitle: 'نسخ رابط هذه الآية',
    mute: 'كتم الصوت',
    unmute: 'تفعيل الصوت',
    volume: 'مستوى الصوت',

    surahsHeading: 'السور والموضوعات',
    surahsCount: (count, surah, ayah) => `${count} سورة · الحالي ${surah}:${ayah}`,
    searchPlaceholder: 'ابحث عن سورة (الاسم أو الرقم)…',
    ayahJumpPlaceholder: 'آية',
    ayahJumpLabel: 'الانتقال مباشرة إلى آية',
    featuredTitle: 'تلاوات مختارة',
    noSurahFound: 'لم يتم العثور على سورة مطابقة.',
    close: 'إغلاق',
    tabs: {
      all: 'الكل',
      moods: 'موضوعات',
      meccan: 'مكية',
      medinan: 'مدنية',
      short: 'قصيرة',
      medium: 'متوسطة',
      long: 'طويلة',
    },
    moods: {
      calm: {
        label: 'طمأنينة وسكينة',
        description: 'سور باعثة على الأمل والهدوء في أوقات السكون',
      },
      gratitude: {
        label: 'الرحمة والشكر',
        description: 'تأملات في النعم وإتقان الخلق',
      },
      night: {
        label: 'تلاوات المساء',
        description: 'سور للتدبر الهادئ قبل النوم',
      },
      protection: {
        label: 'التحصين والوضوح',
        description: 'سور قصيرة جامعة للذكر اليومي',
      },
      wonder: {
        label: 'النور والكون',
        description: 'آيات الإشراق الكوني والبصيرة الداخلية',
      },
    },

    appearanceHeading: 'المظهر',
    uiLanguageHeading: 'لغة الواجهة',
    uiLanguageDe: 'Deutsch',
    uiLanguageAr: 'العربية',
    visualModeHeading: 'النمط البصري',
    visualModes: {
      aurora: { label: 'شفق', desc: 'موجات ضوئية تتنفس مع الصوت' },
      geometry: { label: 'زخرفة', desc: 'هندسة إسلامية نجمية' },
      minimal: { label: 'بسيط', desc: 'سكون تام وتركيز على الخط' },
    },
    colorThemeHeading: 'لوحة الألوان',
    themes: {
      emerald: 'زمرد',
      sapphire: 'ياقوت أزرق',
      amber: 'كهرمان',
      silver: 'فضي',
    },
    translationHeading: 'الترجمة',
    reciterHeading: 'القارئ',
    reciterStyles: {
      alafasy: 'مرتل',
      ghamdi: 'شجي',
      husary: 'كلاسيكي',
      husarymujawwad: 'مجود',
      abdulbasit: 'مرتل',
      minshawi: 'مرتل هادئ',
      sudais: 'الحرم المكي',
      shuraym: 'الحرم المكي',
      muaiqly: 'الحرم المكي',
      shaatree: 'هادئ',
      ajamy: 'شجي',
      rifai: 'خاشع',
      hudhaify: 'المسجد النبوي',
      ayyoub: 'المسجد النبوي',
      basfar: 'مرتل',
    },
    displayFlowHeading: 'العرض والتلاوة',
    toggleTranslation: 'إظهار الترجمة',
    toggleTransliteration: 'إظهار النطق اللاتيني',
    toggleWordHighlight: 'تمييز الكلمة الحالية',
    toggleAutoAdvance: 'الانتقال التلقائي للآية التالية',
    arabicScaleLabel: 'حجم الخط العربي',
    reactivityLabel: 'تفاعل الإضاءة مع الصوت',
    shortcutsHeading: 'اختصارات لوحة المفاتيح',
    shortcutSpace: 'مسافة',
    shortcutPlayPause: 'تشغيل / إيقاف',
    shortcutArrows: '← / →',
    shortcutPrevNext: 'السابق / التالي',
    shortcutZen: 'وضع السكينة',
    shortcutSurahs: 'قائمة السور',

    bookmarksHeading: 'العلامات المرجعية',
    bookmarksCount: (count) =>
      count === 1 ? 'آية واحدة محفوظة محلياً' : `${count} آيات محفوظة محلياً`,
    bookmarksEmptyTitle: 'لا توجد آيات محفوظة بعد',
    bookmarksEmptyBody:
      'اضغط على أيقونة العلامة في شريط التشغيل لحفظ الآيات داخل المتصفح.',
    bookmarkDeleteLabel: 'حذف العلامة',

    exportHeading: 'تصدير بطاقة الآية',
    exportSubheading: 'تُنشأ الصورة عالية الدقة مباشرة في المتصفح بصيغة PNG',
    formatSquare: 'مربع',
    formatPortrait: 'قصة',
    formatLandscape: 'أفقي',
    withTranslation: 'مع الترجمة',
    arabicOnly: 'النص العربي فقط',
    downloadPng: 'تنزيل PNG',
    saved: 'تم الحفظ',
    exportFilePrefix: 'attanzil-surah',

    toastAudioError: 'تعذر تحميل التلاوة الصوتية.',
    toastAudioUnavailable: 'التشغيل الصوتي غير متاح حالياً.',
    toastBookmarkRemoved: 'تمت إزالة العلامة',
    toastBookmarkSaved: 'تم حفظ الآية',
    toastLinkCopied: 'تم نسخ الرابط',
    toastCopyFallback: 'انسخ الرابط من شريط العنوان',
  },

  en: {
    navSurahs: 'Surahs',
    navAppearance: 'Display',
    navBookmarks: 'Bookmarks',
    navExport: 'Export',
    zenEnter: 'Calm Mode',
    zenExit: 'Exit Calm',

    loadingSurah: 'Loading surah…',
    noVerseData: 'No verse data available.',
    ayahLabel: 'Verse',
    versesLabel: 'verses',
    meccan: 'Meccan',
    medinan: 'Medinan',

    seekPosition: 'Playback position',
    chooseReciter: 'Select reciter',
    prevAyah: 'Previous verse',
    nextAyah: 'Next verse',
    play: 'Play',
    pause: 'Pause',
    repeatAyah: 'Repeat verse',
    bookmarkAdd: 'Bookmark verse',
    bookmarkRemove: 'Remove bookmark',
    shareLink: 'Share link',
    shareLinkTitle: 'Copy link to this verse',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',

    surahsHeading: 'Surahs & Themes',
    surahsCount: (count, surah, ayah) => `${count} surahs · Current ${surah}:${ayah}`,
    searchPlaceholder: 'Search surah (name, number, meaning)…',
    ayahJumpPlaceholder: 'Verse',
    ayahJumpLabel: 'Jump directly to verse',
    featuredTitle: 'Featured Recitations',
    noSurahFound: 'No matching surah found.',
    close: 'Close',
    tabs: {
      all: 'All',
      moods: 'Themes',
      meccan: 'Meccan',
      medinan: 'Medinan',
      short: 'Short',
      medium: 'Medium',
      long: 'Long',
    },
    moods: {
      calm: {
        label: 'Solace & Calm',
        description: 'Reassuring surahs for quiet reflection and peace',
      },
      gratitude: {
        label: 'Mercy & Gratitude',
        description: 'Praise, creation, and enduring compassion',
      },
      night: {
        label: 'Evening & Stillness',
        description: 'Deep contemplation before rest',
      },
      protection: {
        label: 'Protection & Clarity',
        description: 'Short timeless recitations for daily grounding',
      },
      wonder: {
        label: 'Light & Creation',
        description: 'Cosmic imagery and inner insight',
      },
    },

    appearanceHeading: 'Display',
    uiLanguageHeading: 'App Language',
    uiLanguageDe: 'Deutsch',
    uiLanguageAr: 'العربية',
    visualModeHeading: 'Visual Mode',
    visualModes: {
      aurora: { label: 'Aurora', desc: 'Breathing light waves' },
      geometry: { label: 'Geometry', desc: 'Islamic star patterns' },
      minimal: { label: 'Minimal', desc: 'Stillness & typography' },
    },
    colorThemeHeading: 'Color Theme',
    themes: {
      emerald: 'Emerald',
      sapphire: 'Sapphire',
      amber: 'Amber',
      silver: 'Slate',
    },
    translationHeading: 'Translation',
    reciterHeading: 'Reciter',
    reciterStyles: {
      alafasy: 'Murattal',
      ghamdi: 'Melodic',
      husary: 'Classic',
      husarymujawwad: 'Mujawwad',
      abdulbasit: 'Murattal',
      minshawi: 'Melodic',
      sudais: 'Makkah',
      shuraym: 'Makkah',
      muaiqly: 'Makkah',
      shaatree: 'Calm',
      ajamy: 'Melodic',
      rifai: 'Soulful',
      hudhaify: 'Madinah',
      ayyoub: 'Madinah',
      basfar: 'Murattal',
    },
    displayFlowHeading: 'Display & Flow',
    toggleTranslation: 'Show translation',
    toggleTransliteration: 'Show transliteration',
    toggleWordHighlight: 'Word-by-word highlight',
    toggleAutoAdvance: 'Auto-advance to next verse',
    arabicScaleLabel: 'Arabic font size',
    reactivityLabel: 'Audio reactivity',
    shortcutsHeading: 'Keyboard Shortcuts',
    shortcutSpace: 'Space',
    shortcutPlayPause: 'Play / Pause',
    shortcutArrows: '← / →',
    shortcutPrevNext: 'Prev / Next',
    shortcutZen: 'Calm Mode',
    shortcutSurahs: 'Surah list',

    bookmarksHeading: 'Bookmarks',
    bookmarksCount: (count) =>
      `${count} ${count === 1 ? 'verse' : 'verses'} saved locally`,
    bookmarksEmptyTitle: 'No bookmarked verses yet',
    bookmarksEmptyBody:
      'Click the bookmark icon in the player bar to save verses in your browser.',
    bookmarkDeleteLabel: 'Delete bookmark',

    exportHeading: 'Export Ayah Card',
    exportSubheading: 'Rendered locally in your browser as high-resolution PNG',
    formatSquare: 'Square',
    formatPortrait: 'Story',
    formatLandscape: 'Landscape',
    withTranslation: 'With translation',
    arabicOnly: 'Arabic only',
    downloadPng: 'Download PNG',
    saved: 'Saved',
    exportFilePrefix: 'attanzil-surah',

    toastAudioError: 'Audio could not be loaded.',
    toastAudioUnavailable: 'Audio playback unavailable.',
    toastBookmarkRemoved: 'Bookmark removed',
    toastBookmarkSaved: 'Verse bookmarked',
    toastLinkCopied: 'Link copied',
    toastCopyFallback: 'Copy the URL from your address bar',
  },

  fr: {
    navSurahs: 'Sourates',
    navAppearance: 'Apparence',
    navBookmarks: 'Favoris',
    navExport: 'Exporter',
    zenEnter: 'Mode Calme',
    zenExit: 'Quitter Calme',

    loadingSurah: 'Chargement de la sourate…',
    noVerseData: 'Aucune donnée de verset disponible.',
    ayahLabel: 'Verset',
    versesLabel: 'versets',
    meccan: 'Mecquoise',
    medinan: 'Médinoise',

    seekPosition: 'Position de lecture',
    chooseReciter: 'Choisir un récitateur',
    prevAyah: 'Verset précédent',
    nextAyah: 'Verset suivant',
    play: 'Lecture',
    pause: 'Pause',
    repeatAyah: 'Répéter le verset',
    bookmarkAdd: 'Ajouter aux favoris',
    bookmarkRemove: 'Retirer des favoris',
    shareLink: 'Partager le lien',
    shareLinkTitle: 'Copier le lien vers ce verset',
    mute: 'Couper le son',
    unmute: 'Activer le son',
    volume: 'Volume',

    surahsHeading: 'Sourates & Thèmes',
    surahsCount: (count, surah, ayah) => `${count} sourates · Actuel ${surah}:${ayah}`,
    searchPlaceholder: 'Rechercher une sourate (nom, numéro)…',
    ayahJumpPlaceholder: 'Verset',
    ayahJumpLabel: 'Aller directement au verset',
    featuredTitle: 'Récitations populaires',
    noSurahFound: 'Aucune sourate correspondante.',
    close: 'Fermer',
    tabs: {
      all: 'Toutes',
      moods: 'Thèmes',
      meccan: 'Mecquoise',
      medinan: 'Médinoise',
      short: 'Courte',
      medium: 'Moyenne',
      long: 'Longue',
    },
    moods: {
      calm: {
        label: 'Apaisement & Calme',
        description: 'Sourates réconfortantes pour les moments de sérénité',
      },
      gratitude: {
        label: 'Miséricorde & Gratitude',
        description: 'Louange, harmonie de la création et bonté',
      },
      night: {
        label: 'Soir & Recueillement',
        description: 'Contemplation profonde avant le repos',
      },
      protection: {
        label: 'Protection & Clarté',
        description: 'Courtes récitations classiques pour chaque jour',
      },
      wonder: {
        label: 'Lumière & Création',
        description: 'Images cosmiques et discernement intérieur',
      },
    },

    appearanceHeading: 'Apparence',
    uiLanguageHeading: 'Langue de l’interface',
    uiLanguageDe: 'Deutsch',
    uiLanguageAr: 'العربية',
    visualModeHeading: 'Mode visuel',
    visualModes: {
      aurora: { label: 'Aurore', desc: 'Ondes lumineuses mouvantes' },
      geometry: { label: 'Géométrie', desc: 'Rosaces géométriques islamiques' },
      minimal: { label: 'Minimal', desc: 'Silence & typographie' },
    },
    colorThemeHeading: 'Thème de couleur',
    themes: {
      emerald: 'Émeraude',
      sapphire: 'Saphir',
      amber: 'Ambre',
      silver: 'Ardoise',
    },
    translationHeading: 'Traduction',
    reciterHeading: 'Récitateur',
    reciterStyles: {
      alafasy: 'Murattal',
      ghamdi: 'Mélodique',
      husary: 'Classique',
      husarymujawwad: 'Mujawwad',
      abdulbasit: 'Murattal',
      minshawi: 'Mélodique',
      sudais: 'La Mecque',
      shuraym: 'La Mecque',
      muaiqly: 'La Mecque',
      shaatree: 'Apaisant',
      ajamy: 'Mélodique',
      rifai: 'Émouvant',
      hudhaify: 'Médine',
      ayyoub: 'Médine',
      basfar: 'Murattal',
    },
    displayFlowHeading: 'Affichage & Lecture',
    toggleTranslation: 'Afficher la traduction',
    toggleTransliteration: 'Afficher la translittération',
    toggleWordHighlight: 'Surlignage mot à mot',
    toggleAutoAdvance: 'Passer au verset suivant automatiquement',
    arabicScaleLabel: 'Taille du texte arabe',
    reactivityLabel: 'Réactivité audio',
    shortcutsHeading: 'Raccourcis clavier',
    shortcutSpace: 'Espace',
    shortcutPlayPause: 'Lecture / Pause',
    shortcutArrows: '← / →',
    shortcutPrevNext: 'Précédent / Suivant',
    shortcutZen: 'Mode Calme',
    shortcutSurahs: 'Liste des sourates',

    bookmarksHeading: 'Favoris',
    bookmarksCount: (count) =>
      `${count} ${count === 1 ? 'verset enregistré' : 'versets enregistrés'} localement`,
    bookmarksEmptyTitle: 'Aucun verset enregistré',
    bookmarksEmptyBody:
      'Cliquez sur l’icône favori dans le lecteur pour sauvegarder des versets dans votre navigateur.',
    bookmarkDeleteLabel: 'Supprimer le favori',

    exportHeading: 'Exporter la carte du verset',
    exportSubheading: 'Générée directement dans le navigateur en PNG haute résolution',
    formatSquare: 'Carré',
    formatPortrait: 'Story',
    formatLandscape: 'Paysage',
    withTranslation: 'Avec traduction',
    arabicOnly: 'Arabe uniquement',
    downloadPng: 'Télécharger PNG',
    saved: 'Enregistré',
    exportFilePrefix: 'attanzil-sourate',

    toastAudioError: 'Impossible de charger l’audio.',
    toastAudioUnavailable: 'Lecture audio indisponible.',
    toastBookmarkRemoved: 'Favori retiré',
    toastBookmarkSaved: 'Verset enregistré',
    toastLinkCopied: 'Lien copié',
    toastCopyFallback: 'Copiez l’URL depuis la barre d’adresse',
  },

  es: {
    navSurahs: 'Suras',
    navAppearance: 'Apariencia',
    navBookmarks: 'Marcadores',
    navExport: 'Exportar',
    zenEnter: 'Modo Calma',
    zenExit: 'Salir de Calma',

    loadingSurah: 'Cargando sura…',
    noVerseData: 'No hay datos del verso disponibles.',
    ayahLabel: 'Aleya',
    versesLabel: 'aleyas',
    meccan: 'Mecana',
    medinan: 'Medinense',

    seekPosition: 'Posición de reproducción',
    chooseReciter: 'Elegir recitador',
    prevAyah: 'Verso anterior',
    nextAyah: 'Siguiente verso',
    play: 'Reproducir',
    pause: 'Pausa',
    repeatAyah: 'Repetir verso',
    bookmarkAdd: 'Guardar verso',
    bookmarkRemove: 'Quitar marcador',
    shareLink: 'Compartir enlace',
    shareLinkTitle: 'Copiar enlace a este verso',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    volume: 'Volumen',

    surahsHeading: 'Suras y Temas',
    surahsCount: (count, surah, ayah) => `${count} suras · Actual ${surah}:${ayah}`,
    searchPlaceholder: 'Buscar sura (nombre, número)…',
    ayahJumpPlaceholder: 'Aleya',
    ayahJumpLabel: 'Ir directamente a la aleya',
    featuredTitle: 'Recitaciones destacadas',
    noSurahFound: 'No se encontró ninguna sura.',
    close: 'Cerrar',
    tabs: {
      all: 'Todas',
      moods: 'Temas',
      meccan: 'Mecana',
      medinan: 'Medinense',
      short: 'Corta',
      medium: 'Media',
      long: 'Larga',
    },
    moods: {
      calm: {
        label: 'Consuelo y Calma',
        description: 'Suras reconfortantes para momentos de serenidad',
      },
      gratitude: {
        label: 'Misericordia y Gratitud',
        description: 'Alabanza, armonía de la creación y bondad',
      },
      night: {
        label: 'Noche y Recogimiento',
        description: 'Contemplación profunda antes del descanso',
      },
      protection: {
        label: 'Protección y Claridad',
        description: 'Recitaciones breves y clásicas para cada día',
      },
      wonder: {
        label: 'Luz y Creación',
        description: 'Imágenes cósmicas y reflexión interior',
      },
    },

    appearanceHeading: 'Apariencia',
    uiLanguageHeading: 'Idioma de la app',
    uiLanguageDe: 'Deutsch',
    uiLanguageAr: 'العربية',
    visualModeHeading: 'Modo visual',
    visualModes: {
      aurora: { label: 'Aurora', desc: 'Ondas de luz que respiran' },
      geometry: { label: 'Geometría', desc: 'Patrones estelares islámicos' },
      minimal: { label: 'Minimal', desc: 'Silencio y tipografía' },
    },
    colorThemeHeading: 'Tema de color',
    themes: {
      emerald: 'Esmeralda',
      sapphire: 'Zafiro',
      amber: 'Ámbar',
      silver: 'Pizarra',
    },
    translationHeading: 'Traducción',
    reciterHeading: 'Recitador',
    reciterStyles: {
      alafasy: 'Murattal',
      ghamdi: 'Melódico',
      husary: 'Clásico',
      husarymujawwad: 'Mujawwad',
      abdulbasit: 'Murattal',
      minshawi: 'Melódico',
      sudais: 'La Meca',
      shuraym: 'La Meca',
      muaiqly: 'La Meca',
      shaatree: 'Sereno',
      ajamy: 'Melódico',
      rifai: 'Emotivo',
      hudhaify: 'Medina',
      ayyoub: 'Medina',
      basfar: 'Murattal',
    },
    displayFlowHeading: 'Visualización y flujo',
    toggleTranslation: 'Mostrar traducción',
    toggleTransliteration: 'Mostrar transliteración',
    toggleWordHighlight: 'Resaltado palabra por palabra',
    toggleAutoAdvance: 'Avanzar automáticamente al siguiente verso',
    arabicScaleLabel: 'Tamaño de fuente árabe',
    reactivityLabel: 'Reactividad de audio',
    shortcutsHeading: 'Atajos de teclado',
    shortcutSpace: 'Espacio',
    shortcutPlayPause: 'Reproducir / Pausa',
    shortcutArrows: '← / →',
    shortcutPrevNext: 'Anterior / Siguiente',
    shortcutZen: 'Modo Calma',
    shortcutSurahs: 'Lista de suras',

    bookmarksHeading: 'Marcadores',
    bookmarksCount: (count) =>
      `${count} ${count === 1 ? 'verso guardado' : 'versos guardados'} localmente`,
    bookmarksEmptyTitle: 'Aún no hay versos guardados',
    bookmarksEmptyBody:
      'Haz clic en el icono de marcador en la barra de reproducción para guardar versos en tu navegador.',
    bookmarkDeleteLabel: 'Eliminar marcador',

    exportHeading: 'Exportar tarjeta del verso',
    exportSubheading: 'Creada directamente en tu navegador como PNG de alta resolución',
    formatSquare: 'Cuadrado',
    formatPortrait: 'Historia',
    formatLandscape: 'Horizontal',
    withTranslation: 'Con traducción',
    arabicOnly: 'Solo árabe',
    downloadPng: 'Descargar PNG',
    saved: 'Guardado',
    exportFilePrefix: 'attanzil-sura',

    toastAudioError: 'No se pudo cargar el audio.',
    toastAudioUnavailable: 'Reproducción de audio no disponible.',
    toastBookmarkRemoved: 'Marcador eliminado',
    toastBookmarkSaved: 'Verso guardado',
    toastLinkCopied: 'Enlace copiado',
    toastCopyFallback: 'Copia la URL desde la barra de direcciones',
  },
};

export const ARABIC_RECITER_NAMES: Record<ReciterId, string> = {
  alafasy: 'مشاري العفاسي',
  ghamdi: 'سعد الغامدي',
  husary: 'محمود خليل الحصري',
  husarymujawwad: 'محمود الحصري (المجود)',
  abdulbasit: 'عبد الباسط عبد الصمد',
  minshawi: 'محمد صديق المنشاوي',
  sudais: 'عبد الرحمن السديس',
  shuraym: 'سعود الشريم',
  muaiqly: 'ماهر المعيقلي',
  shaatree: 'أبو بكر الشاطري',
  ajamy: 'أحمد العجمي',
  rifai: 'هاني الرفاعي',
  hudhaify: 'علي الحذيفي',
  ayyoub: 'محمد أيوب',
  basfar: 'عبد الله بصفر',
};
