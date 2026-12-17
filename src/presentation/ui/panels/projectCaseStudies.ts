import type { LocalizedText } from '@/domain'

export interface ProjectCaseStudy {
  context: LocalizedText
  approach: LocalizedText
  features: readonly LocalizedText[]
  folder?: string
  galleryLimit?: number
  galleryImages?: readonly string[]
  demoUrl?: string
  video?: string
  requirementsPdf?: string
}

export const PROJECT_CASE_STUDIES: Readonly<Record<string, ProjectCaseStudy>> = {
  'school-management': {
    context: {
      ar: 'تجمع إدارة المدرسة اليومية بين أدوار متعددة وعمليات أكاديمية وإدارية ومالية. يركّز المشروع على تنظيم هذه المهام في واجهة واحدة، مع مراعاة اختلاف صلاحيات المستخدمين.',
      en: 'Day-to-day school administration spans multiple roles and academic, operational, and financial workflows. This project brings those tasks into one interface while accounting for different user permissions.',
    },
    approach: {
      ar: 'واجهة أمامية مبنية بـ React وTypeScript، منظّمة حسب الميزات ومتكاملة مع Laravel REST API منفصل. هذا المستودع للواجهة الأمامية فقط، وتحتاج الصفحات المعتمدة على البيانات إلى تشغيل الـAPI.',
      en: 'A React and TypeScript frontend organized by feature and integrated with a separate Laravel REST API. This repository contains the frontend only; data-driven pages require the API to be running.',
    },
    features: [
      {
        ar: 'المستخدمون والصلاحيات: إدارة المسؤولين والطلاب والمعلمين والمشرفين والسكرتارية والمرشدين وموظفي الخدمات، مع صفحات التسجيل والتعديل والاستيراد للفئات المدعومة.',
        en: 'Users and permissions: manage administrators, students, teachers, supervisors, secretaries, counselors, and service staff, with registration, editing, and import pages for supported categories.',
      },
      {
        ar: 'الشؤون الأكاديمية: الصفوف والشعب والمواد والروابط بينها، مكوّنات التقييم، أعباء المعلمين، الفترات الزمنية، ونظرة عامة على المنهاج.',
        en: 'Academics: grades, classrooms, subjects and their links, assessment components, teacher workloads, time slots, and a curriculum overview.',
      },
      {
        ar: 'الحضور والجداول والنتائج: حضور الطلاب والموظفين وسجل الحضور وطلبات الإجازة، إضافة إلى جداول الصفوف والامتحانات وإدارة العلامات.',
        en: 'Attendance, scheduling, and marks: student and staff attendance, attendance history and leave requests, class and exam schedules, and marks management.',
      },
      {
        ar: 'العمليات الإدارية: الحسابات المالية والرواتب، الإعلانات والتنبيهات والأنشطة، التقارير والبطاقات، الإعدادات، إدارة المحتوى، والملف الشخصي.',
        en: 'Administrative workflows: student accounts and staff payroll, announcements, alerts and activities, reports and report cards, settings, content management, and user profiles.',
      },
      {
        ar: 'تجربة الاستخدام والتكامل: واجهة عربية وإنجليزية باتجاهي RTL وLTR، مصادقة OTP، حراسة للمسارات، طلبات API مع Bearer token، ومركز إشعارات مع دعم Firebase عند الإعداد.',
        en: 'Experience and integrations: Arabic and English with RTL/LTR layouts, OTP authentication, route guards, API requests using a Bearer token, and a notification center with Firebase support when configured.',
      },
    ],
    folder: 'school-management',
    galleryLimit: 10,
    requirementsPdf: 'requirements.pdf',
  },
  'kanz-tools': {
    folder: 'kanz-tools',
    video: 'kanzdemo.mp4',
    context: {
      ar: 'خدمة كنز تولز لتأجير الأدوات والمعدات تربط العملاء بالكتالوج والحزم والحجز والدفع وتتبع الطلبات، كما تسمح لهم بإضافة أدواتهم للايجار.',
      en: 'Kanz Tools is an equipment rental service that connects customers with the catalog, packages, booking, payment, order tracking, and tool publishing.',
    },
    approach: {
      ar: 'تطبيق عربي كامل RTL مبني بـ React وTypeScript وVite، يعتمد React Router للمسارات وTanStack Query للبيانات وZustand للحالة وAxios للـAPI. يدعم وضع mock كامل دون backend عند الحاجة.',
      en: 'A full Arabic RTL application built with React, TypeScript, and Vite, using React Router, TanStack Query, Zustand, and Axios. It includes a complete mock mode that runs without a backend.',
    },
    features: [
      { ar: 'صفحة رئيسية، كتالوج بتصفية وبحث وترقيم، صفحات تفاصيل للمنتجات والنسخ والوحدات، وحزم جاهزة.', en: 'Landing page, searchable and paginated catalog, product/variant/unit details, and curated packages.' },
      { ar: 'تسجيل برمز OTP وتسجيل دخول واستعادة كلمة المرور، مع مسارات محمية وعودة إلى الصفحة المطلوبة بعد الدخول.', en: 'Phone OTP registration and sign-in, password recovery, protected routes, and redirect-back after authentication.' },
      { ar: 'سلة بالسحب والإفلات، وحجز بمواعيد الاستلام والإرجاع والعنوان والتقني الاختياري، مع تقدير السعر والدفع.', en: 'Drag-and-drop cart, booking with rental dates, address and optional technician, price quotation, confirmation, and payment.' },
      { ar: 'تتبع دورة الطلب من الانتظار حتى الإغلاق أو الإلغاء، مع التقييمات والمفضلات والإشعارات.', en: 'Order lifecycle tracking from pending through closed or cancelled, plus reviews, favorites, and notifications.' },
      { ar: 'إضافة الأدوات للنشر ومتابعة المراجعة والتسليم والإيرادات، مع عناوين وحزم مخصصة.', en: 'Publish personal tools and track review, handover and earnings, alongside addresses and custom packages.' },
      { ar: 'خرائط Leaflet وإشعارات Firebase اختيارية، مع Responsive كامل للهاتف والتابلت والديسكتوب.', en: 'Leaflet maps and optional Firebase push notifications, with responsive layouts for mobile, tablet, and desktop.' },
    ],
  },
  kanbot: {
    folder: 'kanbot',
    galleryImages: ['1.png'],
    demoUrl: 'https://aishakhairallahoio.github.io/kanbot/',
    context: {
      ar: 'كانبوت تطبيق شخصي لإدارة المشاريع والمهام والسبرنتات، مصمم لتوفير حالة عمل واضحة وتتبع تقدّم المهام ضمن واجهة واحدة.',
      en: 'Kanbot is a personal project and sprint management application designed to provide clear work status and task progress in one interface.',
    },
    approach: {
      ar: 'واجهة React وTypeScript مبنية بـ Vite، مع React Router وTanStack Query وAxios وZustand. يدعم التطبيق API حقيقياً ووضع mock كامل داخل الواجهة، ويستخدم feature-based structure.',
      en: 'A React and TypeScript interface built with Vite, React Router, TanStack Query, Axios, and Zustand. It supports both a real API and a complete in-client mock mode with a feature-based structure.',
    },
    features: [
      { ar: 'مشاريع وBacklog وSprints وسجل السبرنتات، مع إنشاء وتعديل وحذف المهام وأولوياتها ونقاط Story Point والمواعيد والتصنيفات.', en: 'Projects, backlog, planned and active sprints, and sprint history, with task create/edit/delete, priorities, story points, dates, and labels.' },
      { ar: 'لوحة Kanban من أربع أعمدة تدعم السحب والإفلات، والإجراءات الجماعية، وإعادة ترتيب المهام، والعرض المتجاوب على الجوال.', en: 'A four-column Kanban board supporting drag and drop, bulk actions, task reordering, and mobile navigation.' },
      { ar: 'بدء وإكمال السبرنت، حركة المهام غير المنجزة، تقارير التقدم ومخطط Burndown وتصدير ملخصات Markdown وCSV.', en: 'Start and complete sprints, move unfinished work, view progress and burndown charts, and export Markdown or CSV summaries.' },
      { ar: 'مساعد AI لإنشاء مهام ومسودة خطط سبرنت وتلخيص السبرنت، مع مراجعة المحتوى قبل الحفظ أو التطبيق.', en: 'An AI assistant for task drafts, sprint planning, and sprint summaries, with review before saving or applying generated content.' },
      { ar: 'مؤقت Pomodoro، إشعارات المتصفح، My Week، صفحة ملف شخصي، حالة مخصصة، ووضع داكن مع تفضيلات محفوظة.', en: 'A Pomodoro timer, browser reminders, My Week, profile controls, custom status, and persistent dark-mode preferences.' },
      { ar: 'لوحة أوامر واختصارات لوحة مفاتيح، وقوائم Jumps للمشاريع والمهام والصفحات والإجراءات ووضع تنقل متجاوب للجوال.', en: 'Command palette, keyboard shortcuts, project/todo/page/action search, and responsive navigation for mobile.' },
    ],
  },
  'sakan-go': {
    folder: 'sakan-go',
    galleryImages: ['1.webp', '2.webp', '3.webp', '4.webp'],
    context: {
      ar: 'رحلة استئجار العقار تحتاج إلى ربط استعراض العقارات بإجراءات التحقق والحجز وإدارة الطلب.',
      en: 'A property rental journey needs to connect property discovery with identity checks, booking, and request management.',
    },
    approach: {
      ar: 'تطبيق Flutter متعدد المنصات ولوحة إدارة، مع إدارة الحالة باستخدام BLoC وتكامل مع Laravel REST API.',
      en: 'A cross-platform Flutter application and admin dashboard, using BLoC for state management and integrating with a Laravel REST API.',
    },
    features: [
      { ar: 'استعراض العقارات والشقق المعروضة للإيجار.', en: 'Browse properties and apartments available for rent.' },
      { ar: 'التحقق من الهوية ضمن سير العمل.', en: 'Identity verification within the workflow.' },
      { ar: 'إجراءات عرض العقار وحجزه.', en: 'Property listing and booking workflows.' },
      { ar: 'تطبيق متعدد المنصات مع لوحة للإدارة.', en: 'A cross-platform app with an administration dashboard.' },
    ],
  },
}
