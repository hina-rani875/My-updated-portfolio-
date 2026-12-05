const router = require('express').Router();
const Project = require('../models/Project');

const seed = [
  { title: 'Glide Chat', description: 'Real-time chat app with a messaging interface and status/story updates, built and deployed from scratch.', tech: ['HTML', 'CSS', 'JavaScript'], featured: true, order: 1 },
  { title: 'Eduford University Website', description: 'Multi-section university portal with interactive navigation, courses and campus pages.', tech: ['React', 'JavaScript', 'HTML', 'CSS'], featured: true, order: 2 },
  { title: 'VYBE Music Player', description: 'Responsive music player with play, pause and track controls.', tech: ['HTML', 'Tailwind CSS', 'JavaScript'], order: 3 },
  { title: 'All Games App', description: 'Several classic games combined in one responsive interface.', tech: ['JavaScript', 'HTML', 'CSS'], order: 4 },
  { title: 'Developer Portfolio', description: 'Dark-UI portfolio that shows technical skills and live GitHub projects.', tech: ['React', 'Node', 'Express', 'MongoDB'], order: 5 },
];

router.get('/', async (req, res) => {
  try {
    if ((await Project.countDocuments()) === 0) await Project.insertMany(seed);
    res.json(await Project.find().sort({ order: 1 }));
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
