// Recommendations JavaScript

// DOM Content Loaded event
document.addEventListener('DOMContentLoaded', function() {
    initializeRecommendations();
});

// Initialize recommendations
function initializeRecommendations() {
    // Load recommended courses if on dashboard
    if (document.getElementById('recommendedCourses')) {
        loadRecommendedCourses();
    }
    
    // Load personalized recommendations if on courses page
    if (document.getElementById('personalizedCourses')) {
        loadPersonalizedCourses();
    }
    
    // Initialize recommendation filters
    initRecommendationFilters();
}

// Load recommended courses for dashboard
async function loadRecommendedCourses() {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            window.location.href = '/login.html';
            return;
        }
        
        const response = await fetch('/api/recommendations', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.status === 401) {
            // Token expired or invalid
            logout();
            return;
        }
        
        const courses = await response.json();
        const coursesGrid = document.getElementById('recommendedCourses');
        
        if (courses.length === 0) {
            coursesGrid.innerHTML = `
                <div class="no-recommendations">
                    <i class="fas fa-search fa-3x"></i>
                    <h3>No recommendations yet</h3>
                    <p>Complete your profile and rate some courses to get personalized recommendations</p>
                    <a href="/profile.html" class="btn btn-primary">Complete Profile</a>
                </div>
            `;
            return;
        }
        
        coursesGrid.innerHTML = courses.map(course => `
            <div class="course-card">
                <div class="course-image" style="background: linear-gradient(120deg, #${course.color1 || '4361ee'}, #${course.color2 || '3a0ca3'})">
                    ${course.title.substring(0, 2)}
                </div>
                <div class="course-content">
                    <span class="course-category">${course.category}</span>
                    <h3 class="course-title">${course.title}</h3>
                    <p>${course.description.substring(0, 100)}...</p>
                    <div class="course-info">
                        <span><i class="far fa-clock"></i> ${course.duration} hours</span>
                        <span><i class="fas fa-user-graduate"></i> ${course.level}</span>
                    </div>
                    <div class="course-actions">
                        <div class="rating">
                            <i class="fas fa-star"></i>
                            ${course.rating}
                        </div>
                        <button class="btn-primary" onclick="viewCourse('${course._id}')">View Course</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recommended courses:', error);
        document.getElementById('recommendedCourses').innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle fa-3x"></i>
                <h3>Error loading recommendations</h3>
                <p>Please try again later</p>
            </div>
        `;
    }
}

// Load personalized courses for courses page
async function loadPersonalizedCourses() {
    try {
        const token = localStorage.getItem('token');
        let endpoint = '/api/courses/featured';
        
        if (token) {
            endpoint = '/api/recommendations/personalized';
        }
        
        const response = token ? 
            await fetch(endpoint, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }) : 
            await fetch(endpoint);
        
        const courses = await response.json();
        const coursesGrid = document.getElementById('personalizedCourses');
        
        if (courses.length === 0) {
            coursesGrid.innerHTML = '<p class="no-courses">No courses available at the moment.</p>';
            return;
        }
        
        coursesGrid.innerHTML = courses.map(course => `
            <div class="course-card">
                <div class="course-image" style="background: linear-gradient(120deg, #${course.color1 || '4361ee'}, #${course.color2 || '3a0ca3'})">
                    ${course.title.substring(0, 2)}
                </div>
                <div class="course-content">
                    <span class="course-category">${course.category}</span>
                    <h3 class="course-title">${course.title}</h3>
                    <p>${course.description.substring(0, 100)}...</p>
                    <div class="course-info">
                        <span><i class="far fa-clock"></i> ${course.duration} hours</span>
                        <span><i class="fas fa-user-graduate"></i> ${course.level}</span>
                    </div>
                    <div class="course-actions">
                        <div class="rating">
                            <i class="fas fa-star"></i>
                            ${course.rating}
                        </div>
                        <button class="btn-primary" onclick="viewCourse('${course._id}')">View Course</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading personalized courses:', error);
    }
}

// Initialize recommendation filters
function initRecommendationFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get filter type
            const filterType = this.dataset.filter;
            
            // Apply filter
            applyRecommendationFilter(filterType);
        });
    });
}

// Apply recommendation filter
async function applyRecommendationFilter(filterType) {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            return;
        }
        
        const response = await fetch(`/api/recommendations?filter=${filterType}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const courses = await response.json();
        const coursesGrid = document.getElementById('recommendedCourses');
        
        if (courses.length === 0) {
            coursesGrid.innerHTML = `
                <div class="no-recommendations">
                    <i class="fas fa-search fa-3x"></i>
                    <h3>No recommendations found</h3>
                    <p>Try a different filter or complete your profile for better recommendations</p>
                </div>
            `;
            return;
        }
        
        coursesGrid.innerHTML = courses.map(course => `
            <div class="course-card">
                <div class="course-image" style="background: linear-gradient(120deg, #${course.color1 || '4361ee'}, #${course.color2 || '3a0ca3'})">
                    ${course.title.substring(0, 2)}
                </div>
                <div class="course-content">
                    <span class="course-category">${course.category}</span>
                    <h3 class="course-title">${course.title}</h3>
                    <p>${course.description.substring(0, 100)}...</p>
                    <div class="course-info">
                        <span><i class="far fa-clock"></i> ${course.duration} hours</span>
                        <span><i class="fas fa-user-graduate"></i> ${course.level}</span>
                    </div>
                    <div class="course-actions">
                        <div class="rating">
                            <i class="fas fa-star"></i>
                            ${course.rating}
                        </div>
                        <button class="btn-primary" onclick="viewCourse('${course._id}')">View Course</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error applying filter:', error);
    }
}

// Rate a course
async function rateCourse(courseId, rating) {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            showNotification('Please login to rate courses', 'error');
            return;
        }
        
        const response = await fetch('/api/courses/rate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                courseId,
                rating
            })
        });
        
        if (response.ok) {
            showNotification('Rating submitted successfully!', 'success');
            
            // Refresh recommendations if on recommendations page
            if (document.getElementById('recommendedCourses')) {
                loadRecommendedCourses();
            }
        } else {
            showNotification('Error submitting rating', 'error');
        }
    } catch (error) {
        console.error('Error rating course:', error);
        showNotification('Error submitting rating', 'error');
    }
}

// Save course to favorites
async function saveCourse(courseId) {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            showNotification('Please login to save courses', 'error');
            return;
        }
        
        const response = await fetch('/api/courses/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ courseId })
        });
        
        if (response.ok) {
            showNotification('Course saved to favorites!', 'success');
        } else {
            showNotification('Error saving course', 'error');
        }
    } catch (error) {
        console.error('Error saving course:', error);
        showNotification('Error saving course', 'error');
    }
}

// Provide feedback on recommendation
async function provideFeedback(courseId, isRelevant) {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            return;
        }
        
        await fetch('/api/recommendations/feedback', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                courseId,
                isRelevant
            })
        });
        
        if (isRelevant) {
            showNotification('Thanks for your feedback! We\'ll show more courses like this.', 'success');
        } else {
            showNotification('Thanks for your feedback! We\'ll adjust your recommendations.', 'success');
        }
    } catch (error) {
        console.error('Error providing feedback:', error);
    }
}