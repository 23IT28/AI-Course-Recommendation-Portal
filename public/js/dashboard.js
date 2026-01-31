// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!token || !user) {
        window.location.href = '/login.html';
        return;
    }
    
    // Display user info
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userEmail').textContent = user.email;
    document.getElementById('userFirstName').textContent = user.name.split(' ')[0];
    
    // Load recommended courses
    loadRecommendedCourses();
    
    // Load recent activity
    loadRecentActivity();
    
    // Logout functionality
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
});

async function loadRecommendedCourses() {
    try {
        const token = localStorage.getItem('token');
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

async function loadRecentActivity() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/user/activity', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const activities = await response.json();
        const activityList = document.getElementById('activityList');
        
        if (activities.length === 0) {
            activityList.innerHTML = '<p class="no-activity">No recent activity</p>';
            return;
        }
        
        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="fas fa-${getActivityIcon(activity.type)}"></i>
                </div>
                <div class="activity-content">
                    <h4>${activity.title}</h4>
                    <p>${activity.description}</p>
                </div>
                <div class="activity-time">${formatDate(activity.timestamp)}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recent activity:', error);
    }
}

function getActivityIcon(activityType) {
    const icons = {
        'enrollment': 'book',
        'completion': 'check-circle',
        'review': 'star',
        'progress': 'chart-line'
    };
    return icons[activityType] || 'bell';
}