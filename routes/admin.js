const express = require('express');
const router = express.Router();

// Admin stats endpoint
router.get('/stats', (req, res) => {
  try {
    res.json({
      totalCourses: 15,
      totalUsers: 243,
      averageRating: 4.3,
      totalEnrollments: 567,
      recentSignups: 12,
      revenue: 12500.50,
      popularCategories: ['Data Science', 'Web Development', 'Business']
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recent courses for admin
router.get('/courses', (req, res) => {
  try {
    const courses = [
      { id: 1, title: 'Machine Learning Fundamentals', category: 'Data Science', enrollments: 1250, rating: 4.5 },
      { id: 2, title: 'Web Development Bootcamp', category: 'Web Development', enrollments: 890, rating: 4.2 },
      { id: 3, title: 'Business Analytics', category: 'Business', enrollments: 456, rating: 4.1 }
    ];
    res.json(courses);
  } catch (error) {
    console.error('Error fetching admin courses:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recent users for admin
router.get('/users', (req, res) => {
  try {
    const users = [
      { id: 1, name: 'John Doe', email: 'john@example.com', joinDate: '2023-10-01', coursesCompleted: 3, status: 'active' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', joinDate: '2023-10-05', coursesCompleted: 1, status: 'active' },
      { id: 3, name: 'Bob Johnson', email: 'bob@example.com', joinDate: '2023-10-10', coursesCompleted: 0, status: 'inactive' }
    ];
    res.json(users);
  } catch (error) {
    console.error('Error fetching admin users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add new course
router.post('/courses', (req, res) => {
  try {
    const { title, category, description, duration, level, price } = req.body;
    
    if (!title || !category) {
      return res.status(400).json({ error: 'Title and category are required' });
    }
    
    // In real app, save to database
    const newCourse = {
      id: Math.floor(Math.random() * 1000),
      title,
      category,
      description: description || '',
      duration: duration || 0,
      level: level || 'Beginner',
      price: price || 0,
      rating: 0,
      enrollments: 0
    };
    
    res.json({ message: 'Course created successfully', course: newCourse });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update course
router.put('/courses/:id', (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const updates = req.body;
    
    res.json({ message: 'Course updated successfully', courseId, updates });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete course
router.delete('/courses/:id', (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    res.json({ message: 'Course deleted successfully', courseId });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;