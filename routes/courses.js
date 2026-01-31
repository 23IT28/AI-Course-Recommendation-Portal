const express = require('express');
const router = express.Router();

// Sample course data
const courses = [
  {
    id: 1,
    title: 'Machine Learning Fundamentals',
    category: 'Data Science',
    description: 'Learn the core concepts of machine learning and build your first models using Python and scikit-learn.',
    duration: 48,
    level: 'Intermediate',
    rating: 4.5,
    enrollments: 1250,
    price: 49.99,
    instructor: {
      name: 'Dr. Sarah Chen',
      bio: 'Data scientist with 10+ years of experience in ML and AI',
      rating: 4.8
    },
    objectives: [
      'Understand fundamental ML concepts',
      'Build and evaluate ML models',
      'Work with real-world datasets'
    ],
    prerequisites: [
      'Basic Python programming',
      'Understanding of basic statistics'
    ]
  },
  {
    id: 2,
    title: 'Web Development Bootcamp',
    category: 'Web Development',
    description: 'Master full-stack web development with HTML, CSS, JavaScript, React, Node.js, and MongoDB.',
    duration: 72,
    level: 'Beginner',
    rating: 4.2,
    enrollments: 890,
    price: 79.99,
    instructor: {
      name: 'Mike Johnson',
      bio: 'Full-stack developer and instructor with 8 years of experience',
      rating: 4.6
    }
  }
];

// Get all courses with filtering
router.get('/', (req, res) => {
  try {
    const { category, level, search, sort, page = 1, limit = 10 } = req.query;
    let filteredCourses = [...courses];
    
    // Apply filters
    if (category) {
      filteredCourses = filteredCourses.filter(course => 
        course.category.toLowerCase().includes(category.toLowerCase())
      );
    }
    
    if (level) {
      filteredCourses = filteredCourses.filter(course => 
        course.level.toLowerCase() === level.toLowerCase()
      );
    }
    
    if (search) {
      const searchTerm = search.toLowerCase();
      filteredCourses = filteredCourses.filter(course => 
        course.title.toLowerCase().includes(searchTerm) ||
        course.description.toLowerCase().includes(searchTerm)
      );
    }
    
    // Sort results
    if (sort) {
      switch(sort) {
        case 'rating':
          filteredCourses.sort((a, b) => b.rating - a.rating);
          break;
        case 'duration':
          filteredCourses.sort((a, b) => a.duration - b.duration);
          break;
        case 'price':
          filteredCourses.sort((a, b) => a.price - b.price);
          break;
        case 'title':
          filteredCourses.sort((a, b) => a.title.localeCompare(b.title));
          break;
        default:
          filteredCourses.sort((a, b) => b.id - a.id);
      }
    }
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedCourses = filteredCourses.slice(startIndex, endIndex);
    
    res.json({
      courses: paginatedCourses,
      totalCount: filteredCourses.length,
      currentPage: parseInt(page),
      totalPages: Math.ceil(filteredCourses.length / limit)
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get featured courses
router.get('/featured', (req, res) => {
  try {
    const featured = [...courses]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);
    
    res.json(featured);
  } catch (error) {
    console.error('Error fetching featured courses:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get course by ID
router.get('/:id', (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const course = courses.find(c => c.id === courseId);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    res.json(course);
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get related courses
router.get('/:id/related', (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const course = courses.find(c => c.id === courseId);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    const related = courses
      .filter(c => c.id !== courseId && c.category === course.category)
      .slice(0, 3);
    
    res.json(related);
  } catch (error) {
    console.error('Error fetching related courses:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Rate a course
router.post('/:id/rate', (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const { rating, comment } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    
    res.json({ 
      message: 'Rating submitted successfully',
      rating: parseInt(rating),
      comment: comment || ''
    });
  } catch (error) {
    console.error('Error rating course:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save course to favorites
router.post('/:id/save', (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    res.json({ message: 'Course saved to favorites', courseId });
  } catch (error) {
    console.error('Error saving course:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Enroll in course
router.post('/:id/enroll', (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    res.json({ message: 'Successfully enrolled in course', courseId });
  } catch (error) {
    console.error('Error enrolling in course:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;