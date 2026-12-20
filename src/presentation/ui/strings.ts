import type { AgendaKind, Locale, SectionId, SkillCategory } from '@/domain'

interface Strings {
  sections: Record<SectionId, string>
  skillCategories: Record<SkillCategory, string>
  enter: string
  skip: string
  welcome: string
  previousSection: string
  nextSection: string
  sectionNavigation: string
  close: string
  back: string
  leave: string
  language: string
  level: string
  shelfLegend: string
  resetSkills: string
  sortByCategory: string
  contactIntro: string
  noProjects: string
  openCaseStudy: string
  tabFrontend: string
  tabEngineering: string
  viewCv: string
  downloadCv: string
  notes: NotesStrings
  agenda: AgendaStrings
  actions: Record<ActionId, string>
}

interface AgendaStrings {
  upcoming: string
  none: string
  kinds: Record<AgendaKind, string>
}

interface NotesStrings {
  wallTitle: string
  intro: string
  name: string
  namePlaceholder: string
  message: string
  messagePlaceholder: string
  color: string
  submit: string
  sent: string
  empty: string
  tooLong: string
  failed: string
  loadFailed: string
  latest: string
  anonymous: string
  none: string
}

/** Things you can press in the room that are not sections. */
export type ActionId = 'light' | 'lamp' | 'deskLamp' | 'blind' | 'door' | 'drawer' | 'cat' | 'toy'

export const STRINGS: Record<Locale, Strings> = {
  ar: {
    sections: {
      home: 'الغرفة',
      projects: 'المشاريع',
      skills: 'المهارات',
      about: 'عنّي',
      experience: 'الخبرات',
      contact: 'تواصل',
      memory: 'الذكريات',
      notes: 'جدار الملاحظات',
    },
    skillCategories: {
      frontend: 'الواجهات الأمامية',
      mobile: 'تطوير تطبيقات الموبايل',
      data: 'إدارة الحالة والـ API والبيانات',
      architecture: 'المعمارية وحل المشكلات',
      programming: 'لغات البرمجة',
      tools: 'أدوات وسير العمل',
      creative: 'التصميم والويب ثلاثي الأبعاد',
    },
    enter: 'دخول',
    skip: 'تخطّي',
    welcome: 'أهلاً فيكم بغرفتي',
    previousSection: 'القسم السابق',
    nextSection: 'القسم التالي',
    sectionNavigation: 'التنقل بين الأقسام',
    close: 'إغلاق',
    back: 'رجوع للغرفة',
    leave: 'خروج',
    language: 'English',
    level: 'المستوى',
    shelfLegend: 'مهارات وتقنيات أستخدمها في تطوير الويب والتطبيقات.',
    resetSkills: 'إعادة الترتيب',
    sortByCategory: 'ترتيب حسب الصنف',
    contactIntro: 'يسعدني تواصلك معي، بأي وقت',
    noProjects: 'ما في مشاريع لسا — قريباً',
    openCaseStudy: 'شوف تفاصيل المشروع',
    tabFrontend: 'الواجهات',
    tabEngineering: 'الذكاء الاصطناعي',
    viewCv: 'عرض السيرة الذاتية',
    downloadCv: 'تنزيل السيرة الذاتية',
    agenda: {
      upcoming: 'المواعيد القادمة',
      none: 'ما في مواعيد قريبة',
      kinds: { event: 'حدث', course: 'دورة', deadline: 'تسليم', available: 'متاحة' },
    },
    notes: {
      wallTitle: 'كلمات لطيفة',
      intro: 'اكتب كلمة لطيفة عن المشاريع أو تجربة الواجهات، وشاركها على الجدار.',
      name: 'اسمك',
      namePlaceholder: 'اسم أو لقب (اختياري)',
      message: 'ملاحظتك',
      messagePlaceholder: 'شو بدك تقول؟',
      color: 'لون الورقة',
      submit: 'الصقها على الجدار',
      sent: 'علقت ملاحظتك على الجدار',
      empty: 'اكتب شي أول',
      tooLong: 'الملاحظة طويلة شوي — الحد 160 حرف',
      failed: 'ما قدرنا نلصق الملاحظة، جرّب كمان مرة',
      loadFailed: 'تعذّر تحميل الملاحظات. تحقّق من الاتصال وحاول مجدداً.',
      latest: 'آخر الملاحظات',
      anonymous: 'زائر',
      none: 'الجدار لسا فاضي — كون أول واحد يعلّق ورقة',
    },
    actions: {
      light: 'إنارة الغرفة',
      lamp: 'المصابيح',
      deskLamp: 'ضو المكتب',
      blind: 'الشيش',
      door: 'خروج',
      drawer: 'افتح الدرج',
      cat: 'القطة',
      toy: 'العبوا معها',
    },
  },
  en: {
    sections: {
      home: 'Room',
      projects: 'Projects',
      skills: 'Skills',
      about: 'About',
      experience: 'Experience',
      contact: 'Contact',
      memory: 'Memory',
      notes: 'Notes wall',
    },
    skillCategories: {
      frontend: 'Frontend Development',
      mobile: 'Mobile Development',
      data: 'State, APIs & Data',
      architecture: 'Architecture & Problem Solving',
      programming: 'Programming Languages',
      tools: 'Tools & Workflow',
      creative: 'Design & 3D',
    },
    enter: 'Enter',
    skip: 'Skip the intro',
    welcome: 'Welcome to my room',
    previousSection: 'Previous section',
    nextSection: 'Next section',
    sectionNavigation: 'Section navigation',
    close: 'Close',
    back: 'Back to the room',
    leave: 'Leave',
    language: 'العربية',
    level: 'Level',
    shelfLegend: 'Skills and technologies I use to build web and mobile applications.',
    resetSkills: 'Reset order',
    sortByCategory: 'Sort by category',
    contactIntro: "I'd love to hear from you — any time",
    noProjects: 'No projects here yet — coming soon',
    openCaseStudy: 'See the project details',
    tabFrontend: 'Frontend',
    tabEngineering: 'AI',
    viewCv: 'View CV',
    downloadCv: 'Download CV',
    agenda: {
      upcoming: 'Coming up',
      none: 'Nothing planned soon',
      kinds: { event: 'Event', course: 'Course', deadline: 'Deadline', available: 'Available' },
    },
    notes: {
      wallTitle: 'Kind words',
      intro: 'Leave a kind note about the projects or the interface experience.',
      name: 'Your name',
      namePlaceholder: 'A name or nickname (optional)',
      message: 'Your note',
      messagePlaceholder: 'What would you like to say?',
      color: 'Paper colour',
      submit: 'Stick it on the wall',
      sent: 'Pinned — your note is on the wall',
      empty: 'Write something first',
      tooLong: "That's a bit long — up to 160 characters, please",
      failed: 'Could not stick the note. Please try again.',
      loadFailed: 'Could not load notes. Check your connection and try again.',
      latest: 'Latest notes',
      anonymous: 'Visitor',
      none: 'The wall is still empty — be the first to pin a note',
    },
    actions: {
      light: 'Room lights',
      lamp: 'Lamps',
      deskLamp: 'Desk lamp',
      blind: 'Blind',
      door: 'Leave',
      drawer: 'Open the drawer',
      cat: 'Cat',
      toy: 'Play',
    },
  },
}
