// Coffee Breath Cafe - QR Menu JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the menu functionality
    initializeSearch();
    initializeFilters();
    initializeAnimations();
    initializePWA();
    initializeScrollHeader();
    initializeImageSlider();
});

// Header scroll behavior
function initializeScrollHeader() {
    const header = document.querySelector('.header');
    const searchFilter = document.querySelector('.search-filter');
    let isScrolled = false;
    let scrollTimeout;
    let lastScrollY = 0;

    function handleScroll() {
        const currentScrollY = window.scrollY;

        // Clear any pending timeout
        if (scrollTimeout) {
            clearTimeout(scrollTimeout);
        }

        // Add delay to prevent rapid changes
        scrollTimeout = setTimeout(() => {
            // Much wider hysteresis gap to prevent flickering
            if (currentScrollY > 100 && !isScrolled) {
                header.classList.add('scrolled');
                searchFilter.classList.add('header-scrolled');
                isScrolled = true;
            } else if (currentScrollY <= 20 && isScrolled) {
                header.classList.remove('scrolled');
                searchFilter.classList.remove('header-scrolled');
                isScrolled = false;
            }
        }, 50); // Small delay to prevent rapid firing

        lastScrollY = currentScrollY;
    }

    // Use throttled scroll handler
    let throttleTimeout;
    window.addEventListener('scroll', () => {
        if (!throttleTimeout) {
            throttleTimeout = setTimeout(() => {
                handleScroll();
                throttleTimeout = null;
            }, 16);
        }
    }, { passive: true });
}

// Search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const menuItems = document.querySelectorAll('.menu-item');

    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase().trim();

        menuItems.forEach(item => {
            const itemText = item.textContent.toLowerCase();
            const tags = item.getAttribute('data-tags') || '';

            const isVisible = searchTerm === '' ||
                             itemText.includes(searchTerm) ||
                             tags.includes(searchTerm);

            if (isVisible) {
                item.style.display = 'flex';
                item.style.animation = 'fadeInUp 0.3s ease-out';
            } else {
                item.style.display = 'none';
            }
        });

        // Hide/show subsections based on visible items
        updateSubsectionVisibility();

        // Show "no results" message if needed
        showNoResultsMessage(searchTerm);
    });
}

// Filter functionality
function initializeFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    const menuSections = document.querySelectorAll('.menu-section');

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.getAttribute('data-category');

            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Clear search
            document.getElementById('searchInput').value = '';

            // Filter items and sections
            filterItemsByCategory(category, menuItems, menuSections);
        });
    });
}

function filterItemsByCategory(category, menuItems, menuSections) {
    if (category === 'all') {
        // Show all sections and items
        menuSections.forEach(section => {
            section.style.display = 'block';
        });
        menuItems.forEach(item => {
            item.style.display = 'flex';
            item.style.animation = 'fadeInUp 0.3s ease-out';
        });
    } else if (category === 'beverages') {
        // Show only beverages section
        menuSections.forEach(section => {
            if (section.getAttribute('data-category') === 'beverages') {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
    } else if (category === 'food') {
        // Show only food section
        menuSections.forEach(section => {
            if (section.getAttribute('data-category') === 'food') {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
    } else if (category === 'veg') {
        // Show all sections but filter for veg items
        menuSections.forEach(section => {
            section.style.display = 'block';
        });
        menuItems.forEach(item => {
            if (item.classList.contains('veg') || item.getAttribute('data-tags').includes('veg')) {
                item.style.display = 'flex';
                item.style.animation = 'fadeInUp 0.3s ease-out';
            } else {
                item.style.display = 'none';
            }
        });
    } else if (category === 'non-veg') {
        // Show all sections but filter for non-veg items
        menuSections.forEach(section => {
            section.style.display = 'block';
        });
        menuItems.forEach(item => {
            if (item.classList.contains('non-veg') || item.getAttribute('data-tags').includes('non-veg')) {
                item.style.display = 'flex';
                item.style.animation = 'fadeInUp 0.3s ease-out';
            } else {
                item.style.display = 'none';
            }
        });
    }

    updateSubsectionVisibility();
    removeNoResultsMessage();
}

// Update subsection visibility based on visible items
function updateSubsectionVisibility() {
    const subsections = document.querySelectorAll('.subsection');

    subsections.forEach(subsection => {
        const visibleItems = subsection.querySelectorAll('.menu-item:not([style*="display: none"])');

        if (visibleItems.length > 0) {
            subsection.style.display = 'block';
        } else {
            subsection.style.display = 'none';
        }
    });
}

// Show no results message
function showNoResultsMessage(searchTerm) {
    const menuContainer = document.querySelector('.menu-container');
    const existingMessage = document.querySelector('.no-results-message');
    const visibleItems = document.querySelectorAll('.menu-item:not([style*="display: none"])');

    if (existingMessage) {
        existingMessage.remove();
    }

    if (searchTerm && visibleItems.length === 0) {
        const noResultsDiv = document.createElement('div');
        noResultsDiv.className = 'no-results-message';
        noResultsDiv.innerHTML = `
            <div style="text-align: center; padding: 3rem 1rem; color: var(--text-light);">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🔍</div>
                <h3 style="color: var(--primary-green); margin-bottom: 0.5rem;">No items found</h3>
                <p>We couldn't find any items matching "${searchTerm}"</p>
                <p style="font-size: 0.9rem; margin-top: 1rem;">Try searching for something else or browse our full menu</p>
            </div>
        `;

        menuContainer.appendChild(noResultsDiv);
    }
}

// Remove no results message
function removeNoResultsMessage() {
    const existingMessage = document.querySelector('.no-results-message');
    if (existingMessage) {
        existingMessage.remove();
    }
}

// Initialize animations
function initializeAnimations() {
    // Smooth scroll for internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe menu items for scroll animations
    document.querySelectorAll('.menu-item').forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(item);
    });
}

// Progressive Web App features
function initializePWA() {
    // Create manifest.json dynamically
    createManifest();

    // Add to home screen prompt
    let deferredPrompt;

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallButton();
    });

    // Handle install
    function showInstallButton() {
        const installButton = document.createElement('button');
        installButton.textContent = '📱 Add to Home Screen';
        installButton.className = 'install-button';
        installButton.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--primary-green);
            color: white;
            border: none;
            padding: 12px 16px;
            border-radius: 25px;
            box-shadow: 0 4px 15px rgba(45, 90, 39, 0.3);
            cursor: pointer;
            font-size: 0.9rem;
            font-weight: 600;
            z-index: 1000;
            transition: all 0.3s ease;
        `;

        installButton.addEventListener('mouseenter', () => {
            installButton.style.transform = 'translateY(-2px)';
            installButton.style.boxShadow = '0 6px 20px rgba(45, 90, 39, 0.4)';
        });

        installButton.addEventListener('mouseleave', () => {
            installButton.style.transform = 'translateY(0)';
            installButton.style.boxShadow = '0 4px 15px rgba(45, 90, 39, 0.3)';
        });

        installButton.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                if (outcome === 'accepted') {
                    console.log('PWA installed successfully');
                }
                deferredPrompt = null;
                installButton.remove();
            }
        });

        document.body.appendChild(installButton);

        // Auto-hide after 10 seconds
        setTimeout(() => {
            if (installButton.parentNode) {
                installButton.style.opacity = '0';
                installButton.style.transform = 'translateY(20px)';
                setTimeout(() => installButton.remove(), 300);
            }
        }, 10000);
    }
}

// Create manifest.json for PWA
function createManifest() {
    const manifest = {
        "name": "Coffee Breath Cafe - Digital Menu",
        "short_name": "Coffee Breath Menu",
        "description": "Digital menu for Coffee Breath Cafe - Coffee & Eatery",
        "start_url": "/",
        "display": "standalone",
        "background_color": "#f5f3e9",
        "theme_color": "#2d5a27",
        "orientation": "portrait",
        "icons": [
            {
                "src": "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='%232d5a27'/%3E%3Ctext x='50' y='65' text-anchor='middle' font-size='60'%3E☕%3C/text%3E%3C/svg%3E",
                "sizes": "192x192",
                "type": "image/svg+xml"
            },
            {
                "src": "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='%232d5a27'/%3E%3Ctext x='50' y='65' text-anchor='middle' font-size='60'%3E☕%3C/text%3E%3C/svg%3E",
                "sizes": "512x512",
                "type": "image/svg+xml"
            }
        ]
    };

    const manifestBlob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
    const manifestURL = URL.createObjectURL(manifestBlob);

    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = manifestURL;
    document.head.appendChild(link);
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }

    // Escape to clear search
    if (e.key === 'Escape') {
        const searchInput = document.getElementById('searchInput');
        if (searchInput.value) {
            searchInput.value = '';
            searchInput.dispatchEvent(new Event('input'));
        }
    }
});

// Add touch gestures for mobile
let startY = 0;
let startX = 0;

document.addEventListener('touchstart', function(e) {
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
}, { passive: true });

document.addEventListener('touchend', function(e) {
    if (!startY || !startX) return;

    const endY = e.changedTouches[0].clientY;
    const endX = e.changedTouches[0].clientX;
    const diffY = startY - endY;
    const diffX = startX - endX;

    // Detect swipe gestures
    if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > 50) {
        if (diffY > 0) {
            // Swipe up - could add functionality here
        } else {
            // Swipe down - could add functionality here
        }
    }

    startY = 0;
    startX = 0;
}, { passive: true });

// Add loading state
window.addEventListener('load', function() {
    document.body.classList.add('loaded');

    // Add CSS for loaded state
    const style = document.createElement('style');
    style.textContent = `
        .loaded .menu-item {
            animation-delay: calc(var(--i, 0) * 0.1s);
        }
    `;
    document.head.appendChild(style);

    // Add animation delay to items
    document.querySelectorAll('.menu-item').forEach((item, index) => {
        item.style.setProperty('--i', index % 10);
    });
});

// Error handling
window.addEventListener('error', function(e) {
    console.error('An error occurred:', e.error);
});

// Performance monitoring
if ('performance' in window) {
    window.addEventListener('load', function() {
        const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
        console.log('Page load time:', loadTime + 'ms');
    });
}

// Image Slider functionality
let currentSlideIndex = 0;
let slideInterval;

function initializeImageSlider() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');

    if (slides.length === 0) return;

    // Start auto-slide
    startAutoSlide();

    // Pause auto-slide on hover
    const sliderTrack = document.getElementById('sliderTrack');
    if (sliderTrack) {
        sliderTrack.addEventListener('mouseenter', stopAutoSlide);
        sliderTrack.addEventListener('mouseleave', startAutoSlide);
    }

    // Touch gestures for mobile
    let startX = 0;
    let endX = 0;

    if (sliderTrack) {
        sliderTrack.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });

        sliderTrack.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            handleSwipe();
        }, { passive: true });
    }

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextSlide();
            } else {
                previousSlide();
            }
        }
    }
}

function showSlide(index) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');

    if (slides.length === 0) return;

    // Hide all slides
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    // Normalize index
    if (index >= slides.length) currentSlideIndex = 0;
    if (index < 0) currentSlideIndex = slides.length - 1;

    // Show current slide
    if (slides[currentSlideIndex]) {
        slides[currentSlideIndex].classList.add('active');
    }
    if (dots[currentSlideIndex]) {
        dots[currentSlideIndex].classList.add('active');
    }
}

function nextSlide() {
    currentSlideIndex++;
    showSlide(currentSlideIndex);
    resetAutoSlide();
}

function previousSlide() {
    currentSlideIndex--;
    showSlide(currentSlideIndex);
    resetAutoSlide();
}

function currentSlide(index) {
    currentSlideIndex = index - 1;
    showSlide(currentSlideIndex);
    resetAutoSlide();
}

function startAutoSlide() {
    slideInterval = setInterval(() => {
        nextSlide();
    }, 3000); // Change slide every 3 seconds
}

function stopAutoSlide() {
    if (slideInterval) {
        clearInterval(slideInterval);
        slideInterval = null;
    }
}

function resetAutoSlide() {
    stopAutoSlide();
    startAutoSlide();
}

