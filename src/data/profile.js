/* Personal information, links and navigation. Change it here and the whole site follows. */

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
  github: 'https://github.com/biswaranjanmohapatra',
  linkedin: 'https://www.linkedin.com/in/biswa-ranjan-mohapatra-726417382/',
  leetcode: 'https://leetcode.com/u/biswa_ranjan_mohapatra_10/',
  codeforces: 'https://codeforces.com/profile/Biswa_Ranjan',
  codechef: 'https://www.codechef.com/users/biswa_ranjan_7',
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
 * The CV contains a phone number, so no PDF is published until Biswa approves one.
 * To publish: put the approved file at public/resume/Biswa_Ranjan_Mohapatra_Resume.pdf
 * and set `published` to true. Every resume button on the site then downloads it.
 */
export const resume = {
  published: false,
  url: '/resume/Biswa_Ranjan_Mohapatra_Resume.pdf',
  downloadFilename: 'Biswa_Ranjan_Mohapatra_Resume.pdf',
};

export const about = {
  statement:
    'I build practical web applications, and I sharpen the thinking behind them with data structures and algorithms.',
  paragraphs: [
    'I am pursuing a Master of Computer Applications at Odisha University of Technology and Research, Bhubaneswar. Before that I completed a Bachelor’s degree in Information Technology and Management at Udayanath Autonomous College, Adaspur.',
    'I am passionate about software development, frontend engineering, data structures and algorithms, and building practical applications that solve real-world problems. I have built responsive web applications with JavaScript, HTML, CSS, browser APIs and modern development tools, and I have worked with Python, SQL databases, version control and deployment.',
    'I keep improving through coding practice, personal projects, certifications and learning modern technologies.',
  ],
  facts: [
    { term: 'Based in', detail: 'Bhubaneswar, Odisha, India' },
    { term: 'Studying', detail: 'MCA at OUTR, 2025 to 2027' },
    { term: 'Before that', detail: 'B.Sc. in IT and Management, 2021 to 2024' },
    { term: 'Looking for', detail: 'A Frontend Developer or Software Engineer role' },
    { term: 'Also open to', detail: 'Internships and collaborations' },
    { term: 'Interests', detail: 'Frontend and full-stack development, competitive programming, AI, open source' },
  ],
};
