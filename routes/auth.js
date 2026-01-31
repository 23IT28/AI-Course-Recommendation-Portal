const express = require('express');
const router = express.Router();

// Register endpoint
router.post('/register', (req, res) => {
  try {
    const { name, email, password, interests, skillLevel, learningGoals } = req.body;
    
    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    
    if (interests && interests.length < 3) {
      return res.status(400).json({ error: 'Please select at least 3 interests' });
    }
    
    // For demo purposes
    res.json({
      message: 'Registration successful',
      token: 'demo-jwt-token',
      user: {
        id: Math.floor(Math.random() * 1000),
        name,
        email,
        interests: interests || [],
        skillLevel: skillLevel || 'Beginner'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login endpoint
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    res.json({
      message: 'Login successful',
      token: 'demo-jwt-token',
      user: {
        id: 1,
        name: 'Demo User',
        email: email,
        interests: ['Data Science', 'Web Development', 'Machine Learning'],
        skillLevel: 'Intermediate'
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Logout endpoint (optional)
router.post('/logout', (req, res) => {
  res.json({ message: 'Logout successful' });
});

// Get user profile
router.get('/profile', (req, res) => {
  // In real app, verify JWT token and get user from DB
  res.json({
    user: {
      id: 1,
      name: 'Demo User',
      email: 'demo@example.com',
      interests: ['Data Science', 'Web Development'],
      skillLevel: 'Intermediate',
      joinedDate: '2023-10-01'
    }
  });
});

// Update user profile
router.put('/profile', (req, res) => {
  const { name, interests, skillLevel, learningGoals } = req.body;
  res.json({
    message: 'Profile updated successfully',
    user: {
      id: 1,
      name: name || 'Demo User',
      interests: interests || ['Data Science', 'Web Development'],
      skillLevel: skillLevel || 'Intermediate'
    }
  });
});

module.exports = router;