// Courses page functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeCoursesPage();
});

function initializeCoursesPage() {
    // Load courses based on URL parameters
    loadCourses();
    
    // Initialize filter functionality
    initFilters();
    
    // Initialize search from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    if (searchQuery) {
        document.getElementById('coursesSearch').value = searchQuery;
    }
}

async function loadCourses() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const queryString = urlParams.toString();
        
        const response = await fetch(`/api/courses?${queryString}`);
        const data = await response.json();
        
        updateCoursesDisplay(data.courses, data.totalCount);
        updatePagination(data.currentPage, data.totalPages);
    } catch (error) {
        console.error('Error loading courses:', error);
        showNotification('Error loading courses', 'error');
    }
}

function updateCoursesDisplay(courses, totalCount) {
    const coursesGrid = document.getElementById('coursesGrid');
    const resultsCount = document.getElementById('resultsCount');
    
    resultsCount.textContent = totalCount;
    
    if (courses.length === 0) {
        coursesGrid.innerHTML = `
            <div class="no-courses-found">
                <i class="fas fa-search fa-3x"></i>
                <h3>No courses found</h3>
                <p>Try adjusting your filters or search terms</p>
                <button class="btn btn-primary" onclick="clearFilters()">Clear All Filters</button>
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
}

function initFilters() {
    // Initialize checkbox filters
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
    
    // Initialize sort dropdown
    const sortSelect = document.getElementById('sortBy');
    if (sortSelect) {
        sortSelect.addEventListener('change', applyFilters);
    }
}

function applyFilters() {
    const urlParams = new URLSearchParams();
    
    // Add search query
    const searchQuery = document.getElementById('coursesSearch').value;
    if (searchQuery) {
        urlParams.set('search', searchQuery);
    }
    
    // Add category filters
    const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked'))
        .map(cb => cb.value);
    if (selectedCategories.length > 0) {
        urlParams.set('categories', selectedCategories.join(','));
    }
    
    // Add level filters
    const selectedLevels = Array.from(document.querySelectorAll('input[name="level"]:checked'))
        .map(cb => cb.value);
    if (selectedLevels.length > 0) {
        urlParams.set('levels', selectedLevels.join(','));
    }
    
    // Add sort order
    const sortBy = document.getElementById('sortBy').value;
    urlParams.set('sort', sortBy);
    
    // Update URL without reloading the page
    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    window.history.replaceState({}, '', newUrl);
    
    // Reload courses
    loadCourses();
}

function clearFilters() {
    // Clear all checkboxes
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Reset search
    document.getElementById('coursesSearch').value = '';
    
    // Reset sort
    document.getElementById('sortBy').value = 'relevance';
    
    // Clear URL parameters
    window.history.replaceState({}, '', window.location.pathname);
    
    // Reload courses
    loadCourses();
}

function updatePagination(currentPage, totalPages) {
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    if (currentPage > 1) {
        paginationHTML += `<button onclick="goToPage(${currentPage - 1})">Previous</button>`;
    }
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
            paginationHTML += `<button class="active">${i}</button>`;
        } else {
            paginationHTML += `<button onclick="goToPage(${i})">${i}</button>`;
        }
    }
    
    // Next button
    if (currentPage < totalPages) {
        paginationHTML += `<button onclick="goToPage(${currentPage + 1})">Next</button>`;
    }
    
    pagination.innerHTML = paginationHTML;
}

function goToPage(page) {
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set('page', page);
    window.location.search = urlParams.toString();
}