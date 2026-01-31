const express = require('express');
const router = express.Router();

// Sample course data
const courses = [
  {
    id: 1,
    title: 'Machine Learning Fundamentals',
    category: 'Data Science',
    description: 'Learn the core concepts of machine learning...',
    duration: 48,
    level: 'Intermediate',
    rating: 4.5
  },
  {
    id: 2,
    title: 'Web Development Bootcamp',
    category: 'Web Development',
    description: 'Master full-stack web development...',
    duration: 72,
    level: 'Beginner',
    rating: 4.2
  },
  {
    id: 3,
    title: 'Advanced Python Programming',
    category: 'Programming',
    description: 'Take your Python skills to the next level...',
    duration: 36,
    level: 'Advanced',
    rating: 4.7
  }
];

// Get personalized recommendations
router.get('/', (req, res) => {
  try {
    // Simulate AI recommendations based on user interests
    const userInterests = ['Data Science', 'Web Development'];
    
    const recommendedCourses = courses.filter(course => 
      userInterests.some(interest => 
        course.category.toLowerCase().includes(interest.toLowerCase())
      )
    );
    
    // If no specific recommendations, return popular courses
    const finalRecommendations = recommendedCourses.length > 0 
      ? recommendedCourses 
      : courses.sort((a, b) => b.rating - a.rating).slice(0, 3);
    
    res.json(finalRecommendations);
  } catch (error) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recommendations by filter
router.get('/filter/:type', (req, res) => {
  try {
    const { type } = req.params;
    let filteredCourses = [];
    
    switch(type) {
      case 'popular':
        filteredCourses = courses.sort((a, b) => b.rating - a.rating).slice(0, 5);
        break;
      case 'newest':
        filteredCourses = courses.sort((a, b) => b.id - a.id).slice(0, 5);
        break;
      case 'trending':
        filteredCourses = courses.filter(c => c.rating >= 4.0).slice(0, 5);
        break;
      default:
        filteredCourses = courses.slice(0, 5);
    }
    
    res.json(filteredCourses);
  } catch (error) {
    console.error('Error filtering recommendations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Provide feedback on recommendations
router.post('/feedback', (req, res) => {
  try {
    const { courseId, isRelevant } = req.body;
    
    // In real app, store this feedback to improve recommendations
    res.json({ 
      message: 'Feedback received', 
      courseId, 
      isRelevant,
      feedback: 'Thank you for your feedback! We will use this to improve your recommendations.'
    });
  } catch (error) {
    console.error('Error processing feedback:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;