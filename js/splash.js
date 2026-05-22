document.addEventListener('DOMContentLoaded', () => {
    
    // Set how long the splash screen should stay visible (in milliseconds)
    // 2500ms = 2.5 seconds
    const SPLASH_DURATION = 2500; 

    setTimeout(() => {
        
        // Check if the user is already logged in
        const token = localStorage.getItem('authToken');
        
        if (token) {
            // User is logged in, redirect to Home Dashboard
            window.location.href = 'home.html';
        } else {
            // User is NOT logged in, redirect to Login Page
            window.location.href = 'login.html';
        }
        
    }, SPLASH_DURATION);

});