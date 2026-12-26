/* Personal information, links and navigation. Change it here and the whole site follows. */
import { codingProfiles } from './codingProfiles.js';

export const profile = {
  name: 'Biswa Ranjan Mohapatra',
  initials: 'BRM',
  title: 'Software Engineer | Frontend Developer | MCA Student',
  roles: ['Software Engineer', 'Frontend Developer', 'MCA Student', 'Problem Solver'],
  greeting: "Hello, I'm",
  intro: 'MCA student and software developer focused on frontend engineering, data structures and algorithms, and building practical web applications.',
  location: 'Bhubaneswar, Odisha, India',
  status: 'Open to opportunities',
  email: 'biswaranjanmohapatra371@gmail.com',
  openTo: ['Software engineering jobs', 'Frontend roles', 'Internships', 'Collaborations'],
};

export const links = {
  github: codingProfiles.github.url,
  linkedin: 'https://www.linkedin.com/in/biswa-ranjan-mohapatra-726417382/',
  leetcode: codingProfiles.leetcode.url,
  codeforces: codingProfiles.codeforces.url,
  codechef: codingProfiles.codechef.url,
  repository: 'https://github.com/biswaranjanmohapatra/profilo',
};

export const socials = [
  { id: 'github', label: 'GitHub', href: links.github },
  { id: 'linkedin', label: 'LinkedIn', href: links.linkedin },
  { id: 'leetcode', label: 'LeetCode', href: links.leetcode },
  { id: 'codeforces', label: 'Codeforces', href: links.codeforces },
  { id: 'codechef', label: 'CodeChef', href: links.codechef },
];

export const navigation = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'coding', label: 'Coding' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];

/*
 * The PDF is the one-page sheet of the Résumé section, printed by `node scripts/build-resume.js`.
 * It holds nothing that is not on this site. The original CV contains a phone number, so it stays
 * unpublished until Biswa approves a version of it; that file can then replace this one.
 */
export const resume = {
  url: '/resume/Biswa_Ranjan_Mohapatra_Resume.pdf',
  downloadFilename: 'Biswa_Ranjan_Mohapatra_Resume.pdf',
};

export const about = {
  statement: 'I practise algorithms in Java and build web applications in React. Each one makes me better at the other.',
  paragraphs: [
    'I am pursuing a Master of Computer Applications at Odisha University of Technology and Research, Bhubaneswar. Before that I completed a Bachelor’s degree in Information Technology and Management at Udayanath Autonomous College, Adaspur.',
    'My two largest projects come from my own surroundings. SDE Prep OS plans 180 days of interview preparation, and UNC ITM gives the batches of my former college department a shared site. Around them are smaller ones: a task list, a command-line expense tracker, two browser games, a hackathon entry and a gym application prototype.',
    'I like to separate the rules from the screens. Merging progress from two devices, or checking a registration number, happens in small functions with tests of their own, and the interface is built around them.',
    'I solve problems on LeetCode, Codeforces and CodeChef. My competitive programming journey is still young, and I treat every contest as practice for thinking clearly against the clock.',
  ],
  facts: [
    { term: 'Based in', detail: 'Bhubaneswar, Odisha, India' },
    { term: 'Studying', detail: 'MCA at OUTR, 2025 to 2027' },
    { term: 'Before that', detail: 'B.Sc. in IT and Management, 2021 to 2024' },
    { term: 'Works with', detail: 'React, TypeScript, JavaScript, Java, SQL and Supabase' },
    { term: 'Looking for', detail: 'A Frontend Developer or Software Engineer role' },
    { term: 'Also open to', detail: 'Internships and collaborations' },
    { term: 'Interests', detail: 'Full-stack development, competitive programming, AI, open source' },
  ],
};
