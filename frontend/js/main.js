document.addEventListener("DOMContentLoaded", () => {
    // Initialize AOS Animation On Scroll
    AOS.init({
        once: true,
        offset: 50,
        duration: 800
    });

    // Custom GSAP Animations
    // Animate the car image on load
    gsap.fromTo('.hero-car', 
        { x: -200, opacity: 0, rotation: -5 }, 
        { x: 0, opacity: 1, rotation: 0, duration: 1.5, ease: 'power3.out', delay: 0.2 }
    );

    // Staggered animation for form inputs
    const formGroups = document.querySelectorAll('.form-group');
    if (formGroups.length > 0) {
        gsap.fromTo('.form-group', 
            { y: 30, opacity: 0 }, 
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'back.out(1.5)', delay: 0.6 }
        );
    }

    // Fade in form card
    gsap.fromTo('.glass-card',
        { scale: 0.95, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: 'power2.out', delay: 0.4 }
    );

    // Page Transition Logic via Links
    const transitionLinks = document.querySelectorAll('.page-transition');
    transitionLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetUrl = link.getAttribute('href');

            // Slide out animation
            gsap.to('.auth-container', {
                x: (targetUrl === 'register.html') ? -100 : 100,
                opacity: 0,
                duration: 0.5,
                ease: 'power2.in',
                onComplete: () => {
                    window.location.href = targetUrl;
                }
            });
        });
    });

    // Ripple click effect for buttons
    const buttons = document.querySelectorAll('.btn-auth');
    buttons.forEach(button => {
        button.addEventListener('click', function (e) {
            let x = e.clientX - e.target.offsetLeft;
            let y = e.clientY - e.target.offsetTop;
            
            let ripple = document.createElement('span');
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.className = 'ripple-effect';
            
            this.appendChild(ripple);
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // Helper to show Bootstrap Toast
    function showToast(message, isSuccess = true) {
        const toastEl = document.getElementById('authToast');
        if (!toastEl) return;
        
        const toastMessage = document.getElementById('toastMessage');
        toastMessage.textContent = message;
        
        if (isSuccess) {
            toastEl.classList.remove('bg-danger');
            toastEl.classList.add('bg-success');
        } else {
            toastEl.classList.remove('bg-success');
            toastEl.classList.add('bg-danger');
        }

        const toast = new bootstrap.Toast(toastEl);
        toast.show();
    }

    // Password confirmation match logic on Register Form
    const registerForm = document.getElementById('registerForm');
    if(registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent default form submission
            
            const password = document.querySelector('input[name="password"]').value;
            const confirmPassword = document.querySelector('input[name="confirm_password"]').value;
            
            if (password && confirmPassword && (password !== confirmPassword)) {
                showToast("Passwords do not match!", false);
                return;
            }

            const formData = new FormData(registerForm);
            fetch('../backend/auth/register.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.status === 'success') {
                    showToast(data.message, true);
                    // Redirect after a short delay so the toast is visible
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                } else {
                    showToast(data.message || 'Registration failed.', false);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showToast('An error occurred during registration.', false);
            });
        });
    }

    // Login Form Submission Logic
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const formData = new FormData(loginForm);
            fetch('../backend/auth/login.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.status === 'success') {
                    showToast(data.message, true);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1000);
                } else {
                    showToast(data.message || 'Login failed.', false);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showToast('An error occurred during login.', false);
            });
        });
    }
});
