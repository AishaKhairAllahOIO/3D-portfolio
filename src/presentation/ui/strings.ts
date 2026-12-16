import type { AgendaKind, Locale, SectionId, SkillCategory } from '@/domain'

interface Strings {
  sections: Record<SectionId, string>
  skillCategories: Record<SkillCategory, string>
  enter: string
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
  contactIntro: string
  noProjects: string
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
      three: 'ثلاثي الأبعاد',
      design: 'التصميم',
      tools: 'أدوات',
    },
    enter: 'دخول',
    welcome: 'أهلاً فيكم بغرفتي',
    previousSection: 'القسم السابق',
    nextSection: 'القسم التالي',
    sectionNavigation: 'التنقل بين الأقسام',
    close: 'إغلاق',
    back: 'رجوع للغرفة',
    leave: 'خروج',
    language: 'English',
    level: 'المستوى',
    shelfLegend: 'كل كتاب يمثّل مهارة مذكورة في السيرة الذاتية',
    contactIntro: 'يسعدني تواصلكم معي',
    noProjects: 'لا يوجد مشاريع بعد',
    viewCv: 'عرض السيرة الذاتية',
    downloadCv: 'تحميل السيرة الذاتية',
    agenda: {
      upcoming: 'المواعيد القادمة',
      none: 'ما في مواعيد قريبة',
      kinds: { event: 'حدث', course: 'دورة', deadline: 'تسليم', available: 'متاحة' },
    },
    notes: {
      wallTitle: 'كلمات طيبة',
      intro: 'اكتب كلمة لطيفة عن المشاريع أو تجربة الواجهات، وشاركها على الجدار.',
      name: 'اسمك',
      namePlaceholder: 'اسم أو لقب (اختياري)',
      message: 'ملاحظتك',
      messagePlaceholder: 'شو بدك تقول؟',
      color: 'لون الورقة',
      submit: 'الصقها على الجدار',
      sent: 'انلصقت ملاحظتك على الجدار',
      empty: 'اكتب شي أول',
      tooLong: 'الملاحظة طويلة شوي',
      latest: 'آخر الملاحظات',
      anonymous: 'زائر',
      none: 'الجدار فاضي، كون أول واحد',
    },
    actions: {
      light: 'إنارة الغرفة',
      lamp: 'المصابيح',
      deskLamp: 'ضو المكتب',
      blind: 'الشيش',
      door: 'خروج',
      drawer: 'الدرج',
      cat: 'القطة',
      toy: 'العبي معها',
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
      frontend: 'Frontend',
      three: '3D & Creative',
      design: 'Design',
      tools: 'Tools',
    },
    enter: 'Enter',
    welcome: 'Welcome to my room',
    previousSection: 'Previous section',
    nextSection: 'Next section',
    sectionNavigation: 'Section navigation',
    close: 'Close',
    back: 'Back to the room',
    leave: 'Leave',
    language: 'العربية',
    level: 'Level',
    shelfLegend: 'Each book represents a skill listed on the CV.',
    contactIntro: "I'd love to hear from you",
    noProjects: 'No projects yet',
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
      sent: 'Your note is on the wall',
      empty: 'Write something first',
      tooLong: 'That note is a bit long',
      latest: 'Latest notes',
      anonymous: 'Visitor',
      none: 'The wall is empty. Be the first.',
    },
    actions: {
      light: 'Room lights',
      lamp: 'Lamps',
      deskLamp: 'Desk lamp',
      blind: 'Blind',
      door: 'Leave',
      drawer: 'Drawer',
      cat: 'Cat',
      toy: 'Play',
    },
  },
}
