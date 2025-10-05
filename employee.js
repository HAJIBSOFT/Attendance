// --- !!! IMPORTANT !!! ---
// PASTE THE WEB APP URL YOU COPIED FROM GOOGLE APPS SCRIPT HERE
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwFnSQlu-EidGDlw4FigykUckxZOsPQstYLndf3MuDc1fD79WGat0VRiyIR-bj8-P6OLw/exec';

// Check for user data on page load
document.addEventListener('DOMContentLoaded', function() {
    const user = JSON.parse(sessionStorage.getItem('user'));

    // If no user data found, redirect to login page
    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    // Populate user info
    document.getElementById('userName').textContent = `مرحباً، ${user.fullName}`;

    // Generate QR Code
    new QRCode(document.getElementById("qrcode"), {
        text: user.userID.toString(),
        width: 200,
        height: 200,
    });

    // Fetch and display attendance data
    getAttendanceData(user.userID);
});

// Logout functionality
document.getElementById('logoutButton').addEventListener('click', () => {
    sessionStorage.removeItem('user'); // Clear user data
    window.location.href = 'index.html'; // Redirect to login
});


function getAttendanceData(userID) {
    const requestBody = {
        action: 'getEmployeeData',
        payload: {
            userID: userID
        }
    };

    fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify(requestBody),
        headers: {
            'Content-Type': 'text/plain;charset=utf-8',
        },
    })
    .then(response => response.json())
    .then(result => {
        if (result.status === 'success') {
            const tableBody = document.getElementById('attendance-table-body');
            const noRecords = document.getElementById('no-records');
            
            if (result.data.length === 0) {
                noRecords.style.display = 'block';
            } else {
                result.data.forEach(record => {
                    const row = tableBody.insertRow();
                    const cellDate = row.insertCell(0);
                    const cellTime = row.insertCell(1);
                    
                    cellDate.textContent = record.date;
                    cellTime.textContent = record.checkInTime;
                });
            }
        } else {
            alert('Error fetching data: ' + result.message);
        }
    })
    .catch(error => {
        console.error('Fetch Error:', error);
        alert('فشل الاتصال بالخادم.');
    });
}