import type { Portfolio, SkillCategory } from '@/domain'

const cvSkill = (id: string, name: string, category: SkillCategory) => ({ id, name, category, level: 3 as const })

/**
 * Portfolio details transcribed from Aisha's CV.
 * Each localized text has an Arabic (ar) and an English (en) version.
 */
export const portfolioData: Portfolio = {
  profile: {
    name: { ar: 'عائشة خيرالله', en: 'Aisha Khairallah' },
    role: { ar: 'مطوّرة واجهات أمامية', en: 'Frontend Developer' },
    tagline: {
      ar: 'أطوّر تطبيقات ويب وموبايل متجاوبة باستخدام React وTypeScript وFlutter.',
      en: 'I build responsive web and mobile applications with React, TypeScript, and Flutter.',
    },
    location: { ar: 'دمشق، سوريا', en: 'Damascus, Syria' },
  },

  about: {
    paragraphs: [
      {
        ar: 'أنا طالبة هندسة ذكاء اصطناعي ومطوّرة واجهات أمامية، لدي خبرة في بناء تطبيقات ويب وموبايل متجاوبة باستخدام React وTypeScript وJavaScript وHTML وCSS وFlutter.',
        en: 'I am an Artificial Intelligence Engineering student and Frontend Developer with experience building responsive web and mobile applications using React, TypeScript, JavaScript, HTML, CSS, and Flutter.',
      },
      {
        ar: 'أعمل على تكامل REST APIs وإدارة الحالة وClean Architecture، وأتعاون باستخدام Git وGitHub.',
        en: 'I work with REST API integration, state management, and Clean Architecture, and collaborate using Git and GitHub.',
      },
    ],
    highlights: [
      { id: 'h1', icon: 'graduation', text: { ar: 'بكالوريوس تقنية المعلومات - الذكاء الاصطناعي، جامعة دمشق (2022 - متوقع 2028)', en: 'B.E. in Information Technology - Artificial Intelligence, Damascus University (2022 - Expected 2028)' } },
      { id: 'h2', icon: 'code', text: { ar: 'تدريب عملي في تطوير الواجهات الأمامية لمدة 120 ساعة', en: '120 hours of practical Frontend Development training' } },
      { id: 'h3', icon: 'book', text: { ar: 'العربية: اللغة الأم | الإنجليزية: متوسطة', en: 'Arabic: Native | English: Intermediate' } },
    ],
  },

  projects: [
    {
      id: 'school-management',
      title: { ar: 'نظام إدارة المدارس', en: 'School Management System' },
      summary: {
        ar: 'واجهة إدارية مبنية بمعمارية تعتمد على الميزات ومتكاملة مع Laravel REST API، تشمل المصادقة برمز OTP ولوحات حسب الدور والتحليلات واستيراد وتصدير PDF وExcel وإشعارات Firebase ودعم العربية والإنجليزية باتجاهي RTL وLTR.',
        en: 'Feature-based administrative frontend integrated with a Laravel REST API, including OTP authentication, role-based dashboards, analytics, PDF/Excel import and export, Firebase notifications, and Arabic/English RTL/LTR support.',
      },
      tags: ['React 19', 'TypeScript', 'TanStack Query', 'Zustand', 'Tailwind CSS 4', 'Radix UI', 'Axios'],
      accent: 'pink',
      links: [],
    },
    {
      id: 'kanz-tools',
      title: { ar: 'كنز تولز', en: 'Kanz Tools' },
      summary: {
        ar: 'تطبيق عميل عربي باتجاه RTL متصل بـ NestJS API، يتضمن تصفية المنتجات وسلة بالسحب والإفلات ومناطق التوصيل وتتبع الطلبات ومفضلات وسير عمل لمقدمي الأدوات.',
        en: 'Arabic-first RTL client connected to a NestJS API, with catalog filtering, a drag-and-drop cart, delivery zones, order tracking, favorites, and a provider workflow.',
      },
      tags: ['React 19', 'TypeScript', 'TanStack Query', 'Zustand', 'React Hook Form', 'Zod', 'i18next', 'Leaflet'],
      accent: 'lavender',
      links: [],
    },
    {
      id: 'kanbot',
      title: { ar: 'كانبوت', en: 'Kanbot' },
      summary: {
        ar: 'عميل لإدارة المهام والسبرنتات مع لوحة Kanban ورسوم التقدم وإجراءات جماعية ومؤقت Pomodoro ومساعد ذكاء اصطناعي لإنشاء المهام وتقدير الجهد.',
        en: 'Sprint and task management client with a Kanban board, burndown charts, bulk actions, a Pomodoro timer, and an AI teammate for task generation and effort estimation.',
      },
      tags: ['React 19', 'TypeScript', 'TanStack Query', 'Zustand', 'Tailwind CSS', 'Radix UI', 'React Markdown'],
      accent: 'mint',
      links: [],
    },
    {
      id: 'sakan-go',
      title: { ar: 'سكن جو', en: 'Sakan Go' },
      summary: {
        ar: 'تطبيق Flutter متعدد المنصات ولوحة إدارة لتأجير العقارات والشقق، مع التحقق من الهوية وإجراءات عرض العقار وحجزه وإدارة الحالة باستخدام BLoC.',
        en: 'Cross-platform Flutter application and admin dashboard for property and apartment rentals, with identity verification, property listing and booking workflows, and BLoC state management.',
      },
      tags: ['Flutter', 'Dart', 'BLoC', 'Laravel REST API', 'Clean Architecture'],
      accent: 'peach',
      links: [],
    },
  ],

  skills: [
    ...[
      ['f1', 'React 19', 'frontend'], ['f2', 'TypeScript', 'frontend'], ['f3', 'JavaScript', 'frontend'],
      ['f4', 'HTML5', 'frontend'], ['f5', 'CSS3', 'frontend'], ['f6', 'Tailwind CSS', 'frontend'],
      ['f7', 'Radix UI', 'frontend'], ['f8', 'shadcn/ui', 'frontend'], ['f9', 'MUI', 'frontend'],
      ['f10', 'Lucide Icons', 'frontend'], ['f11', 'React Router', 'frontend'], ['f12', 'React Hook Form', 'frontend'],
      ['f13', 'Zod', 'frontend'], ['f14', 'Axios', 'frontend'], ['f15', 'Vite', 'frontend'],
      ['f16', 'i18next', 'frontend'], ['f17', 'Framer Motion', 'frontend'],
      ['t1', 'Three.js', 'three'], ['d1', 'Figma', 'design'],
      ['o1', 'TanStack Query', 'tools'], ['o2', 'Zustand', 'tools'], ['o3', 'TanStack Table', 'tools'],
      ['o4', 'Recharts', 'tools'], ['o5', 'Leaflet', 'tools'], ['o6', 'Firebase Cloud Messaging', 'tools'],
      ['o7', 'jsPDF', 'tools'], ['o8', 'OpenCV', 'tools'], ['o9', 'Flutter', 'tools'], ['o10', 'Dart', 'tools'],
      ['o11', 'BLoC', 'tools'], ['o12', 'RESTful APIs', 'tools'], ['o13', 'JWT & OTP', 'tools'],
      ['o14', 'Feature-Based Architecture', 'tools'], ['o15', 'Clean Architecture', 'tools'], ['o16', 'SOLID', 'tools'],
      ['o17', 'OOP', 'tools'], ['o18', 'Python', 'tools'], ['o19', 'C++', 'tools'], ['o20', 'Java', 'tools'],
      ['o21', 'PHP', 'tools'], ['o22', 'Problem Solving', 'tools'], ['o23', 'Git', 'tools'], ['o24', 'GitHub', 'tools'],
      ['o25', 'Postman', 'tools'], ['o26', 'Swagger', 'tools'], ['o27', 'Chrome DevTools', 'tools'],
      ['o28', 'Agile', 'tools'], ['o29', 'Scrum', 'tools'],
    ].map(([id, name, category]) => cvSkill(id, name, category as SkillCategory)),
  ],

  experience: [
    {
      id: 'sanad-trainee',
      role: { ar: 'متدرّبة تطوير واجهات أمامية', en: 'Frontend Developer Trainee' },
      organization: { ar: 'سند للشباب - مركز المستقلين', en: 'Sanad Youth - Freelancers Hub' },
      period: 'Sep 13 - Dec 10, 2026',
      description: {
        ar: 'أنهيت 120 ساعة من التدريب العملي على تطوير الواجهات بالشراكة مع صندوق عبد العزيز الغرير لتعليم اللاجئين وGlocalShift. تعاونت على Kanz Tools وتوليت وحدة المستخدم، كما بنيت Kanbot بشكل مستقل.',
        en: 'Completed 120 hours of practical Frontend Development training in partnership with the Abdul Aziz Al Ghurair Refugee Education Fund and GlocalShift. Led the User-facing module for Kanz Tools and independently built Kanbot.',
      },
    },
  ],

  agenda: [],

  contacts: [
    { id: 'c1', kind: 'email', label: 'Email', href: 'mailto:aishakhairallah262005@gmail.com' },
    { id: 'c2', kind: 'github', label: 'GitHub', href: 'https://github.com/AishaKhairAllahOIO' },
    { id: 'c3', kind: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/aisha-khairallah-0bb5b12a7?utm_source=share_via&utm_content=profile&utm_medium=member_android' },
  ],
}
