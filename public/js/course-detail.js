// Course detail page functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeCourseDetail();
});

function initializeCourseDetail() {
    // Get course ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('id');
    
    if (!courseId) {
        window.location.href = '/courses.html';
        return;
    }
    
    // Load course details
    loadCourseDetails(courseId);
    
    // Initialize tab functionality
    initTabs();
    
    // Initialize event listeners
    initEventListeners();
}

async function loadCourseDetails(courseId) {
    try {
        const response = await fetch(`/api/courses/${courseId}`);
        const course = await response.json();
        
        // Update course hero section
        document.getElementById('courseTitle').textContent = course.title;
        document.getElementById('courseCategory').textContent = course.category;
        document.getElementById('courseDescription').textContent = course.description;
        document.getElementById('courseDuration').textContent = `${course.duration} hours`;
        document.getElementById('courseLevel').textContent = course.level;
        document.getElementById('courseEnrollments').textContent = `${course.enrollments} students`;
        document.getElementById('courseRating').textContent = course.rating;
        
        // Update course image
        const imagePlaceholder = document.getElementById('courseImagePlaceholder');
        if (course.imageUrl) {
            imagePlaceholder.style.backgroundImage = `url(${course.imageUrl})`;
            imagePlaceholder.style.backgroundSize = 'cover';
            imagePlaceholder.style.backgroundPosition = 'center';
            imagePlaceholder.textContent = '';
        } else {
            imagePlaceholder.textContent = course.title.substring(0, 2);
        }
        
        // Update overview tab
        document.getElementById('courseOverview').innerHTML = course.overview || '<p>No overview available.</p>';
        
        // Update learning objectives
        const objectivesList = document.getElementById('learningObjectives');
        if (course.objectives && course.objectives.length > 0) {
            objectivesList.innerHTML = course.objectives.map(obj => `<li>${obj}</li>`).join('');
        } else {
            objectivesList.innerHTML = '<li>No learning objectives specified.</li>';
        }
        
        // Update prerequisites
        const prerequisitesList = document.getElementById('coursePrerequisites');
        if (course.prerequisites && course.prerequisites.length > 0) {
            prerequisitesList.innerHTML = course.prerequisites.map(pre => `<li>${pre}</li>`).join('');
        } else {
            prerequisitesList.innerHTML = '<li>No prerequisites required.</li>';
        }
        
        // Update curriculum
        updateCurriculum(course.modules);
        
        // Update instructor info
        updateInstructorInfo(course.instructor);
        
        // Update reviews
        updateReviews(course.reviews);
        
        // Load related courses
        loadRelatedCourses(courseId, course.category);
        
    } catch (error) {
        console.error('Error loading course details:', error);
        showNotification('Error loading course details', 'error');
    }
}

function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Update active button
            tabButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding pane
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === tabId) {
                    pane.classList.add('active');
                }
            });
        });
    });
}

function initEventListeners() {
    // Enroll button
    const enrollBtn = document.getElementById('enrollBtn');
    if (enrollBtn) {
        enrollBtn.addEventListener('click', handleEnrollment);
    }
    
    // Save course button
    const saveBtn = document.getElementById('saveCourseBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', handleSaveCourse);
    }
    
    // Review form
    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        reviewForm.addEventListener('submit', handleReviewSubmit);
    }
    
    // Star rating
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = this.dataset.value;
            document.getElementById('reviewRating').value = rating;
            
            // Update star display
            stars.forEach(s => {
                if (s.dataset.value <= rating) {
                    s.textContent = '★';
                    s.style.color = '#f9c74f';
                } else {
                    s.textContent = '☆';
                    s.style.color = '#ccc';
                }
            });
        });
    });
}

async function handleEnrollment() {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            showNotification('Please login to enroll in this course', 'error');
            window.location.href = '/login.html';
            return;
        }
        
        const urlParams = new URLSearchParams(window.location.search);
        const courseId = urlParams.get('id');
        
        const response = await fetch('/api/courses/enroll', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ courseId })
        });
        
        if (response.ok) {
            showNotification('Successfully enrolled in the course!', 'success');
            // Redirect to learning page or update UI
        } else {
            showNotification('Error enrolling in course', 'error');
        }
    } catch (error) {
        console.error('Error enrolling in course:', error);
        showNotification('Error enrolling in course', 'error');
    }
}

async function handleSaveCourse() {
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            showNotification('Please login to save courses', 'error');
            return;
        }
        
        const urlParams = new URLSearchParams(window.location.search);
        const courseId = urlParams.get('id');
        
        const response = await fetch('/api/courses/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ courseId })
        });
        
        if (response.ok) {
            const saveBtn = document.getElementById('saveCourseBtn');
            saveBtn.innerHTML = '<i class="fas fa-bookmark"></i> Saved';
            saveBtn.classList.add('saved');
            showNotification('Course saved to your favorites!', 'success');
        } else {
            showNotification('Error saving course', 'error');
        }
    } catch (error) {
        console.error('Error saving course:', error);
        showNotification('Error saving course', 'error');
    }
}

async function handleReviewSubmit(e) {
    e.preventDefault();
    
    try {
        const token = localStorage.getItem('token');
        
        if (!token) {
            showNotification('Please login to submit a review', 'error');
            return;
        }
        
        const urlParams = new URLSearchParams(window.location.search);
        const courseId = urlParams.get('id');
        
        const formData = new FormData(e.target);
        const reviewData = Object.fromEntries(formData.entries());
        reviewData.courseId = courseId;
        
        const response = await fetch('/api/courses/review', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(reviewData)
        });
        
        if (response.ok) {
            showNotification('Review submitted successfully!', 'success');
            e.target.reset();
            
            // Reset stars
            const stars = document.querySelectorAll('.star');
            stars.forEach(star => {
                star.textContent = '☆';
                star.style.color = '#ccc';
            });
            document.getElementById('reviewRating').value = '0';
            
            // Reload reviews
            loadCourseDetails(courseId);
        } else {
            showNotification('Error submitting review', 'error');
        }
    } catch (error) {
        console.error('Error submitting review:', error);
        showNotification('Error submitting review', 'error');
    }
}

function updateCurriculum(modules) {
    const curriculumList = document.getElementById('curriculumList');
    
    if (!modules || modules.length === 0) {
        curriculumList.innerHTML = '<p>Curriculum not available.</p>';
        return;
    }
    
    curriculumList.innerHTML = modules.map(module => `
        <div class="module">
            <h4>${module.title}</h4>
            <div class="lessons">
                ${module.lessons.map(lesson => `
                    <div class="lesson">
                        <i class="fas fa-play-circle"></i>
                        <span>${lesson.title}</span>
                        <span class="lesson-duration">${lesson.duration}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function updateInstructorInfo(instructor) {
    if (!instructor) {
        return;
    }
    
    document.getElementById('instructorName').textContent = instructor.name;
    document.getElementById('instructorBio').textContent = instructor.bio || 'No bio available.';
    document.getElementById('instructorCourses').textContent = instructor.coursesTaught || 0;
    document.getElementById('instructorStudents').textContent = instructor.students || 0;
    document.getElementById('instructorRating').textContent = instructor.rating || 'N/A';
    
    if (instructor.avatar) {
        document.getElementById('instructorImage').src = instructor.avatar;
    }
}

function updateReviews(reviews) {
    const reviewsList = document.getElementById('reviewsList');
    const averageRating = document.getElementById('averageRating');
    const ratingCount = document.getElementById('ratingCount');
    
    if (!reviews || reviews.length === 0) {
        reviewsList.innerHTML = '<p>No reviews yet.</p>';
        averageRating.textContent = '0.0';
        ratingCount.textContent = '0 ratings';
        return;
    }
    
    // Calculate average rating
    const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    averageRating.textContent = avgRating.toFixed(1);
    ratingCount.textContent = `${reviews.length} rating${reviews.length !== 1 ? 's' : ''}`;
    
    // Display reviews
    reviewsList.innerHTML = reviews.map(review => `
        <div class="review">
            <div class="review-header">
                <div class="reviewer">
                    <img src="${review.user.avatar || '/images/avatar-placeholder.png'}" alt="${review.user.name}">
                    <div>
                        <h4>${review.user.name}</h4>
                        <div class="review-rating">
                            ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
                        </div>
                    </div>
                </div>
                <span class="review-date">${formatDate(review.date)}</span>
            </div>
            <p class="review-content">${review.comment}</p>
        </div>
    `).join('');
}

async function loadRelatedCourses(courseId, category) {
    try {
        const response = await fetch(`/api/courses/related?category=${category}&exclude=${courseId}`);
        const courses = await response.json();
        const relatedGrid = document.getElementById('relatedCourses');
        
        if (courses.length === 0) {
            relatedGrid.innerHTML = '<p>No related courses found.</p>';
            return;
        }
        
        relatedGrid.innerHTML = courses.map(course => `
            <div class="course-card">
                <div class="course-image" style="background: linear-gradient(120deg, #${course.color1 || '4361ee'}, #${course.color2 || '3a0ca3'})">
                    ${course.title.substring(0, 2)}
                </div>
                <div class="course-content">
                    <span class="course-category">${course.category}</span>
                    <h3 class="course-title">${course.title}</h3>
                    <p>${course.description.substring(0, 100)}...</p>
                    <div class="course-actions">
                        <button class="btn-primary" onclick="viewCourse('${course._id}')">View Course</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading related courses:', error);
    }
}