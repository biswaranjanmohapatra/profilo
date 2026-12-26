/*
 * Skills, grouped by the part of the machine they correspond to in the exploded drawing.
 * `level`: "built" = used in a project or repository, "studied" = coursework or certificate,
 * "learning" = in progress. `where` says where that shows. No percentages: nobody can measure
 * "85% JavaScript".
 */

export const skillLevels = {
  built: 'Hands-on',
  studied: 'Studied',
  learning: 'Learning now',
};

export const skillGroups = [
  {
    id: 'frontend',
    layer: 'display',
    part: 'Display',
    title: 'Frontend development',
    line: 'What people see and touch.',
    skills: [
      { name: 'React.js', icon: 'react', level: 'built', where: 'Both featured projects, and this site' },
      { name: 'DOM Manipulation', level: 'built', where: 'Tic Tac Toe, written without a framework' },
      { name: 'Browser APIs', level: 'built', where: 'Storage and notifications in Daily Task Manager' },
      { name: 'Responsive Web Design', level: 'built', where: 'Every web project' },
      { name: 'Event-Driven Programming', level: 'built', where: 'The JavaScript games' },
      { name: 'REST API Integration', level: 'built', where: 'LeetCode statistics route in Daily Task Manager' },
      { name: 'Tailwind CSS', icon: 'tailwindcss', level: 'built', where: 'Both featured projects, and this site' },
    ],
  },
  {
    id: 'languages',
    layer: 'keys',
    part: 'Keyboard',
    title: 'Programming languages',
    line: 'What I write in.',
    skills: [
      { name: 'Java', icon: 'java', level: 'built', where: '199 of my 203 LeetCode solutions' },
      { name: 'JavaScript', icon: 'javascript', level: 'built', where: 'To-Do List, Tic Tac Toe, Rock Paper Scissors' },
      { name: 'TypeScript', icon: 'typescript', level: 'built', where: 'Daily Task Manager and UNC ITM' },
      { name: 'Python', icon: 'python', level: 'built', where: 'Expense Tracker, plus two Cisco courses' },
      { name: 'SQL', level: 'built', where: 'Expense Tracker reports' },
      { name: 'HTML5', icon: 'html5', level: 'built', where: 'Every web project' },
      { name: 'CSS3', icon: 'css', level: 'built', where: 'Every web project' },
    ],
  },
  {
    id: 'fundamentals',
    layer: 'board',
    part: 'Logic board',
    title: 'Computer science fundamentals',
    line: 'How it thinks.',
    skills: [
      { name: 'Data Structures and Algorithms', level: 'built', where: '203 LeetCode problems solved' },
      { name: 'Object-Oriented Programming', level: 'studied', where: 'MCA coursework, practised in Java' },
      { name: 'Database Management Systems', level: 'studied', where: 'MCA coursework' },
      { name: 'Operating Systems', level: 'studied', where: 'Interview preparation, tracked in my own app' },
      { name: 'Computer Networks', level: 'studied', where: 'Three CCNA course certificates' },
      { name: 'Computer Architecture', level: 'studied', where: 'MCA coursework' },
      { name: 'Artificial Intelligence', level: 'studied', where: 'MCA coursework and two Cisco courses' },
      { name: 'Machine Learning fundamentals', level: 'learning', where: 'Data science and AI courses' },
    ],
  },
  {
    id: 'data',
    layer: 'ssd',
    part: 'Storage',
    title: 'Backend and databases',
    line: 'Where it remembers.',
    skills: [
      { name: 'Supabase', icon: 'supabase', level: 'built', where: 'Sign-in and data for both featured projects' },
      { name: 'SQLite', icon: 'sqlite', level: 'built', where: 'Expense Tracker' },
      { name: 'MySQL', icon: 'mysql', level: 'built', where: 'SQL problems on LeetCode' },
      { name: 'Node.js', icon: 'nodejs', level: 'built', where: 'The API behind a gym app prototype' },
      { name: 'Prisma', icon: 'prisma', level: 'built', where: 'The same prototype' },
      { name: 'Neon Database', icon: 'neon', level: 'built', where: 'Hosted Postgres for that prototype' },
      { name: 'localStorage', level: 'built', where: 'To-Do List and Daily Task Manager' },
      { name: 'Session Storage', level: 'built', where: 'Batch pages of UNC ITM' },
    ],
  },
  {
    id: 'tools',
    layer: 'bottom',
    part: 'Chassis',
    title: 'Tools and platforms',
    line: 'What holds it together.',
    skills: [
      { name: 'Git', icon: 'git', level: 'built', where: 'Every repository' },
      { name: 'GitHub', icon: 'github', level: 'built', where: 'Pull requests on both featured projects' },
      { name: 'GitHub Actions', icon: 'githubactions', level: 'built', where: 'Builds the Android app' },
      { name: 'Vite', icon: 'vite', level: 'built', where: 'Both featured projects, and this site' },
      { name: 'Vercel', icon: 'vercel', level: 'built', where: 'Hosts every live project' },
      { name: 'VS Code', icon: 'vscode', level: 'built', where: 'Code editor' },
      { name: 'IntelliJ IDEA', icon: 'intellijidea', level: 'built', where: 'Java IDE' },
      { name: 'Cursor', icon: 'cursor', level: 'built', where: 'AI code editor' },
    ],
  },
];

/* "Still charging": presented as learning, not as expertise. Each entry reads as "topic, detail." */
export const currentLearning = [
  { topic: 'Java and DSA', detail: 'with problems from Striver’s A2Z sheet' },
  { topic: 'Frontend engineering', detail: 'for interfaces that work on every screen' },
  { topic: 'React development', detail: 'now with TanStack Start and TypeScript' },
  { topic: 'Database management', detail: 'from SQL to row-level security' },
  { topic: 'Computer networks', detail: 'after three CCNA courses' },
  { topic: 'Operating systems', detail: 'a track in my own interview planner' },
  { topic: 'Artificial intelligence', detail: 'in my MCA and two Cisco courses' },
  { topic: 'Machine learning', detail: 'starting with the fundamentals' },
  { topic: 'Open-source development', detail: 'where I am looking for a first contribution' },
];
