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
      { ar: 'الكتالوج والحزم: صفحة رئيسية، وكتالوج قابل للبحث والتصفية والترقيم، وتفاصيل المنتجات والنسخ والوحدات، وحزم جاهزة.', en: 'Catalog & packages: Searchable, filterable catalog with pagination, product and unit details, and curated packages.' },
      { ar: 'الحسابات: تسجيل وإنشاء حساب برمز OTP، واستعادة كلمة المرور، ومسارات محمية، والعودة للصفحة المطلوبة بعد تسجيل الدخول.', en: 'Accounts: Phone OTP sign-up and sign-in, password recovery, protected routes, and redirecting back after authentication.' },
      { ar: 'السلة والحجز: سلة بالسحب والإفلات، وحجز بمواعيد الإيجار والعنوان وفني اختياري، مع عرض السعر وتأكيد الطلب والدفع.', en: 'Cart & booking: Drag-and-drop cart and rental booking with dates, address, optional technician, price quote, confirmation, and payment.' },
      { ar: 'إدارة الطلبات: تتبع الطلب من الانتظار حتى الإغلاق أو الإلغاء، مع التقييمات والمفضلات والإشعارات.', en: 'Orders: Track requests from pending to completion or cancellation, with reviews, favorites, and notifications.' },
      { ar: 'نشر الأدوات: إضافة الأدوات ومتابعة مراجعتها وتسليمها وإيراداتها، وإدارة العناوين والحزم المخصصة.', en: 'Tool publishing: List personal tools and track review, handover, and earnings; manage addresses and custom packages.' },
      { ar: 'التكامل والتوافق: خرائط Leaflet وإشعارات Firebase اختيارية، وتصميم متجاوب للهاتف والتابلت وسطح المكتب.', en: 'Integrations & responsive design: Leaflet maps, optional Firebase push notifications, and layouts for mobile, tablet, and desktop.' },
    ],
  },
  kanbot: {
    folder: 'kanbot',
    galleryImages: ['1.webp'],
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
      { ar: 'إدارة المشاريع والسبرنتات: Backlog وسبرنتات مخططة ونشطة وسجل سابق، مع إدارة المهام وأولوياتها ونقاطها ومواعيدها وتصنيفاتها.', en: 'Projects & sprints: Backlog, planned and active sprints, sprint history, and tasks with priorities, story points, dates, and labels.' },
      { ar: 'لوحة Kanban: أربعة أعمدة تدعم السحب والإفلات، والإجراءات الجماعية، وإعادة ترتيب المهام، والتنقل على الجوال.', en: 'Kanban board: Four columns with drag and drop, bulk actions, task reordering, and mobile navigation.' },
      { ar: 'متابعة السبرنت: بدء السبرنت وإكماله، نقل المهام غير المنجزة، تقارير التقدم ومخطط Burndown، وتصدير Markdown وCSV.', en: 'Sprint tracking: Start and complete sprints, move unfinished work, review progress and burndown charts, and export Markdown or CSV summaries.' },
      { ar: 'مساعد الذكاء الاصطناعي: مسودات للمهام وخطط السبرنت وملخصاته، مع مراجعة المحتوى قبل حفظه أو تطبيقه.', en: 'AI assistant: Draft tasks, sprint plans, and summaries, with review before saving or applying generated content.' },
      { ar: 'أدوات الإنتاجية: مؤقت Pomodoro، وتذكيرات المتصفح، وMy Week، وإعدادات الملف الشخصي والحالة، ووضع داكن بتفضيلات محفوظة.', en: 'Productivity tools: Pomodoro timer, browser reminders, My Week, profile and status controls, and persistent dark-mode preferences.' },
      { ar: 'البحث والتنقل: لوحة أوامر واختصارات لوحة المفاتيح للبحث في المشاريع والمهام والصفحات والإجراءات، مع تنقل متجاوب للجوال.', en: 'Search & navigation: Command palette and keyboard shortcuts to find projects, tasks, pages, and actions, plus responsive mobile navigation.' },
    ],
  },
  'sakan-go': {
    folder: 'sakan-go',
    galleryImages: ['1.webp', '2.webp', '3.webp', '4.webp', '5.webp', '6.webp', '7.webp', '8.webp'],
    context: {
      ar: 'رحلة استئجار العقار تحتاج إلى ربط استعراض العقارات بإجراءات التحقق والحجز وإدارة الطلب.',
      en: 'A property rental journey needs to connect property discovery with identity checks, booking, and request management.',
    },
    approach: {
      ar: 'تطبيق Flutter متعدد المنصات ولوحة إدارة، مع إدارة الحالة باستخدام BLoC وتكامل مع Laravel REST API.',
      en: 'A cross-platform Flutter application and admin dashboard, using BLoC for state management and integrating with a Laravel REST API.',
    },
    features: [
      { ar: 'استعراض العقارات: تصفح العقارات والشقق المتاحة للإيجار.', en: 'Property discovery: Browse properties and apartments available for rent.' },
      { ar: 'التحقق من الهوية: إتمام خطوات التحقق ضمن رحلة المستخدم.', en: 'Identity verification: Complete identity checks within the user journey.' },
      { ar: 'العرض والحجز: إجراءات لإدراج العقارات وإدارة حجوزاتها.', en: 'Listings & bookings: Workflows for listing properties and managing bookings.' },
      { ar: 'التطبيق والإدارة: تطبيق متعدد المنصات ولوحة مخصصة للإدارة.', en: 'App & administration: A cross-platform app with a dedicated administration dashboard.' },
    ],
  },

  'steady-sphere': {
    folder: 'steady-sphere',
    galleryImages: ['1.webp', '2.webp', '3.svg'],
    context: {
      ar: 'موازنة كرة على منصة متحركة تتطلب حلقة تغذية راجعة بصرية سريعة وتصفية للضوضاء وأوامر محدودة للمحركات. أي اهتزاز في الموضع أو تأخر في الاتصال التسلسلي أو تحولات مفاجئة بين نقاط المسار قد يتسبب في فقدان السيطرة. المشروع يفصل الإدراك البصري وتخطيط المسار عن التحكم والتشغيل الفعلي.',
      en: 'Balancing a ball on a moving platform demands fast visual feedback, noise filtering, and bounded actuator commands. Position jitter, serial latency, or abrupt waypoint transitions can cause the system to lose control. The project separates visual perception and path planning from control and actuation.',
    },
    approach: {
      ar: 'المشروع مكتوب بالكامل بـ Python. تلتقط كاميرا USB مشهد 640×480، يُعادَل فيه التعريض الضوئي عبر قناة V في HSV ثم تُطبَّق فلترة ثنائية المحاور وعمليات مورفولوجية لعزل الكرة الصفراء والحد الأزرق للمتاهة بدقة. يُرسم مخطط الشبكة بـ BFS على شبكة 20×20، ويُحسب الخطأ في المحورين X وY ثم يُمرَّر عبر متحكمَي PID مستقلَّين، وتُمَوَّه مخرجاتهما إلى زوايا آمنة للسيرفو ترسَل إلى أردوينو عبر منفذ تسلسلي.',
      en: 'The entire system is written in Python. A USB camera captures 640×480 frames; HSV Value-channel equalization and bilateral filtering followed by morphological operations isolate the yellow ball and blue maze border reliably. BFS path-plans on a 20×20 grid, X/Y positional error is fed into two independent PID controllers, and their outputs are linearly mapped to safe servo angles sent to an Arduino over serial.',
    },
    features: [
      {
        ar: 'الكشف البصري عن الكرة: تحويل BGR→HSV وتسوية الهيستوغرام وفلترة ثنائية المحاور وعمليات MORPH_OPEN/CLOSE، ثم حساب المسافة الدائرية والمركز باستخدام لحظات الصورة.',
        en: 'Ball detection pipeline: BGR→HSV conversion, histogram equalisation, bilateral filtering, MORPH_OPEN/CLOSE, circularity metric C=4πA/P², and centroid from image moments.',
      },
      {
        ar: 'تحويل المنظور: تحديد تلقائي لأركان المتاهة الأربعة بالمضلعات التقريبية وتحويل perspectiveTransform لاستخراج صورة علوية مسطحة خالية من تشوه العدسة.',
        en: 'Perspective warp: automatic four-corner detection via quadrilateral approximation and getPerspectiveTransform/warpPerspective to produce a distortion-free top-down maze view.',
      },
      {
        ar: 'تخطيط المسار: تحويل صورة المتاهة إلى شبكة ثنائية 40×40 مضغوطة إلى 20×20، ثم BFS من الزاوية إلى المركز مع تحريك نقاط المسار فور وصول الكرة ضمن 5 بكسل من الهدف.',
        en: 'Path planning: maze image converted to a 40×40 binary grid downsampled to 20×20, BFS from corner to centre, waypoints advanced when the ball is within 5 px of the current target on both axes.',
      },
      {
        ar: 'تحكم PID مزدوج: متحكمان مستقلان (pid_x وpid_y) مع منطقة ميتة 5 بكسل في وضع الموازنة، وضبط مباشر للمعاملات بلوحة المفاتيح وحفظها في ملف.',
        en: 'Dual PID control: independent pid_x and pid_y with a 5 px dead-zone in balance mode, live keyboard tuning of Kp/Ki/Kd, and parameter persistence to file.',
      },
      {
        ar: 'التعيين الخطي لزوايا السيرفو: مخرجات PID محدودة ثم معيَّنة خطياً إلى نطاق 125°–155° للمحور X و140°–180° للمحور Y، مع واجهة PyQt5 لاختيار الوضع واتصال تسلسلي بأردوينو.',
        en: 'Servo angle mapping: clamped PID outputs linearly interpolated to 125°–155° (X axis) and 140°–180° (Y axis), with a PyQt5 mode-selection launcher and Arduino serial communication at 9600 baud.',
      },
    ],
  },
}
