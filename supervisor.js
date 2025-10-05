const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycby3EZXlobQ2jvk9z4zqdChV-af68_5xEO_lxMBR8ftlOoXwl0Wq6I0jRleKCeCu49gJTQ/exec';
let scannedEmployeeID = null;

document.addEventListener('DOMContentLoaded', function() {
    const user = JSON.parse(sessionStorage.getItem('user'));
    if (!user || user.role !== 'مشرف') {
        window.location.href = 'index.html';
        return;
    }
    document.getElementById('userName').textContent = `مرحباً، ${user.fullName}`;
    startScanner();
});

// Logout
document.getElementById('logoutButton').addEventListener('click', () => {
    sessionStorage.removeItem('user');
    window.location.href = 'index.html';
});

// Scanner initialization
function startScanner() {
    const html5QrCode = new Html5Qrcode("reader");
    const qrCodeSuccessCallback = (decodedText, decodedResult) => {
        html5QrCode.stop().then(() => {
            document.getElementById('scan-status').textContent = 'جاري التحقق من الموظف...';
            getUserInfo(decodedText);
        }).catch(err => console.error("Failed to stop scanner", err));
    };
    const config = { fps: 10, qrbox: { width: 250, height: 250 } };
    html5QrCode.start({ facingMode: "environment" }, config, qrCodeSuccessCallback);
}

// Fetch employee info after scan
function getUserInfo(userID) {
    scannedEmployeeID = userID; // Store the scanned ID
    fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'getUserInfo', payload: { userID } }),
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    })
    .then(response => response.json())
    .then(result => {
        if (result.status === 'success') {
            document.getElementById('employee-name').textContent = result.userData.fullName;
            document.getElementById('employee-photo').src = result.userData.photoURL || 'default-avatar.png'; // Use a default image if none
            document.getElementById('confirmation-modal').style.display = 'flex';
        } else {
            alert(result.message);
            restartScanner();
        }
    })
    .catch(error => {
        alert('فشل الاتصال بالخادم.');
        restartScanner();
    });
}

// Record attendance on confirm
document.getElementById('confirm-button').addEventListener('click', () => {
    const supervisor = JSON.parse(sessionStorage.getItem('user'));
    if (!scannedEmployeeID || !supervisor) return;
    
    document.getElementById('confirm-button').disabled = true;
    document.getElementById('confirm-button').textContent = 'جاري التسجيل...';

    const payload = { employeeID: scannedEmployeeID, supervisorID: supervisor.userID };
    
    fetch(WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'recordAttendance', payload }),
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    })
    .then(response => response.json())
    .then(result => {
        if (result.status === 'success') {
            alert(result.message);
            closeModalAndRestart();
        } else {
            alert('خطأ: ' + result.message);
        }
    })
    .catch(error => alert('فشل الاتصال بالخادم.'))
    .finally(() => {
        document.getElementById('confirm-button').disabled = false;
        document.getElementById('confirm-button').textContent = 'تأكيد التحضير';
    });
});

// Cancel action
document.getElementById('cancel-button').addEventListener('click', closeModalAndRestart);

function closeModalAndRestart() {
    document.getElementById('confirmation-modal').style.display = 'none';
    restartScanner();
}

function restartScanner() {
    document.getElementById('scan-status').textContent = 'قم بتوجيه الكاميرا نحو الرمز...';
    startScanner();
}
