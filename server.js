const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// MongoDB connection
let mongoose;
try {
  mongoose = require('mongoose');
  mongoose.connect('mongodb://localhost:27017/course_recommendation', {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.log('MongoDB connection failed, running in demo mode:', err.message));
} catch (err) {
  console.log('MongoDB not available, running in demo mode');
}

// Load routes with placeholders
function loadRoutes() {
  const routesDir = path.join(__dirname, 'routes');

  if (!fs.existsSync(routesDir)) fs.mkdirSync(routesDir, { recursive: true });

  const routes = { auth: null, courses: null, recommendations: null, admin: null };

  // Auth routes
  try {
    routes.auth = require('./routes/auth');
  } catch {
    console.log('Auth routes not found, using placeholder');
    routes.auth = express.Router();
    routes.auth.post('/register', (req, res) => {
      res.json({ message: 'Register endpoint - demo', token: 'demo-token', user: { id: 1, name: 'Demo User', email: 'demo@example.com' } });
    });
    routes.auth.post('/login', (req, res) => {
      res.json({ message: 'Login endpoint - demo', token: 'demo-token', user: { id: 1, name: 'Demo User', email: 'demo@example.com' } });
    });
  }

  // Courses routes
  try {
    routes.courses = require('./routes/courses');
  } catch {
    console.log('Courses routes not found, using placeholder');
    routes.courses = express.Router();
    routes.courses.get('/', (req, res) => {
      res.json([
        { id: 1, title: 'Machine Learning Fundamentals', category: 'Data Science', description: 'Learn ML basics', duration: 48, level: 'Intermediate', rating: 4.5, enrollments: 1250 },
        { id: 2, title: 'Web Development Bootcamp', category: 'Web Development', description: 'Full-stack web dev', duration: 72, level: 'Beginner', rating: 4.2, enrollments: 890 },
        { id: 3, title: 'Advanced Python Programming', category: 'Programming', description: 'Master Python advanced', duration: 36, level: 'Advanced', rating: 4.7, enrollments: 560 }
      ]);
    });
    routes.courses.get('/featured', (req, res) => {
      res.json([
        { id: 1, title: 'Machine Learning Fundamentals', category: 'Data Science', description: 'Learn ML basics', duration: 48, level: 'Intermediate', rating: 4.5 },
        { id: 2, title: 'Web Development Bootcamp', category: 'Web Development', description: 'Full-stack web dev', duration: 72, level: 'Beginner', rating: 4.2 }
      ]);
    });
  }

  // Recommendations routes
  try {
    routes.recommendations = require('./routes/recommendations');
  } catch {
    console.log('Recommendations routes not found, using placeholder');
    routes.recommendations = express.Router();
    routes.recommendations.get('/', (req, res) => {
      res.json([
        { id: 1, title: 'Recommended Course 1', category: 'Data Science', description: 'Based on your interest in AI', duration: 48, level: 'Intermediate', rating: 4.5 },
        { id: 2, title: 'Recommended Course 2', category: 'Web Development', description: 'Popular among similar users', duration: 72, level: 'Beginner', rating: 4.2 }
      ]);
    });
  }

  // Admin routes
  try {
    routes.admin = require('./routes/admin');
  } catch {
    console.log('Admin routes not found, using placeholder');
    routes.admin = express.Router();
    routes.admin.get('/stats', (req, res) => {
      res.json({ totalCourses: 15, totalUsers: 243, averageRating: 4.3, totalEnrollments: 567 });
    });
  }

  return routes;
}

// Load all routes
const routes = loadRoutes();
app.use('/api/auth', routes.auth);
app.use('/api/courses', routes.courses);
app.use('/api/recommendations', routes.recommendations);
app.use('/api/admin', routes.admin);

// Serve HTML pages
function serveHTML(page, res) {
  const filePath = path.join(__dirname, 'views', page);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath, { root: __dirname });
  } else {
    res.status(404).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Page Not Found - LearnSmart</title>
        <style>body{font-family:Arial,sans-serif;text-align:center;padding:50px;}h1{color:#4361ee;}</style>
      </head>
      <body>
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist.</p>
        <a href="/">Go to Homepage</a>
      </body>
      </html>
    `);
  }
}

// HTML routes
app.get('/', (req, res) => serveHTML('index.html', res));
app.get('/login', (req, res) => serveHTML('login.html', res));
app.get('/register', (req, res) => serveHTML('register.html', res));
app.get('/dashboard', (req, res) => serveHTML('dashboard.html', res));
app.get('/courses', (req, res) => serveHTML('courses.html', res));
app.get('/admin', (req, res) => serveHTML('admin.html', res));
app.get('/course-detail', (req, res) => serveHTML('course-detail.html', res));

// API health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    mode: mongoose && mongoose.connection.readyState === 1 ? 'database' : 'demo'
  });
});

// 404 for API
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// 404 for HTML
app.use((req, res) => {
  res.status(404).send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>404 - LearnSmart</title>
      <style>body{font-family:Arial,sans-serif;text-align:center;padding:50px;}h1{color:#4361ee;}</style>
    </head>
    <body>
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <a href="/">Go to Homepage</a>
    </body>
    </html>
  `);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT}`);
  console.log(`API health check: http://localhost:${PORT}/api/health`);
});
