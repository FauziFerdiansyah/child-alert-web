import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue, update, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyDfjnGi8Lo1z-aplW6zQUZiKAkk4sg1An0",
    authDomain: "childalert-d49c3.firebaseapp.com",
    databaseURL: "https://childalert-d49c3-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "childalert-d49c3",
    storageBucket: "childalert-d49c3.firebasestorage.app",
    messagingSenderId: "1031776985199"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// DOM Elements
const activeSwitch = document.getElementById('activeSwitch');
const faceSafetySwitch = document.getElementById('faceSafetySwitch');
const lowBatterySwitch = document.getElementById('lowBatterySwitch');
const timerValue = document.getElementById('timerValue');
const timerType = document.getElementById('timerType');
const typeImage = document.getElementById('typeImage');
const typeVideo = document.getElementById('typeVideo');
const faceGhost = document.getElementById('faceGhost');
const faceMonkey = document.getElementById('faceMonkey');
const faceBlank = document.getElementById('faceBlank');
const feedbackMessage = document.getElementById('feedbackMessage');
const connectionStatus = document.getElementById('connectionStatus');

// Quick Actions Buttons
const callKDMButton = document.getElementById('callKDMButton');
const callFeedback = document.getElementById('callFeedback');

const configRef = ref(db, '/');

// 1. Sync FROM Firebase
onValue(configRef, (snapshot) => {
    const data = snapshot.val();
    console.log("🔥 Data Update:", data);

    if (data) {
        connectionStatus.classList.add('online');
        connectionStatus.querySelector('.text').textContent = 'Connected';

        if (data.switch) {
            activeSwitch.checked = data.switch.active === true;
        }

        if (data.settings) {
            if (data.settings.faceSafety) {
                faceSafetySwitch.checked = data.settings.faceSafety.enabled === true;
            }
            if (data.settings.lowBattery) {
                lowBatterySwitch.checked = data.settings.lowBattery.enabled === true;
            }
        }

        if (data.media) {
            if (data.media.type === 'video') {
                typeVideo.checked = true;
            } else {
                typeImage.checked = true;
            }
        }

        if (data.type_face) {
            if (data.type_face === 'ghost') {
                faceGhost.checked = true;
            } else if (data.type_face === 'monkey') {
                faceMonkey.checked = true;
            } else {
                faceBlank.checked = true;
            }
        }

        if (data.timer) {
            timerValue.value = data.timer.value || 1;
            timerType.value = data.timer.type || 'minutes';
        }
    }
});

// 2. Save TO Firebase
const saveData = async () => {
    feedbackMessage.textContent = 'Menyimpan...';
    
    const updates = {
        "switch": {
            "active": activeSwitch.checked
        },
        "media": {
            "type": typeVideo.checked ? 'video' : 'image'
        },
        "timer": {
            "type": timerType.value,
            "value": parseInt(timerValue.value, 10) || 1
        },
        "settings": {
            "faceSafety": {
                "enabled": faceSafetySwitch.checked
            },
            "lowBattery": {
                "enabled": lowBatterySwitch.checked
            }
        },
        "type_face": faceGhost.checked ? 'ghost' : (faceMonkey.checked ? 'monkey' : 'blank')
    };

    try {
        await update(configRef, updates);
        feedbackMessage.textContent = 'Semua perubahan disimpan';
        feedbackMessage.className = 'feedback success';
        setTimeout(() => feedbackMessage.textContent = '', 2000);
    } catch (error) {
        console.error("Gagal update:", error);
        feedbackMessage.textContent = 'Gagal menyimpan!';
        feedbackMessage.className = 'feedback error';
    }
};

// 3. Send Signal (KDM Call / Action)
const sendKDMCall = async () => {
    callKDMButton.disabled = true;
    callFeedback.textContent = 'Mengirim panggilan KDM...';

    const callData = {
        "call": {
            "type": "KDM",
            "timestamp": serverTimestamp(),
            "status": "pending"
        }
    };

    try {
        await update(configRef, callData);
        callFeedback.textContent = 'Panggilan KDM terkirim!';
        callFeedback.className = 'feedback success';
        if (navigator.vibrate) navigator.vibrate(100);
        setTimeout(() => {
            callFeedback.textContent = '';
            callKDMButton.disabled = false;
        }, 3000);
    } catch (error) {
        console.error("Gagal kirim panggilan:", error);
        callFeedback.textContent = 'Gagal mengirim!';
        callFeedback.className = 'feedback error';
        callKDMButton.disabled = false;
    }
};

// Event Listeners
activeSwitch.addEventListener('change', saveData);
faceSafetySwitch.addEventListener('change', saveData);
lowBatterySwitch.addEventListener('change', saveData);
timerValue.addEventListener('change', saveData);
timerType.addEventListener('change', saveData);
typeImage.addEventListener('change', saveData);
typeVideo.addEventListener('change', saveData);
faceGhost.addEventListener('change', saveData);
faceMonkey.addEventListener('change', saveData);
faceBlank.addEventListener('change', saveData);
document.getElementById('updateButton').addEventListener('click', saveData);
callKDMButton.addEventListener('click', sendKDMCall);
