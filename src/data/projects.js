/*
 * Projects. Every feature listed under `features` was checked in the source code or the running
 * app; anything that is not built yet belongs in `notYet`. Screenshots are real captures.
 */

const shot = (file, caption, alt) => ({ src: `/images/projects/${file}.webp`, caption, alt });

export const majorProjects = [
  {
    id: 'daily-task-manager',
    name: 'Daily Task Manager',
    subtitle: 'A 180-day plan for software engineering interviews',
    live: 'https://dailytaskmangers.vercel.app/',
    source: 'https://github.com/biswaranjanmohapatra/dailytaskmangers',
    tone: 'film',
    devices: { src: '/images/projects/daily-task-manager-devices.webp', alt: 'Daily Task Manager open on a laptop and a phone' },
    overview:
      'Inside the app it is called SDE Prep OS. It turns six months of Java, DSA, SQL, operating systems, DBMS and networking into dated days, then shows exactly what to do today.',
    problem:
      'Interview preparation is scattered over problem sheets, courses and notes. The hard part is deciding what to study today, and remembering what to revise next week.',
    users: 'Students and job seekers preparing for software engineering interviews.',
    solution:
      'You choose a start date and how many hours you can study. The planner lays out 180 days, gives each one a fixed list of tasks, and carries unfinished work forward. Progress is saved on the device first, then synced to your account.',
    features: [
      'Dated 180-day roadmap with a fixed daily plan and carry-forward',
      '1,269 coding questions from four sources, including Striver’s A2Z sheet',
      'Revision queue, calendar, streaks and progress analytics',
      'Email and Google sign-in, with progress synced per user',
      'Backups you can export and import as a file',
      'Android app from the same code base, with native reminders',
    ],
    notYet: 'Push notifications sent from a server are not built yet. Reminders run on the device.',
    architecture: [
      { part: 'Interface', detail: 'React 19 and TypeScript on TanStack Start' },
      { part: 'On the device', detail: 'Versioned local store with migrations' },
      { part: 'In the cloud', detail: 'Supabase sign-in and per-user sync' },
      { part: 'On the phone', detail: 'Capacitor shell with Android reminders' },
    ],
    approach:
      'Every change is saved on the device first and synced to the account afterwards. Work goes through pull requests with automated tests, and a GitHub Actions workflow builds the Android app.',
    stack: ['TypeScript', 'React 19', 'TanStack Start', 'Tailwind CSS', 'Radix UI', 'Supabase', 'Capacitor', 'GitHub Actions'],
    screens: [
      { step: 'overview', ...shot('daily-task-manager-dashboard', 'Dashboard', 'Daily Task Manager dashboard: day 1 of 180, today’s twelve tasks and overall progress') },
      { step: 'problem', ...shot('daily-task-manager-roadmap', 'Six-month roadmap', 'Roadmap page: the six-month plan with each day’s subjects as cards') },
      { step: 'features', ...shot('daily-task-manager-a2z', 'Striver A2Z tracker', 'Striver A2Z tracker: 495 problems with status, difficulty and links') },
      { step: 'build', ...shot('daily-task-manager-analytics', 'Analytics', 'Analytics page: streaks, items finished this week and weekly output') },
    ],
    phone: [
      shot('daily-task-manager-mobile', 'Dashboard on a phone', 'Daily Task Manager dashboard on a phone'),
      shot('daily-task-manager-mobile-today', 'Today’s plan on a phone', 'Today’s plan on a phone: 9 of 12 tasks completed'),
    ],
    captureNote: 'Screens captured from the app running on 26 December 2026 with a sample plan.',
  },
  {
    id: 'unc-itm',
    name: 'UNC ITM',
    subtitle: 'A batch site and student portal for my college department',
    live: 'https://unc-itm.vercel.app/',
    source: 'https://github.com/biswaranjanmohapatra/adaspur-itm-batch-site',
    tone: 'navy',
    devices: { src: '/images/projects/unc-itm-devices.webp', alt: 'UNC ITM on a laptop, with its lamp sign-in page on a phone in front' },
    overview:
      'A tribute site and student portal for the B.Sc. ITM batches of Udayanath Autonomous College of Science and Technology, Adaspur, the department I graduated from.',
    problem:
      'Five batches of one department, with no shared place for their students, messages and memories.',
    users: 'Students of the five B.Sc. ITM batches from 2021–24 to 2025–28, and the site’s administrators.',
    solution:
      'A public landing page presents the department and its batches. Students register, confirm their email and sign in to a dashboard with their batch’s messages and student profiles. Administration sits on a separate, restricted page.',
    features: [
      'Registration with validated fields and email confirmation',
      'A lamp on the sign-in page: its switch turns on the light and the form',
      'Protected dashboard with batch messages and student profiles',
      'Administrator page that ordinary accounts cannot open',
      'Forgotten-password and reset flow',
      'Database rules that decide what each account may read',
    ],
    notYet: null,
    architecture: [
      { part: 'Interface', detail: 'React 18 and TypeScript, built with Vite' },
      { part: 'Accounts', detail: 'Supabase Auth with email confirmation' },
      { part: 'Data', detail: 'Postgres with row-level security' },
      { part: 'Glue', detail: 'A trigger creates the student record with the account' },
    ],
    approach:
      'Access rules live in the database, not only in the interface. Registration and profile rules sit in small modules of their own, covered by unit tests, and dashboard data goes through a query cache.',
    stack: ['TypeScript', 'React 18', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Supabase', 'TanStack Query', 'Framer Motion', 'Vitest'],
    screens: [
      { step: 'overview', ...shot('unc-itm-home', 'Landing page', 'UNC ITM landing page: the college crest and name in white and gold on navy') },
      { step: 'problem', ...shot('unc-itm-batches', 'The five batches', 'Batch selection: five cards from 2021–2024 to 2025–2028') },
      { step: 'features', ...shot('unc-itm-login', 'Sign-in page', 'Sign-in page with an animated desk lamp above the form') },
      { step: 'build', ...shot('unc-itm-register', 'Registration', 'Registration form under the same lamp: name, registration number, email and mobile number') },
    ],
    phone: [
      shot('unc-itm-mobile-login-off', 'Lamp off', 'Sign-in page on a phone with the lamp off: no form, only the switch'),
      shot('unc-itm-mobile-login', 'Lamp on', 'The same page with the lamp on: the sign-in form has appeared'),
      shot('unc-itm-mobile', 'Landing page on a phone', 'UNC ITM landing page on a phone'),
    ],
    captureNote: 'Screens captured from the site’s own code running locally on 26 December 2026.',
  },
];

export const projectFilters = ['All', 'JavaScript', 'Python', 'TypeScript'];

export const moreProjects = [
  {
    id: 'todo-list',
    name: 'To-Do List',
    year: 2026,
    kind: 'Web app',
    tags: ['JavaScript'],
    stack: ['JavaScript', 'HTML5', 'CSS3', 'localStorage'],
    summary: 'Create, edit, complete and delete tasks. They stay in the browser between visits, with no backend.',
    points: ['Full CRUD in plain JavaScript', 'Persistent storage with localStorage', 'Tasks update on the page in real time'],
    links: [],
    note: 'Source not public yet',
  },
  {
    id: 'expense-tracker',
    name: 'Expense Tracker',
    year: 2026,
    kind: 'Command line',
    tags: ['Python'],
    stack: ['Python', 'SQLite', 'SQL'],
    summary: 'Records spending from the terminal and reports it by month and by category, using SQL aggregates.',
    points: ['Full CRUD over a SQLite database', 'Monthly and category reports with GROUP BY', 'CSV export, validation and error handling'],
    links: [],
    note: 'Source not public yet',
  },
  {
    id: 'tic-tac-toe',
    name: 'Tic Tac Toe',
    year: 2026,
    kind: 'Browser game',
    tags: ['JavaScript'],
    stack: ['JavaScript', 'HTML5', 'CSS3'],
    summary: 'Two players, one board. The game spots a win, a draw and an occupied square.',
    points: ['Win and draw detection', 'Occupied squares are locked', 'New game and reset'],
    image: { src: '/images/projects/tic-tac-toe.webp', alt: 'Tic Tac Toe board in play: three O and two X on a green page' },
    links: [
      {
        label: 'Source',
        href: 'https://github.com/biswaranjanmohapatra/javascrpit/tree/main/tic%20tac%20toe%20game',
      },
    ],
  },
  {
    id: 'rock-paper-scissors',
    name: 'Rock Paper Scissors',
    year: 2026,
    kind: 'Browser game',
    tags: ['JavaScript', 'TypeScript'],
    stack: ['JavaScript', 'HTML5', 'CSS3'],
    summary: 'You against a computer that picks at random, with the score kept live.',
    points: ['Random computer opponent', 'Live score and instant result', 'Every outcome covered'],
    image: { src: '/images/projects/rock-paper-scissors.webp', alt: 'Rock Paper Scissors, React version: the player leads the computer' },
    links: [{ label: 'Source, React version', href: 'https://github.com/biswaranjanmohapatra/rockpaper-scissors' }],
  },
  {
    id: 'studystreak',
    name: 'StudyStreak',
    year: 2026,
    kind: 'Team hackathon',
    tags: ['TypeScript'],
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS', 'Flagsmith'],
    summary: 'Team Havoc’s entry for a Flagsmith experimentation hackathon: a study-habit landing page that runs an A/B test.',
    points: ['One experiment on social proof, switched by a feature flag', 'Unit tests with Vitest', 'A demo page: it does not create accounts'],
    image: { src: '/images/projects/studystreak.webp', alt: 'StudyStreak landing page: Build Better Habits. Achieve More.' },
    links: [
      { label: 'Live demo', href: 'https://studystreak-havoc.vercel.app' },
      { label: 'Source', href: 'https://github.com/biswaranjanmohapatra/Havoc-3.0' },
    ],
  },
  {
    id: 'evo-fitness',
    name: 'EVO Fitness',
    year: 2026,
    kind: 'Prototype',
    tags: ['TypeScript'],
    stack: ['React', 'TypeScript', 'Supabase'],
    summary: 'A gym-management prototype with separate dashboards for members, trainers and administrators.',
    points: ['Three roles, three dashboards', 'Workout, diet and trainer pages', 'Prototype: the member figures and reviews on it are sample content'],
    image: { src: '/images/projects/evo-fitness.webp', alt: 'EVO Fitness home page with member, trainer and administrator sign-in' },
    links: [
      { label: 'Live demo', href: 'https://fitconnect-pro-pearl.vercel.app' },
      { label: 'Source', href: 'https://github.com/biswaranjanmohapatra/fitconnect-pro' },
    ],
  },
];
