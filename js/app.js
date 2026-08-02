import { API } from './api.js';

function initTheme() {
    const savedTheme = localStorage.getItem('sniplink_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    let theme = 'dark';
    if (savedTheme === 'light') theme = 'light';
    else if (savedTheme === 'dark') theme = 'dark';
    else if (savedTheme === 'system') theme = prefersDark ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', theme);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const nextTheme = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('sniplink_theme', nextTheme);
}

function initSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    const collapsed = localStorage.getItem('sniplink_sidebar_collapsed') === 'true';
    if (collapsed) {
        sidebar.classList.add('collapsed');
        document.body.classList.add('sidebar-collapsed');
    }

    const toggleBtn = document.getElementById('sidebarToggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            const isCollapsed = sidebar.classList.contains('collapsed');
            localStorage.setItem('sniplink_sidebar_collapsed', isCollapsed);
            
            if (isCollapsed) {
                document.body.classList.add('sidebar-collapsed');
            } else {
                document.body.classList.remove('sidebar-collapsed');
            }
        });
    }

    // Highlight active nav item
    const currentPath = window.location.pathname;
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href && currentPath.includes(href)) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

function initMobileMenu() {
    const sidebar = document.querySelector('.sidebar');
    const mobileToggle = document.getElementById('mobileMenuToggle');
    
    if (sidebar && mobileToggle) {
        let overlay = document.querySelector('.mobile-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'mobile-overlay';
            document.body.appendChild(overlay);
        }

        mobileToggle.addEventListener('click', () => {
            sidebar.classList.add('mobile-open');
            overlay.classList.add('active');
        });

        overlay.addEventListener('click', () => {
            sidebar.classList.remove('mobile-open');
            overlay.classList.remove('active');
        });
    }
}

function initDropdown() {
    const avatarBtn = document.getElementById('userAvatarBtn');
    const dropdownMenu = document.getElementById('dropdownMenu');
    const userDropdown = document.querySelector('.user-dropdown');

    if (avatarBtn && dropdownMenu && userDropdown) {
        avatarBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.classList.toggle('active');
            userDropdown.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (!userDropdown.contains(e.target)) {
                dropdownMenu.classList.remove('active');
                userDropdown.classList.remove('active');
            }
        });
    }
}

function initNotifications() {
    const notifBtn = document.getElementById('notificationBtn');
    if (notifBtn) {
        notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            // In a real app, this would show a notification dropdown
            import('./utils.js').then(({showToast}) => {
                showToast('You have 3 new notifications!', 'info');
            });
        });
    }
}

function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const globalSearch = document.getElementById('globalSearch') || document.getElementById('urlSearchInput');
            if (globalSearch) {
                globalSearch.focus();
            }
        }
        
        // Ctrl/Cmd + N
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            const createBtn = document.getElementById('createUrlBtn');
            if (createBtn) {
                createBtn.click();
            }
        }

        // Escape
        if (e.key === 'Escape') {
            // Close modals
            const modalOverlay = document.querySelector('.modal-overlay');
            if (modalOverlay && modalOverlay.classList.contains('active')) {
                modalOverlay.classList.remove('active');
            }
            
            // Close dropdowns
            const dropdownMenu = document.getElementById('dropdownMenu');
            if (dropdownMenu && dropdownMenu.classList.contains('active')) {
                dropdownMenu.classList.remove('active');
                document.querySelector('.user-dropdown').classList.remove('active');
            }

            // Close mobile menu
            const sidebar = document.querySelector('.sidebar');
            const mobileOverlay = document.querySelector('.mobile-overlay');
            if (sidebar && sidebar.classList.contains('mobile-open')) {
                sidebar.classList.remove('mobile-open');
                if (mobileOverlay) mobileOverlay.classList.remove('active');
            }
        }
    });
}

function checkAuth() {
    const isProtectedPage = ['dashboard.html', 'analytics.html', 'profile.html', 'settings.html'].some(p => window.location.pathname.includes(p));
    
    if (isProtectedPage && !API.isAuthenticated()) {
        window.location.href = 'login.html';
    }
}

function updateUserUI() {
    const user = API.getCurrentUser();
    if (user) {
        const nameEls = document.querySelectorAll('.user-name');
        nameEls.forEach(el => el.textContent = user.name);
        
        const avatarEls = document.querySelectorAll('.avatar');
        avatarEls.forEach(el => {
            if (user.avatar) {
                el.style.backgroundImage = `url(${user.avatar})`;
                el.style.backgroundSize = 'cover';
                el.textContent = '';
            } else {
                import('./utils.js').then(({getInitials}) => {
                    el.textContent = getInitials(user.name);
                });
            }
        });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    const dropdownLogout = document.getElementById('dropdownLogout');
    
    const handleLogout = async (e) => {
        if(e) e.preventDefault();
        await API.logout();
        window.location.href = 'login.html';
    };

    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (dropdownLogout) dropdownLogout.addEventListener('click', handleLogout);
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initSidebar();
    initDropdown();
    initKeyboardShortcuts();
    initMobileMenu();
    initNotifications();
    checkAuth();
    updateUserUI();
});
