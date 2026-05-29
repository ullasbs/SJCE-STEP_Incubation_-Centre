/**
 * API Configuration
 * Centralized configuration for all API endpoints and authentication
 */

const API_CONFIG = {
    // Base API URL - Update this to match your XAMPP server location
    BASE_URL: 'http://localhost/Incubation_center/Server/api',
    
    // API Endpoints
    ENDPOINTS: {
        // Authentication
        LOGIN: '/login.php',
        LOGOUT: '/logout.php',
        VERIFY_TOKEN: '/verify_token.php',
        
        // Manufacturer CRUD
        CREATE_MANUFACTURER: '/create.php',
        READ_MANUFACTURERS: '/read.php',
        UPDATE_MANUFACTURER: '/update.php',
        DELETE_MANUFACTURER: '/delete.php',
        
        // User Management
        GET_USERS: '/get_users.php',
        GET_USER: '/get_user.php',
        CREATE_USER: '/create_user.php',
        UPDATE_USER: '/update_user.php',
        DELETE_USER: '/delete_user.php'
    },
    
    // Upload URL for files
    UPLOAD_URL: 'http://localhost/Incubation_center/Server/uploads/',
    
    // Storage keys
    STORAGE: {
        AUTH_TOKEN: 'sjce_auth_token',
        USER_DATA: 'sjce_user_data',
        SESSION_FLAG: 'sjce_authenticated'
    }
};

/**
 * API Helper Functions
 */
const API = {
    /**
     * Get authentication token from localStorage
     */
    getToken() {
        return localStorage.getItem(API_CONFIG.STORAGE.AUTH_TOKEN);
    },
    
    /**
     * Set authentication token in localStorage
     */
    setToken(token) {
        localStorage.setItem(API_CONFIG.STORAGE.AUTH_TOKEN, token);
    },
    
    /**
     * Get user data from localStorage
     */
    getUserData() {
        const data = localStorage.getItem(API_CONFIG.STORAGE.USER_DATA);
        return data ? JSON.parse(data) : null;
    },
    
    /**
     * Set user data in localStorage
     */
    setUserData(userData) {
        localStorage.setItem(API_CONFIG.STORAGE.USER_DATA, JSON.stringify(userData));
    },
    
    /**
     * Clear authentication data (logout)
     */
    clearAuth() {
        localStorage.removeItem(API_CONFIG.STORAGE.AUTH_TOKEN);
        localStorage.removeItem(API_CONFIG.STORAGE.USER_DATA);
        sessionStorage.removeItem(API_CONFIG.STORAGE.SESSION_FLAG);
    },
    
    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return !!this.getToken();
    },
    
    /**
     * Get full API URL
     */
    getUrl(endpoint) {
        return API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS[endpoint];
    },
    
    /**
     * Make authenticated API request
     */
    async request(endpoint, options = {}) {
        const url = typeof endpoint === 'string' && endpoint.startsWith('http') 
            ? endpoint 
            : API_CONFIG.BASE_URL + endpoint;
        
        const token = this.getToken();
        const headers = options.headers || {};
        
        // Add authorization header if token exists
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        // Add headers to options
        options.headers = headers;
        
        console.log('API Request:', url, options.method || 'GET');
        
        try {
            const response = await fetch(url, options);
            
            console.log('API Response status:', response.status);
            
            // Handle 401 Unauthorized - token expired or invalid
            if (response.status === 401) {
                this.clearAuth();
                const loginPath = window.location.pathname.includes('/inside_ma/') 
                    ? '../login.html' 
                    : 'login.html';
                window.location.href = loginPath;
                throw new Error('Authentication required. Please login.');
            }
            
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const data = await response.json();
                console.log('API Response data:', data);
                return data;
            }
            
            const text = await response.text();
            console.log('API Response text:', text);
            return text;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    },
    
    /**
     * Make GET request
     */
    async get(endpoint, params = {}) {
        const url = new URL(
            typeof endpoint === 'string' && endpoint.startsWith('http') 
                ? endpoint 
                : API_CONFIG.BASE_URL + endpoint
        );
        
        // Add query parameters
        Object.keys(params).forEach(key => {
            url.searchParams.append(key, params[key]);
        });
        
        return this.request(url.toString(), {
            method: 'GET'
        });
    },
    
    /**
     * Make POST request with JSON data
     */
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
    },
    
    /**
     * Make POST request with FormData (for file uploads)
     */
    async postFormData(endpoint, formData) {
        return this.request(endpoint, {
            method: 'POST',
            body: formData
            // Note: Don't set Content-Type header, browser will set it with boundary
        });
    },
    
    /**
     * Make PUT request
     */
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
    },
    
    /**
     * Make DELETE request
     */
    async delete(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
    },
    
    /**
     * Login user
     */
    async login(username, password) {
        const response = await this.post(API_CONFIG.ENDPOINTS.LOGIN, {
            username,
            password
        });
        
        if (response.success && response.data.token) {
            this.setToken(response.data.token);
            this.setUserData(response.data.user);
            sessionStorage.setItem(API_CONFIG.STORAGE.SESSION_FLAG, 'true');
        }
        
        return response;
    },
    
    /**
     * Logout user
     */
    async logout() {
        try {
            await this.post(API_CONFIG.ENDPOINTS.LOGOUT);
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.clearAuth();
            const loginPath = window.location.pathname.includes('/inside_ma/') 
                ? '../login.html' 
                : 'login.html';
            window.location.href = loginPath;
        }
    },
    
    /**
     * Verify current token
     */
    async verifyToken() {
        try {
            const response = await this.get(API_CONFIG.ENDPOINTS.VERIFY_TOKEN);
            return response.success === true;
        } catch (error) {
            return false;
        }
    },
    
    /**
     * Get file URL
     */
    getFileUrl(filePath) {
        if (!filePath) return null;
        // Remove 'uploads/' prefix if present since UPLOAD_URL already includes it
        let path = filePath.startsWith('uploads/') ? filePath.substring(8) : filePath;
        // Remove leading slash if present
        path = path.startsWith('/') ? path.substring(1) : path;
        return API_CONFIG.UPLOAD_URL + path;
    }
};

/**
 * Auth Guard - Protect pages that require authentication
 * Call this function at the start of protected pages
 */
function requireAuth() {
    if (!API.isAuthenticated()) {
        alert('Please login to access this page.');
        const loginPath = window.location.pathname.includes('/inside_ma/') 
            ? '../login.html' 
            : 'login.html';
        window.location.href = loginPath;
        return false;
    }
    return true;
}

/**
 * Get current user info
 */
function getCurrentUser() {
    return API.getUserData();
}

/**
 * Format date for display
 */
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Show notification message
 */
function showNotification(message, type = 'info') {
    // You can customize this to use a better notification system
    const styles = {
        success: 'background: #27ae60; color: white;',
        error: 'background: #e74c3c; color: white;',
        warning: 'background: #f39c12; color: white;',
        info: 'background: #3498db; color: white;'
    };
    
    console.log(`%c ${type.toUpperCase()}: ${message}`, styles[type] || styles.info);
    alert(message);
}
