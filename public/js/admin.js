// Admin panel functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
});

function initializeAdminPanel() {
    // Check if user is admin
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || !user.isAdmin) {
        window.location.href = '/';
        return;
    }
    
    // Load admin stats
    loadAdminStats();
    
    // Load recent courses
    loadRecentCourses();
    
    // Load recent users
    loadRecentUsers();
    
    // Initialize form handlers
    initFormHandlers();
}

async function loadAdminStats() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/admin/stats', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const stats = await response.json();
        
        document.getElementById('totalCourses').textContent = stats.totalCourses;
        document.getElementById('totalUsers').textContent = stats.totalUsers;
        document.getElementById('avgRating').textContent = stats.averageRating;
        document.getElementById('totalEnrollments').textContent = stats.totalEnrollments;
    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

async function loadRecentCourses() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/admin/courses', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const courses = await response.json();
        const tableBody = document.getElementById('coursesTableBody');
        
        tableBody.innerHTML = courses.map(course => `
            <tr>
                <td>${course.title}</td>
                <td>${course.category}</td>
                <td>${course.level}</td>
                <td>${course.rating}</td>
                <td>${course.enrollments}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-outline" onclick="editCourse('${course._id}')">Edit</button>
                    <button class="btn btn-sm btn-primary" onclick="deleteCourse('${course._id}')">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading recent courses:', error);
    }
}

async function loadRecentUsers() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/admin/users', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const users = await response.json();
        const tableBody = document.getElementById('usersTableBody');
        
        tableBody.innerHTML = users.map(user => `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${formatDate(user.joinDate)}</td>
                <td>${user.coursesCompleted}</td>
                <td><span class="status-badge ${user.status}">${user.status}</span></td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-outline" onclick="viewUser('${user._id}')">View</button>
                    <button class="btn btn-sm btn-primary" onclick="toggleUserStatus('${user._id}')">${user.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading recent users:', error);
    }
}

function initFormHandlers() {
    const addCourseForm = document.getElementById('addCourseForm');
    if (addCourseForm) {
        addCourseForm.addEventListener('submit', handleAddCourse);
    }
}

async function handleAddCourse(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const courseData = Object.fromEntries(formData.entries());
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/admin/courses', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(courseData)
        });
        
        if (response.ok) {
            showNotification('Course added successfully!', 'success');
            closeModal('addCourseModal');
            loadRecentCourses();
            e.target.reset();
        } else {
            showNotification('Error adding course', 'error');
        }
    } catch (error) {
        console.error('Error adding course:', error);
        showNotification('Error adding course', 'error');
    }
}

function showAddCourseModal() {
    openModal('addCourseModal');
}

async function deleteCourse(courseId) {
    if (!confirm('Are you sure you want to delete this course?')) {
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/admin/courses/${courseId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            showNotification('Course deleted successfully!', 'success');
            loadRecentCourses();
        } else {
            showNotification('Error deleting course', 'error');
        }
    } catch (error) {
        console.error('Error deleting course:', error);
        showNotification('Error deleting course', 'error');
    }
}