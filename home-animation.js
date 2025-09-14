/**
 * Enhanced Main JavaScript with Parallax, Micro-interactions, and Advanced Features
 * Includes: GSAP animations, IntersectionObserver, parallax scrolling, accessibility
 */

// Import GSAP for advanced animations
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Enhanced travel website loaded');
    
    // Initialize all features
    initThemeToggle();
    initScrollReveal();
    initParallaxEffects();
    initMicroInteractions();
    initAdvancedUI();
    initAccessibility();
    initDreamWeaver();
    initOracleDeck();
    
    // Performance monitoring
    monitorPerformance();
});

/**
 * Theme Toggle with Enhanced Animations
 */
function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    
    // Apply saved theme
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-theme');
    }
    
    themeToggle.addEventListener('click', function() {
        const isLight = document.body.classList.toggle('light-theme');
        
        // Animate theme transition
        gsap.fromTo(document.body, 
            { opacity: 0.8 },
            { opacity: 1, duration: 0.3, ease: 'power2.out' }
        );
        
        // Animate toggle button
        gsap.to(themeToggle, {
            rotation: 360,
            duration: 0.5,
            ease: 'back.out(1.7)'
        });
        
        // Save theme preference
        if (isLight) {
            localStorage.setItem('theme', 'light');
        } else {
            localStorage.removeItem('theme');
        }
        
        // Announce to screen readers
        themeToggle.setAttribute('aria-label', 
            `Switch to ${isLight ? 'dark' : 'light'} theme`
        );
    });
}

/**
 * Enhanced Scroll Reveal with GSAP and IntersectionObserver
 */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (revealElements.length === 0) return;
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                
                // Different animation types based on element
                if (element.classList.contains('grid')) {
                    animateGrid(element);
                } else if (element.tagName === 'SECTION') {
                    animateSection(element);
                } else {
                    animateDefault(element);
                }
                
                revealObserver.unobserve(element);
            }
        });
    }, observerOptions);
    
    revealElements.forEach(el => {
        // Set initial state
        gsap.set(el, { 
            opacity: 0, 
            y: 50,
            scale: 0.95
        });
        
        revealObserver.observe(el);
    });
}

function animateGrid(gridElement) {
    const items = gridElement.children;
    
    gsap.to(gridElement, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        ease: 'power2.out'
    });
    
    gsap.fromTo(Array.from(items), 
        { opacity: 0, y: 30, scale: 0.9 },
        { 
            opacity: 1, 
            y: 0, 
            scale: 1,
            duration: 0.8,
            stagger: 0.1,
            delay: 0.2,
            ease: 'back.out(1.7)'
        }
    );
}

function animateSection(sectionElement) {
    const heading = sectionElement.querySelector('h2');
    const content = sectionElement.querySelectorAll('p, .card, .grid > *');
    
    gsap.to(sectionElement, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        ease: 'power2.out'
    });
    
    if (heading) {
        gsap.fromTo(heading,
            { opacity: 0, y: -20 },
            { opacity: 1, y: 0, duration: 0.8, delay: 0.1, ease: 'power2.out' }
        );
    }
    
    if (content.length > 0) {
        gsap.fromTo(Array.from(content),
            { opacity: 0, y: 20 },
            { 
                opacity: 1, 
                y: 0, 
                duration: 0.6, 
                stagger: 0.05,
                delay: 0.3,
                ease: 'power2.out'
            }
        );
    }
}

function animateDefault(element) {
    gsap.to(element, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        ease: 'back.out(1.7)'
    });
}

/**
 * Advanced Parallax Effects
 */
function initParallaxEffects() {
    // Parallax for hero sections
    const heroElements = document.querySelectorAll('.trip-choice, .destination-card');
    
    heroElements.forEach(element => {
        ScrollTrigger.create({
            trigger: element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
            onUpdate: self => {
                const progress = self.progress;
                const yPos = progress * 50;
                gsap.set(element, { y: yPos });
            }
        });
    });
    
    // Background parallax for cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        ScrollTrigger.create({
            trigger: card,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 2,
            onUpdate: self => {
                const img = card.querySelector('img');
                if (img) {
                    const yPos = -(self.progress * 30);
                    gsap.set(img, { y: yPos });
                }
            }
        });
    });
    
    // Floating animation for navigation
    gsap.to('#nav_up', {
        y: -10,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'power2.inOut'
    });
}

/**
 * Micro-interactions and Hover Effects
 */
function initMicroInteractions() {
    // Enhanced card hover effects
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, {
                scale: 1.05,
                y: -10,
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                duration: 0.4,
                ease: 'power2.out'
            });
            
            // Animate card content
            const content = card.querySelector('.card-content, h3, p');
            if (content) {
                gsap.to(content, {
                    y: -5,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                scale: 1,
                y: 0,
                boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                duration: 0.4,
                ease: 'power2.out'
            });
            
            const content = card.querySelector('.card-content, h3, p');
            if (content) {
                gsap.to(content, {
                    y: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        });
    });
    
    // Button hover effects
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            gsap.to(button, {
                scale: 1.05,
                duration: 0.2,
                ease: 'power2.out'
            });
        });
        
        button.addEventListener('mouseleave', () => {
            gsap.to(button, {
                scale: 1,
                duration: 0.2,
                ease: 'power2.out'
            });
        });
        
        button.addEventListener('click', () => {
            // Ripple effect
            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255,255,255,0.3);
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            const rect = button.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
            ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';
            
            button.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });
    
    // Logo animation
    const logo = document.querySelector('.logo i');
    if (logo) {
        gsap.to(logo, {
            rotation: 360,
            duration: 20,
            repeat: -1,
            ease: 'none'
        });
        
        logo.addEventListener('click', () => {
            gsap.to(logo, {
                scale: 1.2,
                duration: 0.3,
                yoyo: true,
                repeat: 1,
                ease: 'power2.out'
            });
        });
    }
}

/**
 * Advanced UI Components
 */
function initAdvancedUI() {
    // Enhanced tab functionality
    initTabs();
    initModals();
    initForms();
    initCountdowns();
    initSearchFunctionality();
}

function initTabs() {
    const tabContainers = document.querySelectorAll('.tabs, .destination-tabs');
    
    tabContainers.forEach(container => {
        const tabs = container.querySelectorAll('.tab');
        const contents = container.nextElementSibling?.querySelectorAll?.('[data-tab-content]');
        
        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => {
                // Update active states
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                // Animate tab indicator
                gsap.to(tab, {
                    scale: 1.1,
                    duration: 0.2,
                    yoyo: true,
                    repeat: 1,
                    ease: 'power2.out'
                });
                
                // Handle content switching if available
                if (contents && contents[index]) {
                    contents.forEach(content => content.style.display = 'none');
                    contents[index].style.display = 'block';
                    
                    gsap.fromTo(contents[index],
                        { opacity: 0, y: 20 },
                        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
                    );
                }
            });
        });
    });
}

function initModals() {
    const modalTriggers = document.querySelectorAll('[href*="#payment-modal"], [data-modal]');
    const modals = document.querySelectorAll('.modal-overlay');
    
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const modalId = trigger.getAttribute('href')?.substring(1) || trigger.dataset.modal;
            const modal = document.getElementById(modalId);
            
            if (modal) {
                modal.style.display = 'flex';
                gsap.fromTo(modal,
                    { opacity: 0 },
                    { opacity: 1, duration: 0.3, ease: 'power2.out' }
                );
                
                const container = modal.querySelector('.modal-container');
                if (container) {
                    gsap.fromTo(container,
                        { scale: 0.8, y: 50 },
                        { scale: 1, y: 0, duration: 0.4, ease: 'back.out(1.7)' }
                    );
                }
                
                // Trap focus in modal
                trapFocus(modal);
            }
        });
    });
    
    // Close modal handlers
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.modal-close-btn');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                closeModal(modal);
            });
        }
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
    });
    
    // ESC key to close modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal-overlay[style*="flex"]');
            if (openModal) {
                closeModal(openModal);
            }
        }
    });
}

function closeModal(modal) {
    const container = modal.querySelector('.modal-container');
    
    if (container) {
        gsap.to(container, {
            scale: 0.8,
            y: 50,
            duration: 0.3,
            ease: 'power2.in'
        });
    }
    
    gsap.to(modal, {
        opacity: 0,
        duration: 0.3,
        ease: 'power2.out',
        onComplete: () => {
            modal.style.display = 'none';
        }
    });
}

function initForms() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            // Enhanced focus effects
            input.addEventListener('focus', () => {
                gsap.to(input, {
                    scale: 1.02,
                    boxShadow: '0 0 20px rgba(0,123,255,0.3)',
                    duration: 0.2,
                    ease: 'power2.out'
                });
            });
            
            input.addEventListener('blur', () => {
                gsap.to(input, {
                    scale: 1,
                    boxShadow: '0 0 0px rgba(0,123,255,0)',
                    duration: 0.2,
                    ease: 'power2.out'
                });
            });
            
            // Real-time validation feedback
            input.addEventListener('input', () => {
                validateInput(input);
            });
        });
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Animate submit button
            const submitBtn = form.querySelector('[type="submit"]');
            if (submitBtn) {
                gsap.to(submitBtn, {
                    scale: 0.95,
                    duration: 0.1,
                    yoyo: true,
                    repeat: 1,
                    ease: 'power2.out',
                    onComplete: () => {
                        // Show success message
                        showNotification('Form submitted successfully!', 'success');
                    }
                });
            }
        });
    });
}

function validateInput(input) {
    const value = input.value.trim();
    let isValid = true;
    
    // Basic validation rules
    if (input.required && !value) {
        isValid = false;
    } else if (input.type === 'email' && value && !/\S+@\S+\.\S+/.test(value)) {
        isValid = false;
    }
    
    // Visual feedback
    if (isValid) {
        input.style.borderColor = '#28a745';
        input.style.boxShadow = '0 0 5px rgba(40,167,69,0.3)';
    } else {
        input.style.borderColor = '#dc3545';
        input.style.boxShadow = '0 0 5px rgba(220,53,69,0.3)';
    }
}

function initCountdowns() {
    const countdownTimers = document.querySelectorAll('.countdown-timer');
    
    function updateCountdowns() {
        countdownTimers.forEach(timer => {
            const endDate = new Date(timer.dataset.endDate || Date.now() + 86400000).getTime();
            const now = new Date().getTime();
            const distance = endDate - now;
            
            if (distance < 0) {
                timer.innerHTML = '<span style="color: #ff6b6b; font-weight: bold;">EXPIRED</span>';
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            const segments = timer.querySelectorAll('.timer-segment');
            if (segments.length === 4) {
                segments[0].querySelector('.timer-value').textContent = String(days).padStart(2, '0');
                segments[1].querySelector('.timer-value').textContent = String(hours).padStart(2, '0');
                segments[2].querySelector('.timer-value').textContent = String(minutes).padStart(2, '0');
                segments[3].querySelector('.timer-value').textContent = String(seconds).padStart(2, '0');
            }
        });
    }
    
    if (countdownTimers.length > 0) {
        updateCountdowns();
        setInterval(updateCountdowns, 1000);
    }
}

function initSearchFunctionality() {
    const searchInputs = document.querySelectorAll('[type="search"], #blog-search-input, #location-search');
    
    searchInputs.forEach(input => {
        let searchTimeout;
        
        input.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            
            // Add loading indicator
            const loadingIndicator = createLoadingIndicator();
            input.parentNode.appendChild(loadingIndicator);
            
            searchTimeout = setTimeout(() => {
                performSearch(input.value, input);
                loadingIndicator.remove();
            }, 300);
        });
    });
}

function performSearch(query, inputElement) {
    const searchTargets = document.querySelectorAll('.blog-post-card, .destination-card, .accommodation-card');
    let visibleCount = 0;
    
    searchTargets.forEach(target => {
        const text = target.textContent.toLowerCase();
        const matches = text.includes(query.toLowerCase());
        
        if (matches || query === '') {
            target.style.display = 'block';
            visibleCount++;
            
            gsap.fromTo(target,
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
            );
        } else {
            gsap.to(target, {
                opacity: 0,
                y: -10,
                duration: 0.2,
                ease: 'power2.in',
                onComplete: () => {
                    target.style.display = 'none';
                }
            });
        }
    });
    
    // Show "no results" message if needed
    const noResults = document.getElementById('no-results-message');
    if (noResults) {
        if (visibleCount === 0 && query !== '') {
            noResults.style.display = 'block';
            gsap.fromTo(noResults,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
            );
        } else {
            noResults.style.display = 'none';
        }
    }
}

/**
 * Accessibility Enhancements
 */
function initAccessibility() {
    // Skip link functionality
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) {
        skipLink.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(skipLink.getAttribute('href'));
            if (target) {
                target.focus();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
    
    // Enhanced keyboard navigation
    document.addEventListener('keydown', (e) => {
        // Custom keyboard shortcuts
        if (e.altKey) {
            switch (e.key) {
                case 'h':
                    e.preventDefault();
                    document.querySelector('.logo').focus();
                    break;
                case 's':
                    e.preventDefault();
                    const searchInput = document.querySelector('[type="search"], #location-search');
                    if (searchInput) searchInput.focus();
                    break;
                case 'm':
                    e.preventDefault();
                    const menuToggle = document.querySelector('.menu-toggle');
                    if (menuToggle) menuToggle.click();
                    break;
            }
        }
    });
    
    // Focus management for dynamic content
    const dynamicContent = document.querySelectorAll('[data-dynamic]');
    dynamicContent.forEach(element => {
        const observer = new MutationObserver(() => {
            // Ensure new content is accessible
            announceLiveRegion('New content loaded');
            manageFocus(element);
        });
        
        observer.observe(element, { childList: true, subtree: true });
    });
    
    // Reduced motion preferences
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.globalTimeline.timeScale(0.3);
        document.documentElement.style.setProperty('--animation-duration', '0.1s');
    }
}

function trapFocus(container) {
    const focusableElements = container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    container.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        }
    });
    
    firstElement?.focus();
}

function manageFocus(element) {
    const firstFocusable = element.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (firstFocusable) {
        firstFocusable.focus();
    }
}

function announceLiveRegion(message) {
    const liveRegion = document.getElementById('live-region') || createLiveRegion();
    liveRegion.textContent = message;
    
    setTimeout(() => {
        liveRegion.textContent = '';
    }, 1000);
}

function createLiveRegion() {
    const liveRegion = document.createElement('div');
    liveRegion.id = 'live-region';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.style.cssText = `
        position: absolute;
        left: -10000px;
        width: 1px;
        height: 1px;
        overflow: hidden;
    `;
    document.body.appendChild(liveRegion);
    return liveRegion;
}

/**
 * Dream Weaver AI Integration
 */
function initDreamWeaver() {
    const dreamForm = document.getElementById('dream-form');
    const dreamBtn = document.getElementById('explore-ai-btn');
    const backBtn = document.getElementById('home-btn-dream');
    const loadingSpinner = document.getElementById('loading-spinner');
    const dreamGallery = document.getElementById('dream-gallery');
    
    if (!dreamForm) return;
    
    dreamBtn?.addEventListener('click', () => {
        showPanel('ui-dream-weaver');
    });
    
    backBtn?.addEventListener('click', () => {
        showPanel('ui-globe');
    });
    
    dreamForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const prompt = document.getElementById('dream-prompt').value.trim();
        if (!prompt) return;
        
        // Show loading
        loadingSpinner.style.display = 'flex';
        dreamGallery.innerHTML = '';
        
        try {
            // Simulate AI image generation (replace with real API)
            await simulateImageGeneration(prompt);
            
            // Show result
            const imageUrl = `https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&auto=format&fit=crop&q=80`;
            
            dreamGallery.innerHTML = `
                <div style="text-align: center;">
                    <img src="${imageUrl}" alt="Generated travel scene: ${prompt}" style="max-width: 100%; border-radius: 12px;">
                    <p style="margin-top: 1rem; color: var(--text-secondary);">"${prompt}"</p>
                </div>
            `;
            
        } catch (error) {
            dreamGallery.innerHTML = `
                <div style="text-align: center; color: var(--color-warning);">
                    <i class="fa-solid fa-exclamation-triangle"></i>
                    <p>Unable to generate image. Please try again.</p>
                </div>
            `;
        } finally {
            loadingSpinner.style.display = 'none';
        }
    });
}

async function simulateImageGeneration(prompt) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
}

/**
 * Oracle Deck Feature
 */
function initOracleDeck() {
    const oracleBtn = document.getElementById('explore-oracle-btn');
    const drawCardBtn = document.getElementById('draw-card-btn');
    const backBtn = document.getElementById('home-btn-oracle');
    const oracleResult = document.getElementById('oracle-result');
    
    const oracleCards = [
        {
            title: "The Mountain Peak",
            message: "Adventure awaits at great heights. Consider destinations with majestic mountains - Nepal, Switzerland, or Patagonia call to your wandering spirit.",
            icon: "🏔️"
        },
        {
            title: "The Ocean's Call",
            message: "The sea speaks to your soul. Island paradises like the Maldives, Bora Bora, or coastal gems like Santorini await your arrival.",
            icon: "🌊"
        },
        {
            title: "The Ancient Path",
            message: "History beckons from forgotten ruins. Explore the mysteries of Petra, Machu Picchu, or the temples of Angkor Wat.",
            icon: "🏛️"
        },
        {
            title: "The Northern Lights",
            message: "Magic dances in the arctic sky. Iceland, Norway, or northern Canada offer celestial shows that will transform your perspective.",
            icon: "🌌"
        },
        {
            title: "The Desert Rose",
            message: "Solitude and beauty bloom in arid lands. The Sahara, Atacama, or Arabian deserts hold secrets waiting to be discovered.",
            icon: "🌹"
        },
        {
            title: "The City of Dreams",
            message: "Urban energy calls to your spirit. Tokyo, New York, or Dubai offer endless possibilities and cultural revelations.",
            icon: "🏙️"
        }
    ];
    
    if (!oracleBtn) return;
    
    oracleBtn.addEventListener('click', () => {
        showPanel('ui-oracle-deck');
    });
    
    backBtn?.addEventListener('click', () => {
        showPanel('ui-globe');
    });
    
    drawCardBtn?.addEventListener('click', () => {
        const randomCard = oracleCards[Math.floor(Math.random() * oracleCards.length)];
        
        // Animate card draw
        gsap.to(drawCardBtn, {
            scale: 0.9,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            ease: 'power2.out'
        });
        
        // Show result with animation
        setTimeout(() => {
            oracleResult.innerHTML = `
                <div style="text-align: center; animation: fadeInUp 0.8s ease-out;">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">${randomCard.icon}</div>
                    <h3 style="color: var(--color-brand); margin-bottom: 1rem;">${randomCard.title}</h3>
                    <p style="line-height: 1.6;">${randomCard.message}</p>
                </div>
            `;
            
            gsap.fromTo(oracleResult,
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }
            );
        }, 500);
    });
}

/**
 * Utility Functions
 */
function showPanel(panelId) {
    const panels = document.querySelectorAll('.ui-panel');
    
    panels.forEach(panel => {
        if (panel.id === panelId) {
            panel.style.display = 'flex';
            gsap.fromTo(panel,
                { opacity: 0, scale: 0.9 },
                { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }
            );
        } else {
            gsap.to(panel, {
                opacity: 0,
                scale: 0.9,
                duration: 0.3,
                ease: 'power2.in',
                onComplete: () => {
                    panel.style.display = 'none';
                }
            });
        }
    });
}

function createLoadingIndicator() {
    const indicator = document.createElement('div');
    indicator.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
    indicator.style.cssText = `
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--color-brand);
    `;
    return indicator;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 12px 24px;
        border-radius: 8px;
        color: white;
        font-family: Poppins, sans-serif;
        font-weight: 500;
        box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        backdrop-filter: blur(10px);
        transform: translateX(400px);
        transition: transform 0.4s ease;
        ${type === 'success' ? 'background: #28a745;' : ''}
        ${type === 'error' ? 'background: #dc3545;' : ''}
        ${type === 'info' ? 'background: #17a2b8;' : ''}
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => notification.remove(), 400);
    }, 4000);
}

function monitorPerformance() {
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                
                console.log(`⚡ Page loaded in ${loadTime}ms`);
                
                if (loadTime > 3000) {
                    console.warn('⚠️ Slow page load detected. Consider optimizations.');
                }
            }, 100);
        });
    }
}

// CSS Keyframes for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .skip-link {
        position: absolute;
        top: -40px;
        left: 6px;
        background: var(--color-brand);
        color: white;
        padding: 8px;
        text-decoration: none;
        border-radius: 4px;
        z-index: 10000;
        transform: translateY(-100%);
        transition: transform 0.3s;
    }
    
    .skip-link:focus {
        transform: translateY(0);
    }
`;
document.head.appendChild(style);