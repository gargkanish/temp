/**
 * ==========================================================================
 * THE TRIP - UNIFIED JAVASCRIPT
 * ==========================================================================
 * This file contains all the necessary JavaScript for the website.
 * It uses a modular approach, initializing features based on the
 * currently active page to optimize performance.
 */

class ThemeManager {
    constructor(toggleButtonId) {
        this.themeToggle = document.getElementById(toggleButtonId);
        if (this.themeToggle) this.init();
    }

    init() {
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light-theme');
        }
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
    }

    toggleTheme() {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    }
}

class UIManager {
    constructor() {
        this.initScrollReveal();
        this.initTabs();
        this.initModals();
        this.initFaqs();
    }

    initScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    }

    initTabs() {
        document.querySelectorAll('.tabs').forEach(container => {
            container.addEventListener('click', (e) => {
                if (e.target.classList.contains('tab')) {
                    container.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                    e.target.classList.add('active');
                }
            });
        });
    }

    initModals() {
        const modalOverlay = document.getElementById('payment-modal');
        if (!modalOverlay) return;

        document.querySelectorAll('[href="#payment-modal"]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                modalOverlay.classList.add('active');
            });
        });

        const closeModal = () => modalOverlay.classList.remove('active');
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay || e.target.closest('.modal-close-btn')) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });
    }

    initFaqs() {
        document.querySelectorAll('.faq-item').forEach(item => {
            item.addEventListener('toggle', () => {
                if (item.open) {
                    document.querySelectorAll('.faq-item').forEach(other => {
                        if (other !== item) other.open = false;
                    });
                }
            });
        });
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 10);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 500);
        }, 4000);
    }
}

function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');
    const passwordToggle = document.getElementById('password-toggle');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;
        emailError.textContent = ''; passwordError.textContent = '';
        emailInput.classList.remove('error'); passwordInput.classList.remove('error');

        if (emailInput.value !== 'user@example.com') {
            emailError.textContent = 'Invalid email. (Hint: user@example.com)';
            emailInput.classList.add('error'); isValid = false;
        }
        if (passwordInput.value !== 'password123') {
            passwordError.textContent = 'Incorrect password. (Hint: password123)';
            passwordInput.classList.add('error'); isValid = false;
        }
        if (isValid) window.location.href = 'index.html';
    });

    if (passwordToggle) {
        passwordToggle.addEventListener('click', () => {
            const isPassword = passwordInput.type === 'password';
            passwordInput.type = isPassword ? 'text' : 'password';
            passwordToggle.querySelector('i').classList.toggle('fa-eye');
            passwordToggle.querySelector('i').classList.toggle('fa-eye-slash');
        });
    }
}

function initItineraryPage(uiManager) {
    const builder = document.getElementById('itinerary-builder');
    if (!builder) return;

    let draggedItem = null;
    let itineraryData = {};

    const addActivityToDay = (activityEl, dayNum, dropZone) => {
        const clone = activityEl.cloneNode(true);
        clone.className = 'itinerary-item scheduled';
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-activity';
        removeBtn.innerHTML = '<i class="fa-solid fa-times"></i>';
        removeBtn.onclick = () => removeActivityFromDay(clone, dayNum);
        clone.appendChild(removeBtn);
        
        const emptyMessage = dropZone.querySelector('.empty-day-message');
        if (emptyMessage) emptyMessage.remove();
        
        dropZone.appendChild(clone);

        itineraryData[dayNum].push({
            name: clone.querySelector('strong').textContent,
            duration: parseInt(activityEl.dataset.duration),
            cost: parseInt(activityEl.dataset.cost),
        });
        updateStats();
    };
    
    const removeActivityFromDay = (activityEl, dayNum) => {
        const activityName = activityEl.querySelector('strong').textContent;
        itineraryData[dayNum] = itineraryData[dayNum].filter(act => act.name !== activityName);
        activityEl.remove();
        
        const dropZone = document.querySelector(`.drop-zone[data-day="${dayNum}"]`);
        if (dropZone && dropZone.children.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'empty-day-message';
            emptyMessage.innerHTML = '<i class="fa-solid fa-plus-circle"></i><p>Drag activities here</p>';
            dropZone.appendChild(emptyMessage);
        }
        
        updateStats();
    };

    const updateStats = () => {
        let totalActivities = 0, totalCost = 0, totalTime = 0;
        Object.keys(itineraryData).forEach(dayNum => {
            let dayTime = 0, dayCost = 0;
            itineraryData[dayNum].forEach(act => {
                totalActivities++; totalCost += act.cost; totalTime += act.duration;
                dayTime += act.duration; dayCost += act.cost;
            });
            const dayEl = document.querySelector(`.itinerary-day .drop-zone[data-day="${dayNum}"]`).closest('.itinerary-day');
            if (dayEl) {
                dayEl.querySelector('.day-time').textContent = `${dayTime}h`;
                dayEl.querySelector('.day-cost').textContent = `$${dayCost}`;
            }
        });
        document.getElementById('total-activities').textContent = totalActivities;
        document.getElementById('total-cost').textContent = `$${totalCost}`;
        document.getElementById('total-time').textContent = `${totalTime}h`;
    };

    const generateDays = () => {
        const duration = parseInt(document.getElementById('trip-duration').value);
        const daysContainer = document.getElementById('itinerary-days');
        daysContainer.innerHTML = '';
        itineraryData = {};
        for (let i = 1; i <= duration; i++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'itinerary-day card';
            dayEl.innerHTML = `
                <div class="day-header" style="display:flex; justify-content:space-between; align-items:center;">
                    <h4><i class="fa-solid fa-calendar-day"></i> Day ${i}</h4>
                    <div class="day-stats" style="display:flex; gap:1rem;"><span class="day-time">0h</span><span class="day-cost">$0</span></div>
                </div>
                <div class="drop-zone" data-day="${i}">
                    <div class="empty-day-message"><i class="fa-solid fa-plus-circle"></i><p>Drag activities here</p></div>
                </div>`;
            daysContainer.appendChild(dayEl);
            itineraryData[i] = [];
        }
        updateStats();
    };

    builder.addEventListener('dragstart', e => { 
        if (e.target.classList.contains('itinerary-item') && !e.target.classList.contains('scheduled')) {
            draggedItem = e.target;
            e.dataTransfer.effectAllowed = 'copy';
        }
    });
    
    builder.addEventListener('dragover', e => { 
        if (e.target.closest('.drop-zone')) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            const dropZone = e.target.closest('.drop-zone');
            dropZone.classList.add('drag-over');
        }
    });

    builder.addEventListener('dragleave', e => {
        const dropZone = e.target.closest('.drop-zone');
        if (dropZone) {
            dropZone.classList.remove('drag-over');
        }
    });
    
    builder.addEventListener('drop', e => {
        e.preventDefault();
        const dropZone = e.target.closest('.drop-zone');
        if (dropZone && draggedItem) {
            dropZone.classList.remove('drag-over');
            addActivityToDay(draggedItem, dropZone.dataset.day, dropZone);
        }
        draggedItem = null;
    });
    
    document.getElementById('trip-duration').addEventListener('change', generateDays);
    generateDays();
}

function initHeader() {
    const headerHtml = `
        <a href="index.html" title="Go to the homepage" class="logo" aria-label="The Trip Home">
            <i class="fa-solid fa-earth-americas" aria-hidden="true"></i>
            <h1>The Trip</h1>
        </a>
        <nav class="header-nav" role="navigation" aria-label="Main Navigation">
            <ul>
                <li><a href="index.html">Home</a></li>
                <li><a href="destination.html">Destinations</a></li>
                <li><a href="gallery.html">Gallery</a></li>
                <li><a href="blog.html">Blog</a></li>
                <li><a href="deals.html">Deals</a></li>
                <li><a href="booking.html">Book Now</a></li>
            </ul>
        </nav>
        <div class="header-right">
            <button id="theme-toggle" class="btn theme-toggle-btn" aria-label="Toggle dark/light mode">
                <i class="fa-solid fa-sun" aria-hidden="true"></i>
                <i class="fa-solid fa-moon" aria-hidden="true"></i>
            </button>
            <a href="log.html" class="btn account-btn">
                <i class="fa-regular fa-user" aria-hidden="true"></i>
                <span>Account</span>
            </a>
        </div>
    `;

    const navBarHtml = `
        <a href="itinerary-builder.html" aria-label="Itinerary Builder"><i class="fa-solid fa-pen-ruler" aria-hidden="true"></i><span>Planner</span></a>
        <a href="#hotels" aria-label="Hotels"><i class="fa-solid fa-hotel" aria-hidden="true"></i><span>Hotels</span></a>
        <a href="#trains" aria-label="Trains"><i class="fa-solid fa-train" aria-hidden="true"></i><span>Trains</span></a>
        <a href="#cabs" aria-label="Cabs"><i class="fa-solid fa-taxi" aria-hidden="true"></i><span>Cabs</span></a>
        <a href="#offers" aria-label="Offers"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i><span>Offers</span></a>
    `;

    const header = document.getElementById('header');
    if (header) {
        header.innerHTML = headerHtml;
    }

    const navBar = document.getElementById('nav_bar');
    if (navBar) {
        navBar.innerHTML = navBarHtml;
    }
}


class App {
    constructor() {
        this.pageId = document.body.id;
        this.initCommon();
        this.initPageSpecific();
    }

    initCommon() {
        initHeader();
        new ThemeManager('theme-toggle');
        this.uiManager = new UIManager();
    }

    initPageSpecific() {
        switch (this.pageId) {
            case 'page-login': initLoginPage(); break;
            case 'page-itinerary': initItineraryPage(this.uiManager); break;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new App());