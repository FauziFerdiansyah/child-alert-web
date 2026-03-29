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

const activeSwitch = document.getElementById('activeSwitch');
const timerValue = document.getElementById('timerValue');
const timerType = document.getElementById('timerType');
const typeImage = document.getElementById('typeImage');
const typeVideo = document.getElementById('typeVideo');
const feedbackMessage = document.getElementById('feedbackMessage');
const connectionStatus = document.getElementById('connectionStatus');

// New elements for KDM Call
const callKDMButton = document.getElementById('callKDMButton');
const callFeedback = document.getElementById('callFeedback');

const configRef = ref(db, '/');

onValue(configRef, (snapshot) => {
    const data = snapshot.val();
    console.log("🔥 Data Root Firebase:", data);

    if (data) {
        connectionStatus.classList.add('online');
        connectionStatus.querySelector('.text').textContent = 'Connected';

        if (data.switch) {
            activeSwitch.checked = data.switch.active === true;
        }
        if (data.media) {
            if (data.media.type === 'video') {
                typeVideo.checked = true;
            } else {
                typeImage.checked = true;
            }
        }
        if (data.timer) {
            timerValue.value = data.timer.value || 1;
            timerType.value = data.timer.type || 'minutes';
        }
    }
});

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
        }
    };

    try {
        await update(configRef, updates);
        feedbackMessage.textContent = 'Tersimpan ke Root!';
        feedbackMessage.className = 'feedback success';
        setTimeout(() => feedbackMessage.textContent = '', 2000);
    } catch (error) {
        console.error("Gagal update:", error);
        feedbackMessage.textContent = 'Gagal menyimpan!';
        feedbackMessage.className = 'feedback error';
    }
};

// Function to send KDM Call (Signal to Android)
const sendKDMCall = async () => {
    callKDMButton.disabled = true;
    callFeedback.textContent = 'Mengirim panggilan...';
    callFeedback.className = 'feedback';

    const callData = {
        "call": {
            "type": "KDM",
            "timestamp": serverTimestamp(),
            "status": "pending"
        }
    };

    try {
        // We update the root with a new 'call' object
        // The Android app should listen to the '/call' node
        await update(configRef, callData);
        
        callFeedback.textContent = 'Panggilan KDM terkirim!';
        callFeedback.className = 'feedback success';
        
        // Haptic feedback if available
        if (navigator.vibrate) navigator.vibrate(100);

        setTimeout(() => {
            callFeedback.textContent = '';
            callKDMButton.disabled = false;
        }, 3000);
    } catch (error) {
        console.error("Gagal mengirim panggilan:", error);
        callFeedback.textContent = 'Gagal mengirim panggilan!';
        callFeedback.className = 'feedback error';
        callKDMButton.disabled = false;
    }
};

activeSwitch.addEventListener('change', saveData);
timerValue.addEventListener('change', saveData);
timerType.addEventListener('change', saveData);
typeImage.addEventListener('change', saveData);
typeVideo.addEventListener('change', saveData);
document.getElementById('updateButton').addEventListener('click', saveData);

// KDM Call Listener
callKDMButton.addEventListener('click', sendKDMCall);
