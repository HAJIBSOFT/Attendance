// --- !!! IMPORTANT !!! ---
// PASTE THE WEB APP URL YOU COPIED FROM GOOGLE APPS SCRIPT HERE
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycby5ClPHeVNzDTh0gtTMI-WNcOeadQ0i7gmtYLAvnGlzP3RpdJqq7ogmrmswXbFDop--rQ/exec';

const loginForm = document.getElementById('loginForm');
const messageDiv = document.getElementById('message');
const loginButton = document.getElementById('loginButton');

loginForm.addEventListener('submit', function(e) {
    e.preventDefault(); // Stop form from submitting the traditional way

    // Show loading state
    messageDiv.textContent = 'جاري التحقق...';
    messageDiv.className = 'message';
    loginButton.disabled = true;

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const requestBody = {
        action: 'login',
        payload: {
            username: username,
            password: password
        }
    };

    // Use fetch API to send data to our Google Apps Script
    fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify(requestBody),
        headers: {
            'Content-Type': 'text/plain;charset=utf-8', // Required for Apps Script
        },
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            messageDiv.textContent = 'تم تسجيل الدخول بنجاح! جاري توجيهك...';
            messageDiv.classList.add('success');
            
            // Store user data in sessionStorage to use it across pages
            sessionStorage.setItem('user', JSON.stringify(data.userData));

            // Redirect to the appropriate page based on role
            // We will create these pages in the next steps
            setTimeout(() => {
                const userRole = data.userData.role;
                if (userRole === 'مدير') {
                     window.location.href = 'manager.html';
                    //alert('Redirecting to Manager Page');
                } else if (userRole === 'مشرف') {
                     window.location.href = 'supervisor.html';
                   // alert('Redirecting to Supervisor Page');
                } else {
                    // window.location.href = 'employee.html';
                   window.location.href = 'employee.html';
                }
            }, 1000); // Wait 1 second before redirecting

        } else {
            // Show error message
            messageDiv.textContent = data.message;
            messageDiv.classList.add('error');
            loginButton.disabled = false;
        }
    })
    .catch(error => {
        // Handle network errors
        messageDiv.textContent = 'فشل الاتصال بالخادم. حاول مرة أخرى.';
        messageDiv.classList.add('error');
        loginButton.disabled = false;
        console.error('Error:', error);
    });
});