(function() {
    // Step 1: Immediate client-side check to prevent page flashing
    const token = localStorage.getItem('token');
    let userRole = localStorage.getItem('userRole'); // 'admin' or 'employee'

    // Get current filename/path info
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1);

    // Public pages that do not require auth
    const isPublicPage = page === 'login.html' || 
                         page === 'signup.html' || 
                         page === 'forgot_password.html' || 
                         page === 'reset_password.html' || 
                         page === '' || 
                         page === 'index.html';

    const loginPath = path.includes('/inside_ma/') ? '../login.html' : 'login.html';
    const mainDashboardPath = path.includes('/inside_ma/') ? '../main_dashboard.html' : 'main_dashboard.html';

    if (!token && !isPublicPage) {
        alert('Please login first');
        window.location.href = loginPath;
        return;
    }

    // Role restrictions mapping
    const restrictions = {
        employee: [
            'admin_view_requests.html',
            'admin_manage_balance.html',
            'create_admin.html',
            'create-admin', // handles backend path /admin/create-admin
            'manage_customers.html',
            'manage_products.html',
            'manage_pricing.html',
            'view_all_data.html',
            'viewalldata.html',
            'create_manufacturer.html',
            'edit_manufacturer.html',
            'view_all_manufacturers.html',
            'view_manufacturer.html',
            'productSummary.html',
            'product_details.html'
        ],
        admin: [
            'view_leave_balance.html',
            'request_leave.html'
        ]
    };

    function enforceRoleRestrictions(role) {
        if (!role) return;
        const restrictedPages = restrictions[role] || [];
        const isRestricted = restrictedPages.some(restrictedPage => page.includes(restrictedPage));
        if (isRestricted) {
            alert('Access Denied: You do not have permission to view this page.');
            window.location.href = mainDashboardPath;
        }
    }

    function applyUiForRole(currentRole) {
        if (!currentRole) return;

        // --- Main Dashboard Controls ---
        if (page === 'main_dashboard.html') {
            const buttonGrid = document.querySelector('.button-grid');
            if (buttonGrid && currentRole === 'admin') {
                if (!document.getElementById('createAdminBtn')) {
                    const adminBtn = document.createElement('div');
                    adminBtn.className = 'dash-button';
                    adminBtn.id = 'createAdminBtn';
                    adminBtn.style.border = '2px solid black';
                    adminBtn.innerHTML = `
                        <h3>Create Admin</h3>
                        <p>Register a new system administrator</p>
                    `;
                    adminBtn.addEventListener('click', () => {
                        window.location.href = '/admin/create-admin';
                    });
                    buttonGrid.appendChild(adminBtn);
                }
            }
        }

        // --- HR Dashboard Controls ---
        if (page === 'hr_dashboard.html') {
            const employeeButtons = document.querySelectorAll('.button-employee');
            const adminButtons = document.querySelectorAll('.button-admin');

            if (currentRole === 'admin') {
                employeeButtons.forEach(btn => btn.style.display = 'none');
                adminButtons.forEach(btn => btn.style.display = 'block');
            } else if (currentRole === 'employee') {
                employeeButtons.forEach(btn => btn.style.display = 'block');
                adminButtons.forEach(btn => btn.style.display = 'none');
            }
        }

        // --- Manufacturing Dashboard Controls ---
        if (page === 'manufacturer_dashboard.html') {
            const buttons = document.querySelectorAll('.button-grid a');
            buttons.forEach(btn => {
                const href = btn.getAttribute('href') || '';
                if (currentRole === 'employee') {
                    if (href.includes('manage_requirements.html') || href.includes('manage_files.html')) {
                        btn.style.display = 'block';
                    } else {
                        btn.style.display = 'none';
                    }
                } else if (currentRole === 'admin') {
                    btn.style.display = 'block';
                }
            });
        }

        // --- Alternative manufa.html Controls ---
        if (page === 'manufa.html') {
            const buttons = document.querySelectorAll('.nav-btn');
            buttons.forEach(btn => {
                const href = btn.getAttribute('data-href') || '';
                if (currentRole === 'employee') {
                    if (href.includes('CustomerRequirement.html') || 
                        href.includes('Filestorage.html') || 
                        href.includes('manage_requirements.html') || 
                        href.includes('manage_files.html')) {
                        btn.style.display = 'block';
                    } else {
                        btn.style.display = 'none';
                    }
                } else if (currentRole === 'admin') {
                    btn.style.display = 'block';
                }
            });
        }
    }

    if (token && userRole) {
        enforceRoleRestrictions(userRole);
    }

    // Step 2: Validate token with backend asynchronously
    if (token && !isPublicPage) {
        fetch('http://localhost:8000/users/verify-token', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(response => response.json())
        .then(data => {
            if (!data.success) {
                // Token invalid or expired
                localStorage.removeItem('token');
                localStorage.removeItem('userName');
                localStorage.removeItem('userRole');
                alert('Session expired. Please login again.');
                window.location.href = loginPath;
            } else {
                // Update local storage in case role/name changed
                localStorage.setItem('userRole', data.user.role);
                if (data.user.name) {
                    localStorage.setItem('userName', data.user.name);
                }

                if (data.user.role !== userRole) {
                    userRole = data.user.role;
                }

                enforceRoleRestrictions(userRole);
                applyUiForRole(userRole);
            }
        })
        .catch(err => {
            console.error('Auth verification failed:', err);
        });
    }

    // Step 3: Handle button visibility and dynamic UI elements on DOMContentLoaded
    document.addEventListener('DOMContentLoaded', function() {
        const currentRole = localStorage.getItem('userRole') || userRole;
        if (!currentRole) return;
        applyUiForRole(currentRole);
    });
})();
