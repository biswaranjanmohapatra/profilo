/*
 * Projects. Every feature listed under `features` was checked in the source code or the running
 * app; anything that is not built yet belongs in `planned`. Screenshots are real captures.
 */

const shot = (file, caption, alt) => ({ src: `/images/projects/${file}.webp`, caption, alt });

export const majorProjects = [
  {
    id: 'sde-prep-os',
    name: 'SDE Prep OS',
    subtitle: 'Daily Task Manager',
    line: 'Software engineering preparation, daily study management and coding practice in one application.',
    live: 'https://dailytaskmangers.vercel.app/',
    source: 'https://github.com/biswaranjanmohapatra/dailytaskmangers',
    tone: 'film',
    devices: { src: '/images/projects/sde-prep-os-devices.webp', alt: 'SDE Prep OS open on a laptop and a phone' },
    overview: 'A planner that turns six months of Java, DSA, SQL, operating systems, DBMS and networking into dated days, and shows exactly what to do today.',
    problem: 'Interview preparation is scattered over problem sheets, courses and notes. The hard part is deciding what to study today, and remembering what to revise next week.',
    users: 'Students and job seekers preparing for software engineering interviews.',
    solution: 'You choose a start date and how many hours you can study. The planner lays out 180 days, gives each one a fixed list of tasks, and carries unfinished work forward.',
    features: [
      'Dated 180-day roadmap with a fixed daily plan and carry-forward',
      '1,269 coding questions from four sources, including Striver’s A2Z sheet',
      'Revision queue, calendar, streaks and progress analytics',
      'Email and Google sign-in, with progress synced per user',
      'Backups you can export and import as a file',
      'Android app from the same code base',
      'Local on-device reminders',
    ],
    planned: 'Server-based push notifications.',
    workflow: [
      { step: 'Plan', detail: 'Choose a start date and your study hours. The 180 days are laid out from there.' },
      { step: 'Study', detail: 'Open today’s list, follow the links and mark each task as solved.' },
      { step: 'Flag', detail: 'Mark what did not stick. It waits in the revision queue.' },
      { step: 'Carry on', detail: 'Unfinished tasks move to the next day. Streaks and analytics follow along.' },
    ],
    architecture: [
      { part: 'Android app', detail: 'A Capacitor shell with native reminders', then: 'shows' },
      { part: 'Interface', detail: 'React 19 and TypeScript on TanStack Start', then: 'saves first to' },
      { part: 'Device store', detail: 'Versioned data in localStorage, with migrations', then: 'then syncs with' },
      { part: 'Supabase', detail: 'Sign-in, and one set of rows per user' },
    ],
    challenges: [
      { title: 'Two devices, one plan', text: 'Progress can change on a laptop and a phone at the same time. For every record the newer change wins, and a task deleted on one device does not come back from the other. The merge rules are pure functions with unit tests.' },
      { title: 'A clock nobody can move', text: 'A streak depends on what day it is. The app takes the time from the server and counts on from there, so changing the phone’s clock does not move it to another day. Offline it uses the device clock.' },
      { title: 'Updates without lost progress', text: 'Saved data has a version. When its shape changes, a migration brings old data along, and a backup copy is written before anything is touched.' },
    ],
    contribution: 'This is my own project: the idea, the study plan, the repository and the deployment. Changes go through pull requests, with automated tests and a GitHub Actions workflow that builds the Android app.',
    stack: ['TypeScript', 'React 19', 'TanStack Start', 'Tailwind CSS', 'Radix UI', 'Supabase', 'Capacitor', 'GitHub Actions'],
    // on the laptop and the phone beside the text
    screens: [
      { step: 'overview', ...shot('sde-prep-os-dashboard', 'Dashboard', 'SDE Prep OS dashboard: day 1 of 180, today’s twelve tasks and overall progress') },
      { step: 'problem', ...shot('sde-prep-os-roadmap', 'Six-month roadmap', 'Roadmap page: the six-month plan with each day’s subjects as cards') },
      { step: 'features', ...shot('sde-prep-os-a2z', 'Striver A2Z tracker', 'Striver A2Z tracker: 495 problems with status, difficulty and links') },
      { step: 'build', ...shot('sde-prep-os-analytics', 'Analytics', 'Analytics page: streaks, items finished this week and weekly output') },
    ],
    phone: [
      shot('sde-prep-os-mobile', 'Dashboard on a phone', 'SDE Prep OS dashboard on a phone'),
      shot('sde-prep-os-mobile-today', 'Today’s plan on a phone', 'Today’s plan on a phone: 9 of 12 tasks completed'),
    ],
    // below the text: only views the devices do not show
    gallery: {
      wide: [
        shot('sde-prep-os-today', 'Today’s Plan, with the streak', 'Today’s Plan in SDE Prep OS: 5 of 9 tasks completed, 3.5 of 8 hours, and a six-day streak on the streak calendar'),
        shot('sde-prep-os-revision', 'Revision queue', 'Revision queue: nine topics from three subjects, flagged to be studied again'),
      ],
      phone: [
        shot('sde-prep-os-mobile-calendar', 'Calendar on a phone', 'Calendar on a phone: six finished days in December, and today in red'),
        shot('sde-prep-os-mobile-analytics', 'Progress on a phone', 'Analytics on a phone: a six-day streak and 45 items finished this week'),
      ],
    },
    captureNote: 'Screens captured from the app running on 26 December 2026 with a sample plan.',
  },
  {
    id: 'unc-itm',
    name: 'UNC ITM',
    subtitle: 'Batch site and student portal',
    line: 'One shared place for the students of my former college department.',
    live: 'https://unc-itm.vercel.app/',
    source: 'https://github.com/biswaranjanmohapatra/adaspur-itm-batch-site',
    tone: 'navy',
    devices: { src: '/images/projects/unc-itm-devices.webp', alt: 'UNC ITM on a laptop, with its lamp sign-in page on a phone in front' },
    overview: 'A tribute site and student portal for the B.Sc. ITM batches of Udayanath Autonomous College of Science and Technology, Adaspur, the department I graduated from.',
    problem: 'Five batches of one department, with no shared place for their students, messages and memories.',
    users: 'Students of the five B.Sc. ITM batches from 2021–24 to 2025–28, and the site’s administrators.',
    solution: 'A public landing page presents the department and its batches. Students register, confirm their email and sign in to a dashboard with their batch’s messages and student profiles. Administration sits on a separate, restricted page.',
    features: [
      'Registration with validated fields and email confirmation',
      'A lamp on the sign-in page: its switch turns on the light and the form',
      'Protected dashboard with batch messages and student profiles',
      'Administrator page that ordinary accounts cannot open',
      'Forgotten-password and reset flow',
      'Database rules that decide what each account may read',
    ],
    planned: null,
    workflow: [
      { step: 'Pick a batch', detail: 'Five cards on the landing page, from 2021–24 to 2025–28.' },
      { step: 'Register', detail: 'The registration number is checked while it is typed. It says which batch a student belongs to.' },
      { step: 'Confirm', detail: 'A link by email activates the account.' },
      { step: 'Sign in', detail: 'Switch on the lamp, enter the password, and the dashboard opens.' },
    ],
    architecture: [
      { part: 'Interface', detail: 'React 18 and TypeScript, built with Vite', then: 'signs in through' },
      { part: 'Supabase Auth', detail: 'Accounts, email confirmation and password reset', then: 'identifies you to' },
      { part: 'Row-level security', detail: 'Rules in the database, checked for every query', then: 'guards' },
      { part: 'Postgres', detail: 'Students, roles and batch messages' },
    ],
    challenges: [
      { title: 'No account without a student', text: 'An account and its student record have to appear together. A database trigger creates both in one transaction, so registration works whether or not email confirmation is switched on.' },
      { title: 'Rules that cannot be skipped', text: 'Hiding a button protects nothing. What an account may read is decided by row-level security in the database, whatever the page shows.' },
      { title: 'Numbers with a meaning', text: 'A registration number carries the batch and the roll number. The checks sit in a small module of their own, covered by unit tests, and explain what is wrong in plain words.' },
    ],
    contribution: 'I started this site for my own department and run it: the idea, the content, the repository and the deployment. Access rules and validation have their own modules and tests.',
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
    gallery: {
      wide: [shot('unc-itm-reset', 'Password reset', 'Password reset page: one field for the email address and a button that sends the link')],
      phone: [
        shot('unc-itm-mobile-register', 'Live validation', 'Registration on a phone: the number 12 is refused, with the expected format written below the field'),
        shot('unc-itm-mobile-batches', 'Batches on a phone', 'Batch selection on a phone: cards in two columns'),
      ],
    },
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
