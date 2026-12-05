const router = require('express').Router();

// Edit this once; frontend reads it from the API.
const profile = {
  name: 'Hina Rani',
  title: 'MERN Stack Developer',
  tagline: 'MERN stack developer with 1 year of hands-on experience building responsive web apps, real-time interfaces and REST APIs.',
  education: [{ school: 'Islamia Govt. Girls College, Saddar, Karachi', degree: 'Bachelor of Commerce (B.Com)', note: '2024 to 2028, in progress' }],
  certificates: [
    {
      title: 'AI Fundamentals',
      issuer: 'Google, offered through Coursera',
      date: 'Nov 26, 2026',
      verify: 'https://coursera.org/verify/3UNGHFP7A6OB',
      file: 'certificates/google-ai-fundamentals.pdf',
    },
  ],
  skills: {
    Frontend: [['React.js', 78], ['JavaScript', 80], ['HTML5 & CSS3', 90], ['Tailwind CSS', 80], ['TypeScript', 60]],
    Backend: [['Node.js', 65], ['Express.js', 62], ['MongoDB', 62], ['Firebase', 70]],
    Tools: [['Git & GitHub', 72], ['Figma', 60], ['Vercel', 68], ['AI prompting tools', 75]],
  },
  timeline: [
    { year: '2025', title: 'Started at SMIT', text: 'Diploma in Web and Mobile App Development (MERN Stack) at Saylani Mass IT Training.' },
    { year: 'Internship', title: 'Web Development Intern, CodeAlpha', text: 'Built responsive UI components with React.js and Tailwind CSS, and deployed live projects using Git.' },
    { year: 'FemHACK-2026', title: 'Hackathon participant', text: 'Eight hours of coding with a team to build working web solutions under a deadline.' },
    { year: 'Nov 2026', title: 'Google AI Fundamentals', text: 'Completed the Google course on Coursera and earned a verifiable certificate.' },
  ],
  links: {
    github: 'https://github.com/hina-rani875',
    linkedin: 'https://www.linkedin.com/in/hina-rani-58ab33388',
    email: 'hinaranialishare@gmail.com',
  },
};

router.get('/', (req, res) => res.json(profile));
module.exports = router;
