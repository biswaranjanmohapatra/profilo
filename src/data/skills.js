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
    title: 'Frontend Development',
    line: 'Interfaces, interaction and layout.',
    skills: [
      { name: 'React.js', icon: 'react', level: 'built', where: 'Component-based interfaces of SDE Prep OS, UNC ITM and this site' },
      { name: 'DOM Manipulation', icon: 'tree', level: 'built', where: 'Board, turns and win check of Tic Tac Toe, without a framework' },
      { name: 'Browser APIs', icon: 'window', level: 'built', where: 'Storage and notifications in SDE Prep OS' },
      { name: 'Responsive Web Design', icon: 'devices', level: 'built', where: 'Phone, tablet and desktop layouts in both featured projects and this site' },
      { name: 'Event-Driven Programming', icon: 'pointer', level: 'built', where: 'Clicks and turns in Tic Tac Toe and Rock Paper Scissors' },
      { name: 'REST API Integration', icon: 'exchange', level: 'built', where: 'Codeforces and GitHub figures on this site' },
      { name: 'Tailwind CSS', icon: 'tailwindcss', level: 'built', where: 'Styling and breakpoints of SDE Prep OS and UNC ITM' },
    ],
  },
  {
    id: 'languages',
    layer: 'keys',
    part: 'Keyboard',
    title: 'Programming Languages',
    line: 'What I write software in.',
    skills: [
      { name: 'Java', icon: 'java', level: 'built', where: '199 of my 203 solved LeetCode problems' },
      { name: 'JavaScript', icon: 'javascript', level: 'built', where: 'Logic of Tic Tac Toe, Rock Paper Scissors and To-Do List, and all of this site' },
      { name: 'TypeScript', icon: 'typescript', level: 'built', where: 'Typed data models in SDE Prep OS and UNC ITM' },
      { name: 'Python', icon: 'python', level: 'built', where: 'Expense Tracker on the command line, plus two Cisco courses' },
      { name: 'SQL', icon: 'table', level: 'built', where: 'Monthly and category reports in Expense Tracker' },
      { name: 'HTML5', icon: 'html5', level: 'built', where: 'Page structure of every web project' },
      { name: 'CSS3', icon: 'css', level: 'built', where: 'Layout and animation of this site and the JavaScript games' },
    ],
  },
  {
    id: 'fundamentals',
    layer: 'board',
    part: 'Logic board',
    title: 'Computer Science Fundamentals',
    line: 'Algorithms, systems and theory.',
    skills: [
      { name: 'Data Structures and Algorithms', icon: 'binary', level: 'built', where: '250 problems on LeetCode, Codeforces and CodeChef' },
      { name: 'Object-Oriented Programming', icon: 'boxes', level: 'studied', where: 'MCA coursework, practised in Java' },
      { name: 'Database Management Systems', icon: 'database', level: 'studied', where: 'MCA coursework' },
      { name: 'Operating Systems', icon: 'cpu', level: 'studied', where: 'Interview preparation, tracked in SDE Prep OS' },
      { name: 'Computer Networks', icon: 'network', level: 'studied', where: 'Three CCNA course certificates' },
      { name: 'Computer Architecture', icon: 'circuit', level: 'studied', where: 'MCA coursework' },
      { name: 'Artificial Intelligence', icon: 'brain', level: 'studied', where: 'MCA coursework and two Cisco courses' },
      { name: 'Machine Learning fundamentals', icon: 'scatter', level: 'learning', where: 'Data science and AI courses' },
    ],
  },
  {
    id: 'data',
    layer: 'ssd',
    part: 'Storage',
    title: 'Backend & Databases',
    line: 'Servers, data and storage.',
    skills: [
      { name: 'Supabase', icon: 'supabase', level: 'built', where: 'Sign-in and synced progress in SDE Prep OS, accounts and student records in UNC ITM' },
      { name: 'SQLite', icon: 'sqlite', level: 'built', where: 'Stores the records of Expense Tracker' },
      { name: 'MySQL', icon: 'server', level: 'built', where: 'SQL problems solved on LeetCode' },
      { name: 'Node.js', icon: 'nodejs', level: 'built', where: 'Server of my gym application prototype' },
      { name: 'Prisma', icon: 'prisma', level: 'built', where: 'Data models for members, workouts and bookings in my gym application prototype' },
      { name: 'Neon Database', icon: 'neon', level: 'built', where: 'Hosted PostgreSQL for my gym application prototype' },
      { name: 'localStorage', icon: 'drive', level: 'built', where: 'Working copy of all progress in SDE Prep OS, tasks in To-Do List' },
      { name: 'Session Storage', icon: 'hourglass', level: 'built', where: 'Remembers the batch you picked in UNC ITM' },
    ],
  },
  {
    id: 'tools',
    layer: 'bottom',
    part: 'Chassis',
    title: 'Tools & Platforms',
    line: 'Development workflow, infrastructure and deployment.',
    skills: [
      { name: 'Git', icon: 'git', level: 'built', where: 'Version history of every project' },
      { name: 'GitHub', icon: 'github', level: 'built', where: '19 public repositories, pull requests on both featured projects' },
      { name: 'GitHub Actions', icon: 'githubactions', level: 'built', where: 'Builds and tests the Android app of SDE Prep OS' },
      { name: 'Vite', icon: 'vite', level: 'built', where: 'Development server and production builds of UNC ITM, SDE Prep OS and this site' },
      { name: 'Vercel', icon: 'vercel', level: 'built', where: 'Hosts SDE Prep OS, UNC ITM, StudyStreak, EVO Fitness and this site' },
      { name: 'VS Code', icon: 'vscode', level: 'built', where: 'Editor for web projects' },
      { name: 'IntelliJ IDEA', icon: 'intellijidea', level: 'built', where: 'Editor for Java' },
      { name: 'Cursor', icon: 'cursor', level: 'built', where: 'Editor with AI assistance' },
    ],
  },
];

/* "Currently learning": presented as learning, not as expertise. Each entry reads as "topic, detail." */
export const currentLearning = [
  { topic: 'Java and DSA', detail: 'with problems from Striver’s A2Z sheet' },
  { topic: 'Frontend engineering', detail: 'for interfaces that work on every screen' },
  { topic: 'React development', detail: 'now with TanStack Start and TypeScript' },
  { topic: 'Database management', detail: 'from SQL to row-level security' },
  { topic: 'Computer networks', detail: 'after three CCNA courses' },
  { topic: 'Operating systems', detail: 'a track in SDE Prep OS' },
  { topic: 'Artificial intelligence', detail: 'in my MCA and two Cisco courses' },
  { topic: 'Machine learning', detail: 'starting with the fundamentals' },
  { topic: 'Open-source development', detail: 'where I am looking for a first contribution' },
];
