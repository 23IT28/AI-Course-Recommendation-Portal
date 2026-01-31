// Main JavaScript for the application

// DOM Content Loaded event
document.addEventListener('DOMContentLoaded', function() {
    initializeApplication();
});

// Initialize the application
function initializeApplication() {
    // Check if user is logged in
    checkAuthStatus();
    
    // Initialize modals
    initModals();
    
    // Initialize search functionality
    initSearch();
    
    // Initialize interest tags for registration form
    initInterestTags();
    
    // Load featured courses on homepage
    if (document.querySelector('.courses-grid')) {
        loadFeaturedCourses();
    }
}

// Check authentication status
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    const authButtons = document.querySelector('.auth-buttons');
    
    if (token && user && authButtons) {
        authButtons.innerHTML = `
            <div class="user-menu">
                <button class="user-btn">
                    <img src="/images/avatar-placeholder.png" alt="${user.name}">
                    <span>${user.name.split(' ')[0]}</span>
                    <i class="fas fa-chevron-down"></i>
                </button>
                <div class="user-dropdown">
                    <a href="/dashboard.html"><i class="fas fa-tachometer-alt"></i> Dashboard</a>
                    <a href="/profile.html"><i class="fas fa-user"></i> Profile</a>
                    <a href="#" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </div>
            </div>
        `;
        
        // Initialize user dropdown
        const userBtn = document.querySelector('.user-btn');
        const userDropdown = document.querySelector('.user-dropdown');
        
        if (userBtn && userDropdown) {
            userBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                userDropdown.classList.toggle('show');
            });
            
            // Close dropdown when clicking outside
            document.addEventListener('click', function() {
                userDropdown.classList.remove('show');
            });
            
            // Logout functionality
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    logout();
                });
            }
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Initialize modals
function initModals() {
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close-modal');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Open modal function
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
    }
}

// Close modal function
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Initialize search functionality
function initSearch() {
    const searchBox = document.querySelector('.search-box');
    
    if (searchBox) {
        const searchInput = searchBox.querySelector('input');
        const searchButton = searchBox.querySelector('button');
        
        if (searchButton) {
            searchButton.addEventListener('click', function() {
                performSearch(searchInput.value);
            });
        }
        
        if (searchInput) {
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    performSearch(searchInput.value);
                }
            });
        }
    }
}

// Perform search
function performSearch(query) {
    if (query.trim() !== '') {
        window.location.href = `/courses.html?search=${encodeURIComponent(query)}`;
    }
}

// Initialize interest tags
function initInterestTags() {
    const interestTags = document.querySelectorAll('.interest-tag');
    
    interestTags.forEach(tag => {
        tag.addEventListener('click', () => {
            tag.classList.toggle('selected');
        });
    });
}

// Load featured courses
async function loadFeaturedCourses() {
    try {
        const response = await fetch('/api/courses/featured');
        const courses = await response.json();
        
        const coursesGrid = document.querySelector('.courses-grid');
        
        if (courses.length === 0) {
            coursesGrid.innerHTML = '<p class="no-courses">No featured courses available at the moment.</p>';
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
        console.error('Error loading featured courses:', error);
    }
}

// Utility function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Utility function to show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <p>${message}</p>
        <button class="close-notification">&times;</button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Close notification on button click
    notification.querySelector('.close-notification').addEventListener('click', () => {
        closeNotification(notification);
    });
    
    // Auto close after 5 seconds
    setTimeout(() => {
        closeNotification(notification);
    }, 5000);
}

// Close notification
function closeNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
        notification.remove();
    }, 300);
}

// View course details
function viewCourse(courseId) {
    window.location.href = `/course-detail.html?id=${courseId}`;
}