/* Project facts are shown only when supplied or verified. */
window.portfolioProjects = [
  {
    id: 'smart-manufacturing',
    title: 'Smart Manufacturing Monitor',
    description: 'An IoT workflow exploring sensor health, anomaly review, risk assessment, and maintenance guidance.',
    ownerRole: '',
    learned: '',
    stack: ['IoT', 'AI', 'Explainable AI'],
    status: 'Ongoing',
    categories: ['AI'],
    visual: 'manufacturing',
    repo: '',
    demo: 'manufacturing'
  },
  {
    id: 'think-again',
    title: 'Think Again',
    description: '',
    ownerRole: '',
    learned: '',
    stack: [],
    status: '',
    categories: [],
    visual: 'thinking',
    repo: '',
    demo: '',
    hidden: true
  },
  {
    id: 'library-management',
    title: 'Library Management System',
    description: 'A C repository fork for a console-based library-management system. Its upstream README lists adding, listing, removing, and issuing books.',
    ownerRole: 'Forked and published under my GitHub profile.',
    learned: '',
    stack: ['C'],
    status: 'Repository',
    categories: ['C'],
    visual: 'library',
    repo: 'LMS-Library-Management-System',
    demo: 'library'
  },
  {
    id: 'linear-search',
    title: 'Linear Search in C',
    description: 'A C program that checks array values in sequence until it finds a target or reaches the end.',
    ownerRole: 'Repository published under my GitHub profile.',
    learned: '',
    stack: ['C', 'Algorithms'],
    status: 'Repository',
    categories: ['C'],
    visual: 'search',
    repo: 'Linear-Search-with-c',
    demo: 'visualizer'
  }
];

window.portfolioSkillMap = {
  C: ['library-management', 'linear-search'],
  Algorithms: ['linear-search'],
  IoT: ['smart-manufacturing'],
  AI: ['smart-manufacturing'],
  'Explainable AI': ['smart-manufacturing']
};

window.skillLevels = {
  C: 'Learning', Java: 'Learning', Python: 'Learning', JavaScript: 'Learning',
  HTML: 'Learning', CSS: 'Learning', SQL: 'Learning', Databases: 'Learning',
  Algorithms: 'Learning', OOP: 'Learning', 'Requirements & UML': 'Learning',
  Networking: 'Learning', 'Problem solving': 'Learning', Communication: 'Learning',
  Collaboration: 'Learning', IoT: 'Exploring', AI: 'Exploring', 'Explainable AI': 'Exploring'
};
