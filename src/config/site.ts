export const SITE = {
  name: 'Phan Hoàng Quang Nghị',
  shortName: 'QN',
  role: 'AI Engineer Intern',
  email: 'bin01677952356@gmail.com',
  github: 'https://github.com/qnghi13',
  linkedin: 'https://www.linkedin.com/in/ngh%E1%BB%8B-phan-2557a7391/',
  cvPath: '/cv.pdf',
  url: 'https://qnghi13.cv',
  // DA-Agent demo: https://www.youtube.com/watch?v=OJlKiuU8PiM (PUBLIC_YT_ID overrides it in tests)
  youtubeDemoId: (import.meta.env?.PUBLIC_YT_ID as string | undefined) ?? 'OJlKiuU8PiM',
} as const;
