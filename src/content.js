// ------------------------------------------------------------
// All site copy lives here. Edit text, add projects or chart
// events without touching any layout code.
// Text is taken from the Figma "Website Design" page.
// ------------------------------------------------------------

export const hero = {
  title: 'Lambda',
  lines: [
    'Building the future of technology at IIT Hyderabad.',
    'Join us in creating innovative solutions and shaping tomorrow’s digital landscape.',
  ],
}

export const pillars = [
  { icon: 'dev', title: 'Development', body: 'Building innovative web and mobile applications with cutting-edge technologies' },
  { icon: 'design', title: 'Design', body: 'Creating beautiful user interfaces with modern design principles' },
  { icon: 'community', title: 'Community', body: 'Growing together through collaboration and knowledge sharing' },
  { icon: 'innovation', title: 'Innovation', body: 'Pushing boundaries with creative solutions and new technologies' },
]

// ---------- Projects (Projects page, Home "Our Work", project detail pages) ----------
// status: 'ongoing' | 'complete'. `tech` drives the filter chips on the Projects page.
// Descriptions, dates, links and the extra tech values are placeholders — replace with real ones.
const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'

export const projectsList = [
  { slug: 'dashboard', org: 'IIT Hyderabad', name: 'Dashboard', status: 'ongoing', tech: ['React', 'TypeScript', 'Tailwind'], date: '2022-03-18', read: '1 Min Read', summary: 'Description of project', body: LOREM, demo: '#', repo: '#' },
  { slug: 'krc', org: 'IIT Hyderabad', name: 'KRC', status: 'ongoing', tech: ['React', 'TypeScript', 'Vue'], date: '2022-05-02', read: '2 Min Read', summary: 'Description of project', body: LOREM, demo: '#', repo: '#' },
  { slug: 'main-gate', org: 'IIT Hyderabad', name: 'Main Gate', status: 'ongoing', tech: ['React', 'TypeScript', 'StyleX'], date: '2022-08-11', read: '1 Min Read', summary: 'Description of project', body: LOREM, demo: '#', repo: '#' },
  { slug: 'room-booking', org: 'IIT Hyderabad', name: 'Room Booking', status: 'complete', tech: ['React', 'TypeScript', 'SolidJS'], date: '2021-11-20', read: '2 Min Read', summary: 'Description of project', body: LOREM, demo: '#', repo: '#' },
  { slug: 'sci-tech-website', org: 'IIT Hyderabad', name: 'Sci-Tech Website', status: 'complete', tech: ['Astro', 'TypeScript', 'Svelte', 'Sveltekit'], date: '2021-09-01', read: '3 Min Read', summary: 'Description of project', body: LOREM, demo: '#', repo: '#' },
  { slug: 'year-book', org: 'IIT Hyderabad', name: 'Year Book', status: 'complete', tech: ['React', 'JavaScript', 'Tailwind'], date: '2021-04-14', read: '2 Min Read', summary: 'Description of project', body: LOREM, demo: '#', repo: '#' },
]
export const projectTech = ['Astro', 'JavaScript', 'TypeScript', 'Tailwind', 'SolidJS', 'React', 'StyleX', 'Svelte', 'Sveltekit', 'Vue']
export const projectsIntro = 'Cool stuff we’ve built—innovative, bold, and thoughtfully made.'

// Home "Our Work" uses the same list, split by status
export const projects = {
  ongoing: projectsList.filter((p) => p.status === 'ongoing').map((p) => ({ ...p, tags: ['react', 'typescript'] })),
  complete: projectsList.filter((p) => p.status === 'complete').map((p) => ({ ...p, tags: ['react', 'typescript'] })),
}

// Placeholder posts until the real blog is wired up
export const blogs = {
  ongoing: [
    { org: 'Engineering', name: 'Shipping KRC', tags: ['react'] },
    { org: 'Design', name: 'Our design system', tags: ['typescript'] },
    { org: 'Community', name: 'Winter of Code', tags: ['react'] },
  ],
  complete: [
    { org: 'Engineering', name: 'Hackathon recap', tags: ['react'] },
    { org: 'Design', name: 'Year Book visuals', tags: ['typescript'] },
    { org: 'Community', name: 'Tech talk series', tags: ['react'] },
  ],
}

export const tagLabels = { react: 'React', typescript: 'TypeScript' }

// Contributions block: one row per kind of work, one column per week, ending at `end`.
// Rows are grouped in three purple bands; `hue` is the band's oklch hue, `rate` how
// busy it runs. Weekly counts are placeholders made up in Contributions.jsx; a week with
// an event of the band's `type` (or a milestone) gets a lift and a tick above it.
export const contributions = {
  weeks: 52,
  bands: [
    { name: 'Build', type: 'code', hue: 285, rate: 1.1, rows: ['Code', 'Reviews', 'Fixes', 'Releases'] },
    { name: 'Make', type: 'design', hue: 305, rate: 0.9, rows: ['Design', 'Docs', 'Research'] },
    { name: 'Share', type: 'community', hue: 325, rate: 0.8, rows: ['Events', 'Talks', 'Mentoring', 'Workshops', 'Outreach'] },
  ],
  range: 'Jun 2024 — Jun 2025',
  title: 'A year of ideas in motion',
  blurb: 'A year of the club’s work, week by week: what we built, made and shared. Ticks mark launches, gatherings and milestones.',
  start: '2024-06-01',
  end: '2025-06-30',
  events: [
    { label: 'Website refresh', date: '2024-06-12', type: 'code', y: 0.28 },
    { label: 'Open-source meetup', date: '2024-07-03', type: 'community', y: 0.42 },
    { label: 'Dashboard beta', date: '2024-07-24', type: 'code', y: 0.16 },
    { label: 'Design system sprint', date: '2024-08-15', type: 'design', y: 0.58 },
    { label: 'Main Gate launched', date: '2024-09-02', type: 'milestone', y: 0.34 },
    { label: 'Tech talk series', date: '2024-09-28', type: 'community', y: 0.72 },
    { label: 'Room booking alpha', date: '2024-10-11', type: 'code', y: 0.4 },
    { label: 'Product critique', date: '2024-11-06', type: 'design', y: 0.8 },
    { label: 'Annual Hackathon', date: '2024-12-14', type: 'milestone', y: 0.56 },
    { label: 'Winter of Code', date: '2025-01-09', type: 'community', y: 0.24 },
    { label: 'KRC release', date: '2025-02-01', type: 'code', y: 0.47 },
    { label: 'Research workshop', date: '2025-03-08', type: 'design', y: 0.76 },
    { label: 'Sci-Tech preview', date: '2025-04-17', type: 'code', y: 0.44 },
    { label: 'Code for a Cause', date: '2025-05-03', type: 'community', y: 0.66 },
    { label: 'Year Book shipped', date: '2025-05-25', type: 'milestone', y: 0.3 },
    { label: 'New season planning', date: '2025-06-10', type: 'design', y: 0.6 },
  ],
}

export const impact = [
  { icon: 'impact-projects', value: 20, suffix: '+', title: 'Active Projects', body: 'Innovative Solutions in Development' },
  { icon: 'impact-members', value: 50, suffix: '+', title: 'Club Members', body: 'Passionate developers and designers' },
  { icon: 'impact-workshops', value: 100, suffix: '+', title: 'Workshops', body: 'Technical sessions conducted' },
  { icon: 'impact-tech', value: 10, suffix: '+', title: 'Technologies', body: 'Modern tech stack expertise' },
]

// ---------- About page ----------
export const about = {
  intro: 'Lambda is the premier developer club at IIT Hyderabad, fostering innovation and technical excellence. Our community of passionate coders, designers, and tech enthusiasts work together to push the boundaries of what’s possible in software development.',
  achievements: [
    { icon: 'impact-members', value: 40, label: 'Active Members' },
    { icon: 'impact-projects', value: 25, label: 'Projects Completed' },
    { icon: 'impact-workshops', value: 15, label: 'Hackathons Won' },
    { icon: 'impact-tech', value: 100, label: 'Technologies' },
  ],
  events: [
    { date: '9/15/25', title: 'Annual Hackathon', body: '48 hour coding marathon with exciting prizes.' },
    { date: '9/15/25', title: 'Tech Talk Series', body: 'Industry experts share insights on emerging technologies' },
    { date: '9/15/25', title: 'Code for a Cause', body: 'Developing solutions for local non-profit organizations' },
    { date: '9/15/25', title: 'Winter of Code', body: 'Month-long program to contribute to open source projects' },
  ],
  testimonials: [
    { name: 'Adhith T', role: 'Club Head', quote: 'Lambda has been an incredible platform for growth and innovation. It’s amazing to see how our members collaborate and create cutting-edge projects.' },
    { name: 'Zara Khan', role: 'Web Development', quote: 'Lambda has been an incredible platform for growth and innovation. It’s amazing to see how our members collaborate and create cutting-edge projects.' },
  ],
}

// ---------- Blog page ----------
// Posts are placeholders (the Figma repeats one DuckDB post). Replace with real posts.
export const blogIntro = 'Sharing our thoughts and experiences on topics we love'
export const blogTags = ['API', 'Automation', 'CI/CD', 'CORS', 'DevOps', 'DevTools', 'DNS', 'Git', 'GitHub', 'GitHub Actions', 'Google Apps Script', 'Just', 'Linux', 'Make', 'Networking', 'Security']
export const blogPosts = [
  { date: '2025-10-17', title: 'DuckDB: The Hidden Gem Powering the New Era of Local Data Analytics', blurb: 'A practical introduction to DuckDB, the "SQLite for analytics"', tags: ['API', 'DevTools'] },
  { date: '2025-09-30', title: 'Shipping Faster with GitHub Actions', blurb: 'How we cut our deploy time in half with reusable workflows', tags: ['GitHub Actions', 'CI/CD', 'Automation'] },
  { date: '2025-09-02', title: 'CORS, Finally Explained', blurb: 'Why the browser blocks your request and how to fix it properly', tags: ['CORS', 'API', 'Security'] },
  { date: '2025-08-12', title: 'A Makefile for Every Project', blurb: 'Make and Just as the friendliest task runners you are not using yet', tags: ['Make', 'Just', 'DevTools'] },
  { date: '2025-07-21', title: 'DNS in Ten Minutes', blurb: 'What really happens between typing a URL and seeing a page', tags: ['DNS', 'Networking'] },
  { date: '2025-06-18', title: 'Git Habits That Save Your Weekend', blurb: 'Small workflow changes that keep history clean and reviews quick', tags: ['Git', 'GitHub'] },
  { date: '2025-05-09', title: 'Automating Club Ops with Apps Script', blurb: 'Forms, sheets and emails that run themselves', tags: ['Google Apps Script', 'Automation'] },
  { date: '2025-04-01', title: 'Hardening a Linux Server on Day One', blurb: 'The checklist we run on every new club machine', tags: ['Linux', 'Security', 'DevOps'] },
]

// ---------- Team page ----------
const person = (name = 'Kamal Koushik Duppalapudi', role = 'Core') => ({ name, role, email: '#', github: '#', linkedin: '#' })
const many = (n, role) => Array.from({ length: n }, () => person(undefined, role))
export const teamYears = ['Team 2025-26']
export const team = {
  'Team 2025-26': [
    { id: 'mentors', title: 'Mentors', members: many(4, 'Core') },
    { id: 'club-heads', title: 'Club Heads', members: many(5, 'Core') },
    { id: 'core-members', title: 'Core Members', members: many(11, 'Core') },
    { id: 'ui-ux', title: 'UI/UX Team', members: many(2, 'Core') },
  ],
}

export const footer = {
  tagline: 'The Software Club of IITH',
  status: 'All systems operational',
  copyright: '© 2025 | All rights reserved',
  links: ['Terms', 'Privacy', 'Contact Us'],
}
