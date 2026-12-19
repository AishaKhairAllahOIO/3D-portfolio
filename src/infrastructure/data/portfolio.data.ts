import type { Portfolio, SkillCategory } from '@/domain'

const cvSkill = (id: string, name: string, category: SkillCategory) => ({ id, name, category, level: 3 as const })

/**
 * Portfolio details transcribed from Aisha's CV.
 * Each localized text has an Arabic (ar) and an English (en) version.
 */
export const portfolioData: Portfolio = {
  profile: {
    name: { ar: 'عائشة خيرالله', en: 'Aisha Khairallah' },
    role: { ar: 'مطوّرة واجهات أمامية | هندسة الذكاء الاصطناعي', en: 'Frontend Developer | AI Engineering' },
    tagline: {
      ar: 'أصمّم وأبني واجهات أنيقة وسلسة تجعل التكنولوجيا أقرب وأكثر راحة للمستخدم.',
      en: 'Crafting thoughtful, intuitive interfaces that make technology feel effortless and welcoming.',
    },
    location: { ar: 'دمشق، سوريا', en: 'Damascus, Syria' },
  },

  about: {
    paragraphs: [
      {
        ar: 'أنا عائشة، طالبة هندسة ذكاء اصطناعي ومطوّرة واجهات أمامية من دمشق. أؤمن أن الواجهة المتقنة تتجاوز الألوان والأزرار؛ فهي ترشد المستخدم بهدوء، وتمنحه ثقة وراحة منذ اللحظة الأولى.',
        en: 'I’m Aisha, an AI Engineering student and frontend developer from Damascus. I believe a great interface goes beyond colors and buttons—it guides users naturally, builds trust, and creates a calm, seamless experience from the very first click.',
      },
      {
        ar: 'أستمتع بتحويل الأفكار الأولية إلى منتجات رقمية نظيفة وموثوقة. أهتم بالتفاصيل الدقيقة—من الحركة الناعمة إلى توازن المساحات—وأعمل على تطوير الويب بـ **React** و**TypeScript** والموبايل بـ **Flutter**، لأجمع بين رقي التصميم ومتانة الهندسة.',
        en: 'I enjoy turning rough ideas into clean, reliable digital products. With a soft spot for refined details—from subtle motion to balanced spacing—I build for the web using **React** and **TypeScript**, and for mobile with **Flutter**, combining visual warmth with solid engineering.',
      },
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
      highlights: [
        { ar: 'لوحات حسب الدور', en: 'Role-based dashboards' },
        { ar: 'الشؤون الأكاديمية', en: 'Academic workflows' },
        { ar: 'الحضور والنتائج', en: 'Attendance & marks' },
        { ar: 'دعم RTL وLTR', en: 'RTL & LTR support' },
      ],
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
      highlights: [
        { ar: 'كتالوج المنتجات', en: 'Product catalog' },
        { ar: 'سلة بالسحب والإفلات', en: 'Drag-and-drop cart' },
        { ar: 'الحجز والدفع', en: 'Booking & payments' },
        { ar: 'تتبّع الطلبات', en: 'Order tracking' },
      ],
      tags: ['React 19', 'TypeScript', 'TanStack Query', 'Zustand', 'React Hook Form', 'Zod', 'i18next', 'Leaflet'],
      accent: 'lavender',
      links: [
        {
          label: { ar: 'GitHub', en: 'GitHub' },
          href: 'https://github.com/AishaKhairAllahOIO/kanz-tools-user',
        },
      ],
    },
    {
      id: 'kanbot',
      title: { ar: 'كانبوت', en: 'Kanbot' },
      summary: {
        ar: 'عميل لإدارة المهام والسبرنتات مع لوحة Kanban ورسوم التقدم وإجراءات جماعية ومؤقت Pomodoro ومساعد ذكاء اصطناعي لإنشاء المهام وتقدير الجهد.',
        en: 'Sprint and task management client with a Kanban board, burndown charts, bulk actions, a Pomodoro timer, and an AI teammate for task generation and effort estimation.',
      },
      highlights: [
        { ar: 'لوحة Kanban', en: 'Kanban board' },
        { ar: 'رسوم Burndown', en: 'Burndown charts' },
        { ar: 'مؤقت Pomodoro', en: 'Pomodoro timer' },
        { ar: 'مساعد ذكاء اصطناعي', en: 'AI teammate' },
      ],
      tags: ['React 19', 'TypeScript', 'TanStack Query', 'Zustand', 'Tailwind CSS', 'Radix UI', 'React Markdown'],
      accent: 'mint',
      links: [
        {
          label: { ar: 'GitHub', en: 'GitHub' },
          href: 'https://github.com/AishaKhairAllahOIO/kanbot',
        },
      ],
    },
    {
      id: 'sakan-go',
      title: { ar: 'سكن جو', en: 'Sakan Go' },
      summary: {
        ar: 'تطبيق Flutter متعدد المنصات ولوحة إدارة لتأجير العقارات والشقق، مع التحقق من الهوية وإجراءات عرض العقار وحجزه وإدارة الحالة باستخدام BLoC.',
        en: 'Cross-platform Flutter application and admin dashboard for property and apartment rentals, with identity verification, property listing and booking workflows, and BLoC state management.',
      },
      highlights: [
        { ar: 'استعراض العقارات', en: 'Property listings' },
        { ar: 'التحقق من الهوية', en: 'Identity verification' },
        { ar: 'إجراءات الحجز', en: 'Booking workflow' },
        { ar: 'لوحة إدارة', en: 'Admin dashboard' },
      ],
      tags: ['Flutter', 'Dart', 'BLoC', 'Laravel REST API', 'Clean Architecture'],
      accent: 'peach',
      links: [],
    },
    {
      id: 'steady-sphere',
      category: 'engineering',
      title: { ar: 'ستيدي سفير', en: 'SteadySphere' },
      summary: {
        ar: 'نظام موازنة كرة وملاحة متاهة في الوقت الفعلي على منصة ذات محورين، يعتمد على رؤية حاسوبية بـ OpenCV للكشف عن الكرة، ومتحكمَي PID مستقلين، وخوارزمية BFS للتخطيط، مع اتصال تسلسلي بأردوينو.',
        en: 'Real-time ball balancing and maze navigation on a 2-axis gimbal platform using OpenCV computer vision for ball detection, dual independent PID controllers, BFS path planning, and serial communication with Arduino.',
      },
      highlights: [
        { ar: 'كشف الكرة بالرؤية الحاسوبية', en: 'CV ball detection' },
        { ar: 'تحكم PID مزدوج', en: 'Dual PID control' },
        { ar: 'ملاحة المتاهة بـ BFS', en: 'BFS maze navigation' },
        { ar: 'اتصال Arduino', en: 'Arduino serial link' },
      ],
      tags: ['Python', 'OpenCV', 'NumPy', 'PID Control', 'BFS', 'PyQt5', 'Arduino', 'pyserial'],
      year: '2024',
      accent: 'mint',
      links: [
        {
          label: { ar: 'GitHub', en: 'GitHub' },
          href: 'https://github.com/AishaKhairAllahOIO/SteadySphere',
        },
      ],
    },
  ],

  skills: [
    ...[
      ['f1', 'React 19', 'frontend'], ['f2', 'TypeScript', 'frontend'], ['f3', 'JavaScript', 'frontend'],
      ['f4', 'HTML5', 'frontend'], ['f5', 'CSS3', 'frontend'], ['f6', 'Tailwind CSS', 'frontend'],
      ['f7', 'Radix UI', 'frontend'], ['f8', 'shadcn/ui', 'frontend'], ['f9', 'MUI', 'frontend'],
      ['f10', 'Lucide Icons', 'frontend'], ['f11', 'React Router', 'frontend'], ['f12', 'React Hook Form', 'frontend'],
      ['f13', 'Zod', 'frontend'], ['f16', 'i18next', 'frontend'], ['f17', 'Framer Motion', 'frontend'],
      ['t1', 'Three.js', 'creative'], ['d1', 'Figma', 'creative'],
      ['o1', 'TanStack Query', 'data'], ['o2', 'Zustand', 'data'], ['o3', 'TanStack Table', 'data'],
      ['o4', 'Recharts', 'data'], ['o5', 'Leaflet', 'data'], ['o6', 'Firebase Cloud Messaging', 'data'],
      ['o7', 'jsPDF', 'data'], ['o8', 'OpenCV', 'data'], ['f14', 'Axios', 'data'],
      ['o9', 'Flutter', 'mobile'], ['o10', 'Dart', 'mobile'], ['o11', 'BLoC', 'mobile'],
      ['o12', 'RESTful APIs', 'data'], ['o13', 'JWT & OTP', 'data'],
      ['o14', 'Feature-Based Architecture', 'architecture'], ['o15', 'Clean Architecture', 'architecture'],
      ['o16', 'SOLID', 'architecture'], ['o17', 'OOP', 'architecture'], ['o22', 'Problem Solving', 'architecture'],
      ['o18', 'Python', 'programming'], ['o19', 'C++', 'programming'], ['o20', 'Java', 'programming'],
      ['o21', 'PHP', 'programming'],
      ['f15', 'Vite', 'tools'], ['o23', 'Git', 'tools'], ['o24', 'GitHub', 'tools'],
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
      hours: 120,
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
