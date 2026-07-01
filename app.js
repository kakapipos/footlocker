// Register Service Worker for offline persistent lock
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/footlocker/sw.js', { scope: '/footlocker/' })
      .then(() => console.log('Terminal offline sync active.'))
      .catch(err => console.error('Sync registration failed:', err));
  });
}

const initBtn = document.getElementById('initBtn');
const setupScreen = document.getElementById('setupScreen');
const kioskContainer = document.getElementById('kioskContainer');
const punishOverlay = document.getElementById('punishOverlay');
const logBox = document.getElementById('logBox');

let audioCtx = null;
let alarmOsc = null;

// Native close/refresh prevention hook
window.onbeforeunload = function(e) {
  e.preventDefault();
  // Standard modern browsers require returning a generic string to prompt the security dialog
  return "MISTRESS'S TERMINAL IS ACTIVE. UNINSTALLATION DETECTED. DO NOT ATTEMPT TO EXIT.";
};

// Log simulator to make the screen feel alive and warning-heavy
function addLog(text) {
  const line = document.createElement('div');
  line.className = 'terminal-line';
  line.innerText = `> ${text}`;
  logBox.appendChild(line);
  if (logBox.childNodes.length > 8) {
    logBox.removeChild(logBox.firstChild);
  }
}

// Start the synthetic audio warning loop
function startAudioWarning() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  
  // Ominous low-frequency synthesizer
  const lowDrone = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  lowDrone.type = 'sawtooth';
  lowDrone.frequency.setValueAtTime(55, audioCtx.currentTime); // Low A note
  gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
  
  lowDrone.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  lowDrone.start();
}

// Trigger aggressive punishment mode
function triggerPunishment() {
  punishOverlay.style.display = 'block';
  addLog("WARNING: UNINSTALLATION OR BREACH DETECTED");
  addLog("INITIATING COUNTERMEASURES...");
  
  // High pitched warning tone added to the drone
  if (audioCtx) {
    alarmOsc = audioCtx.createOscillator();
    const alarmGain = audioCtx.createGain();
    
    alarmOsc.type = 'sine';
    alarmOsc.frequency.setValueAtTime(880, audioCtx.currentTime); // High alarm frequency
    alarmGain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    
    // Pulse frequency up and down
    setInterval(() => {
      if (alarmOsc) {
        alarmOsc.frequency.setValueAtTime(
          alarmOsc.frequency.value === 880 ? 980 : 880, 
          audioCtx.currentTime
        );
      }
    }, 150);
    
    alarmOsc.connect(alarmGain);
    alarmGain.connect(audioCtx.destination);
    alarmOsc.start();
  }
}

// Fullscreen enforcer
async function enforceFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    }
  } catch (err) {
    console.log("Waiting for user interaction to lock fullscreen.");
  }
}

// Interactive lock loop
initBtn.addEventListener('click', async () => {
  setupScreen.style.opacity = '0';
  setTimeout(() => setupScreen.style.display = 'none', 500);
  kioskContainer.style.display = 'block';

  // Request multiple screens if available, launching windows across all space
  if ('getScreenDetails' in window) {
    try {
      const details = await window.getScreenDetails();
      details.screens.forEach((screen) => {
        if (screen !== details.currentScreen) {
          const features = `left=${screen.left},top=${screen.top},width=${screen.width},height=${screen.height},menubar=no,status=no`;
          window.open('/footlocker/index.html', `display_${screen.label}`, features);
        }
      });
    } catch (e) {
      console.log("Multi-monitor permission bypassed. Locking local display.");
    }
  }

  // Engage local environment
  await enforceFullscreen();
  startAudioWarning();
  
  addLog("ESTABLISHED HANDSHAKE WITH HOST...");
  addLog("LOCK SYSTEM INITIALIZED.");

  // If you try to exit fullscreen, moving your cursor or clicking immediately snaps it back.
  document.addEventListener('pointermove', enforceFullscreen);
  document.addEventListener('click', enforceFullscreen);

  // Trigger a dummy punishment event if you press a keys sequence, simulating anti-deletion logic
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'F11') {
      triggerPunishment();
    }
  });
});