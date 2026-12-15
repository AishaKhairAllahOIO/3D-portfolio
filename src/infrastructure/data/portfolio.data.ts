import type { Portfolio } from '@/domain'

/**
 * هذا هو الملف الوحيد اللي بتعبّي فيه بياناتك.
 * Everything below is placeholder text. Replace it with your own.
 * Each text has an Arabic (ar) and an English (en) version.
 */
export const portfolioData: Portfolio = {
  profile: {
    name: { ar: 'عائشة خيرالله', en: 'Aisha Khairallah' },
    role: { ar: 'مطوّرة واجهات أمامية', en: 'Frontend Developer' },
    tagline: {
      ar: 'أبني تجارب ويب أنيقة وتفاعلية',
      en: 'I build elegant, interactive web experiences',
    },
    location: { ar: 'دمشق، سوريا', en: 'Damascus, Syria' },
  },

  about: {
    paragraphs: [
      {
        ar: 'أهلاً! أنا مطوّرة مهتمة بالتفاصيل الصغيرة اللي بتخلّي الموقع حلو ومريح. هون اكتبي نبذة قصيرة عنك.',
        en: 'Hi! I care about the small details that make a website feel good. Write a short intro about yourself here.',
      },
      {
        ar: 'بحب أتعلم أشياء جديدة، وهلأ عم بتعلّم 3D على الويب.',
        en: "I love learning new things, and right now I'm exploring 3D on the web.",
      },
    ],
    highlights: [
      { id: 'h1', icon: 'graduation', text: { ar: 'طالبة هندسة معلوماتية', en: 'Informatics engineering student' } },
      { id: 'h2', icon: 'coffee', text: { ar: 'بشرب قهوة أكتر من اللازم', en: 'Drinks too much coffee' } },
      { id: 'h3', icon: 'flower', text: { ar: 'بحب الألوان الهادئة', en: 'Loves soft, calm colours' } },
    ],
  },

  projects: [
    {
      id: 'p1',
      title: { ar: 'مشروع تجريبي ١', en: 'Sample project 1' },
      summary: {
        ar: 'وصف قصير للمشروع: شو بيعمل ولمين.',
        en: 'A short description: what it does and who it is for.',
      },
      tags: ['React', 'TypeScript'],
      year: '2026',
      accent: 'pink',
      links: [
        { label: { ar: 'معاينة', en: 'Live demo' }, href: 'https://example.com' },
        { label: { ar: 'الكود', en: 'Source' }, href: 'https://github.com' },
      ],
    },
    {
      id: 'p2',
      title: { ar: 'مشروع تجريبي ٢', en: 'Sample project 2' },
      summary: {
        ar: 'وصف قصير للمشروع الثاني.',
        en: 'A short description of the second project.',
      },
      tags: ['Three.js', 'Blender'],
      year: '2026',
      accent: 'lavender',
      links: [{ label: { ar: 'معاينة', en: 'Live demo' }, href: 'https://example.com' }],
    },
    {
      id: 'p3',
      title: { ar: 'مشروع تجريبي ٣', en: 'Sample project 3' },
      summary: {
        ar: 'وصف قصير للمشروع الثالث.',
        en: 'A short description of the third project.',
      },
      tags: ['Zustand', 'Vite'],
      year: '2025',
      accent: 'mint',
      links: [{ label: { ar: 'الكود', en: 'Source' }, href: 'https://github.com' }],
    },
  ],

  // placeholder skills: replace the names and levels (1 to 5) with yours. Each category becomes one shelf.
  skills: [
    { id: 's1', name: 'React', category: 'frontend', level: 4 },
    { id: 's2', name: 'TypeScript', category: 'frontend', level: 3 },
    { id: 's3', name: 'CSS / MUI', category: 'frontend', level: 4 },
    { id: 's10', name: 'JavaScript', category: 'frontend', level: 4 },
    { id: 's11', name: 'HTML', category: 'frontend', level: 5 },
    { id: 's12', name: 'Next.js', category: 'frontend', level: 2 },
    { id: 's13', name: 'Tailwind', category: 'frontend', level: 3 },
    { id: 's14', name: 'Vite', category: 'frontend', level: 3 },
    { id: 's4', name: 'Three.js', category: 'three', level: 2 },
    { id: 's5', name: 'React Three Fiber', category: 'three', level: 2 },
    { id: 's6', name: 'Blender', category: 'three', level: 1 },
    { id: 's15', name: 'GLSL', category: 'three', level: 1 },
    { id: 's16', name: 'GSAP', category: 'three', level: 2 },
    { id: 's17', name: 'glTF', category: 'three', level: 2 },
    { id: 's7', name: 'Figma', category: 'design', level: 3 },
    { id: 's18', name: 'UI / UX', category: 'design', level: 3 },
    { id: 's19', name: 'Photoshop', category: 'design', level: 2 },
    { id: 's20', name: 'Canva', category: 'design', level: 4 },
    { id: 's21', name: 'Typography', category: 'design', level: 3 },
    { id: 's8', name: 'Git & GitHub', category: 'tools', level: 3 },
    { id: 's9', name: 'Zustand', category: 'tools', level: 3 },
    { id: 's22', name: 'npm', category: 'tools', level: 3 },
    { id: 's23', name: 'VS Code', category: 'tools', level: 4 },
    { id: 's24', name: 'REST APIs', category: 'tools', level: 3 },
    { id: 's25', name: 'Vercel', category: 'tools', level: 2 },
  ],

  experience: [
    {
      id: 'e1',
      role: { ar: 'متدرّبة Frontend', en: 'Frontend trainee' },
      organization: { ar: 'اسم الجهة', en: 'Organization name' },
      period: '2026',
      description: {
        ar: 'شو تعلّمتي وشو عملتي خلال التدريب.',
        en: 'What you learned and built during the training.',
      },
    },
    {
      id: 'e2',
      role: { ar: 'مشروع جامعي', en: 'University project' },
      organization: { ar: 'جامعة دمشق', en: 'Damascus University' },
      period: '2025',
      description: {
        ar: 'وصف قصير للتجربة.',
        en: 'A short description of the experience.',
      },
    },
  ],

  // Replace these with your own dates (YYYY-MM-DD). kind: event | course | deadline | available
  agenda: [
    { id: 'a1', date: '2026-12-20', kind: 'event', title: { ar: 'موعد تجريبي', en: 'Sample event' }, note: { ar: 'وصف قصير للموعد.', en: 'A short note about it.' } },
    { id: 'a2', date: '2026-12-28', kind: 'course', title: { ar: 'بداية دورة جديدة', en: 'New course starts' } },
    { id: 'a3', date: '2027-01-05', kind: 'deadline', title: { ar: 'تسليم مشروع', en: 'Project deadline' }, note: { ar: 'آخر موعد للتسليم.', en: 'Final hand-in.' } },
    { id: 'a4', date: '2027-01-12', kind: 'available', title: { ar: 'متاحة للتواصل', en: 'Open for chats' }, note: { ar: 'بقدر ألتقي أو أرد على الأفكار.', en: 'Happy to meet or talk ideas.' } },
    { id: 'a5', date: '2027-01-24', kind: 'event', title: { ar: 'ورشة عمل', en: 'Workshop' } },
  ],

  contacts: [
    { id: 'c1', kind: 'email', label: 'Email', href: 'mailto:aishakhairallah262005@gmail.com' },
    { id: 'c2', kind: 'github', label: 'GitHub', href: 'https://github.com/AishaKhairAllahOIO' },
    { id: 'c3', kind: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/aisha-khairallah-0bb5b12a7?utm_source=share_via&utm_content=profile&utm_medium=member_android' },
  ],
}
