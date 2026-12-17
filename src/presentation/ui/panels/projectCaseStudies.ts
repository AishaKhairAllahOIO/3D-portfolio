import type { LocalizedText } from '@/domain'

export interface ProjectCaseStudy {
  context: LocalizedText
  approach: LocalizedText
  features: readonly LocalizedText[]
  gallery?: readonly string[]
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
    gallery: [
      '01-login.webp',
      '02-dashboard.webp',
      '03-users.webp',
      '04-students.webp',
      '05-academics.webp',
      '06-attendance.webp',
      '07-schedules.webp',
      '08-finance.webp',
      '09-reports.webp',
      '10-settings.webp',
    ],
    requirementsPdf: 'requirements.pdf',
  },
  'kanz-tools': {
    context: {
      ar: 'يحتاج العميل العربي للتسوّق إلى تجربة RTL واضحة تربط استكشاف الأدوات بسلة الطلب ومعلومات التوصيل ومتابعة حالة الطلب.',
      en: 'An Arabic-first shopping experience needs clear RTL navigation connecting product discovery with the cart, delivery details, and order tracking.',
    },
    approach: {
      ar: 'تطبيق عميل بـ React وTypeScript يتصل بـ NestJS API، ويجمع التصفية والمفضّلات وإجراءات الطلب ضمن تجربة واحدة.',
      en: 'A React and TypeScript client connected to a NestJS API, bringing catalog filtering, favorites, and order workflows into one experience.',
    },
    features: [
      { ar: 'تصفية المنتجات واستكشاف الكتالوج.', en: 'Product filtering and catalog browsing.' },
      { ar: 'سلة مشتريات تدعم السحب والإفلات.', en: 'A cart with drag-and-drop interactions.' },
      { ar: 'إدارة مناطق التوصيل وتتبع الطلبات والمفضّلات.', en: 'Delivery zones, order tracking, and favorites.' },
      { ar: 'سير عمل لمقدّمي الأدوات.', en: 'A workflow for tool providers.' },
    ],
  },
  kanbot: {
    context: {
      ar: 'تنظيم العمل على شكل مهام وسبرنتات يحتاج إلى متابعة الحالة والتقدم اليومي مع أدوات تركّز على إنجاز العمل.',
      en: 'Task- and sprint-based work benefits from clear status tracking, progress visibility, and tools that support focused execution.',
    },
    approach: {
      ar: 'تطبيق لإدارة المهام والسبرنتات يجمع لوحة Kanban ومؤشرات التقدم وأدوات التركيز ومساعداً لإنشاء المهام وتقدير الجهد.',
      en: 'A task and sprint management app combining a Kanban board, progress indicators, focus tools, and an assistant for task generation and effort estimation.',
    },
    features: [
      { ar: 'لوحة Kanban وإجراءات جماعية للمهام.', en: 'A Kanban board with bulk task actions.' },
      { ar: 'رسوم لمتابعة تقدم السبرنت.', en: 'Charts for tracking sprint progress.' },
      { ar: 'مؤقت Pomodoro لدعم جلسات التركيز.', en: 'A Pomodoro timer to support focused work sessions.' },
      { ar: 'مساعد ذكاء اصطناعي لإنشاء المهام وتقدير الجهد.', en: 'An AI assistant for task generation and effort estimation.' },
    ],
  },
  'sakan-go': {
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
