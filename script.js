// Navigation
function navigateTo(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    if (page === 'main') {
        document.getElementById('mainPage').classList.add('active');
    } else if (page === 'stopwatch') {
        document.getElementById('stopwatchPage').classList.add('active');
    } else if (page === 'studyTimer') {
        document.getElementById('studyTimerPage').classList.add('active');
    }
}

// ==================== STOPWATCH ====================
let stopwatchInterval = null;
let stopwatchTime = 0;

const stopwatchDisplay = document.getElementById('stopwatchDisplay');
const stopwatchStart = document.getElementById('stopwatchStart');
const stopwatchPause = document.getElementById('stopwatchPause');
const stopwatchReset = document.getElementById('stopwatchReset');

function updateStopwatchDisplay() {
    const hours = Math.floor(stopwatchTime / 3600);
    const minutes = Math.floor((stopwatchTime % 3600) / 60);
    const seconds = stopwatchTime % 60;
    
    stopwatchDisplay.textContent = 
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

stopwatchStart.addEventListener('click', () => {
    if (!stopwatchInterval) {
        stopwatchInterval = setInterval(() => {
            stopwatchTime++;
            updateStopwatchDisplay();
        }, 1000);
        
        stopwatchStart.disabled = true;
        stopwatchPause.disabled = false;
    }
});

stopwatchPause.addEventListener('click', () => {
    if (stopwatchInterval) {
        clearInterval(stopwatchInterval);
        stopwatchInterval = null;
        stopwatchStart.disabled = false;
        stopwatchPause.disabled = true;
    }
});

stopwatchReset.addEventListener('click', () => {
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
    stopwatchTime = 0;
    updateStopwatchDisplay();
    stopwatchStart.disabled = false;
    stopwatchPause.disabled = true;
});

// ==================== STUDY TIMER ====================
let studyTimerInterval = null;
let totalStudyTime = 0;
let totalBreakTime = 0;
let currentTime = 0;
let isStudyPhase = true;
let studyCompleted = false;

const studyDurationSelect = document.getElementById('studyDuration');
const breakDurationSelect = document.getElementById('breakDuration');
const breakGroup = document.getElementById('breakGroup');
const startStudyBtn = document.getElementById('startStudy');
const resetStudyBtn = document.getElementById('resetStudy');
const setupPhase = document.getElementById('setupPhase');
const timerPhase = document.getElementById('timerPhase');
const timerDisplay = document.getElementById('timerDisplay');
const timerLabel = document.getElementById('timerLabel');
const progressFill = document.getElementById('progressFill');

// Update break options based on study duration
studyDurationSelect.addEventListener('change', () => {
    const studyMinutes = parseInt(studyDurationSelect.value);
    breakDurationSelect.innerHTML = '<option value="0">No break</option>';
    
    if (studyMinutes === 30) {
        breakDurationSelect.innerHTML += '<option value="5">5 minutes</option>';
        breakGroup.style.display = 'block';
    } else if (studyMinutes === 60) {
        breakDurationSelect.innerHTML += '<option value="5">5 minutes</option>';
        breakDurationSelect.innerHTML += '<option value="10">10 minutes</option>';
        breakGroup.style.display = 'block';
    } else {
        // 90 or 120 minutes - no break allowed
        breakGroup.style.display = 'none';
    }
});

// Initialize break options
studyDurationSelect.dispatchEvent(new Event('change'));

function updateTimerDisplay() {
    const minutes = Math.floor(currentTime / 60);
    const seconds = currentTime % 60;
    timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    // Update progress bar
    if (isStudyPhase) {
        const progress = ((totalStudyTime - currentTime) / totalStudyTime) * 100;
        progressFill.style.width = `${progress}%`;
    } else {
        const progress = ((totalBreakTime - currentTime) / totalBreakTime) * 100;
        progressFill.style.width = `${progress}%`;
    }
}

function showMeme(memeFile, duration = 5000) {
    return new Promise((resolve) => {
        const overlay = document.getElementById('memeOverlay');
        const memeImage = document.getElementById('memeImage');
        
        memeImage.src = memeFile;
        overlay.classList.add('active');
        
        setTimeout(() => {
            overlay.classList.remove('active');
            resolve();
        }, duration);
    });
}

async function handleEarlyReset() {
    const studyMinutes = totalStudyTime / 60;
    
    if (studyMinutes === 30 || studyMinutes === 60) {
        // Show meme11 for 5 seconds, then meme12 for 5 seconds
        await showMeme('meme11.png', 5000);
        await showMeme('meme12.png', 5000);
    } else if (studyMinutes === 90 || studyMinutes === 120) {
        // Show meme2 for 5 seconds
        await showMeme('meme2.png', 5000);
    }
}

function playSound(soundId, duration) {
    const sound = document.getElementById(soundId);
    sound.currentTime = 0;
    sound.play();
    
    setTimeout(() => {
        sound.pause();
        sound.currentTime = 0;
    }, duration);
}

startStudyBtn.addEventListener('click', () => {
    totalStudyTime = parseInt(studyDurationSelect.value) * 60;
    totalBreakTime = parseInt(breakDurationSelect.value) * 60;
    currentTime = totalStudyTime;
    isStudyPhase = true;
    studyCompleted = false;
    
    setupPhase.style.display = 'none';
    timerPhase.style.display = 'block';
    timerLabel.textContent = 'Study Time';
    updateTimerDisplay();
    
    studyTimerInterval = setInterval(() => {
        currentTime--;
        updateTimerDisplay();
        
        if (currentTime <= 0) {
            clearInterval(studyTimerInterval);
            
            if (isStudyPhase) {
                // Study phase completed
                studyCompleted = true;
                playSound('studyCompleteSound', 5000);
                showMeme('meme3.png', 5000);
                
                if (totalBreakTime > 0) {
                    // Start break
                    setTimeout(() => {
                        isStudyPhase = false;
                        currentTime = totalBreakTime;
                        timerLabel.textContent = 'Break Time';
                        updateTimerDisplay();
                        
                        studyTimerInterval = setInterval(() => {
                            currentTime--;
                            updateTimerDisplay();
                            
                            if (currentTime <= 0) {
                                clearInterval(studyTimerInterval);
                                playSound('breakCompleteSound', 10000);
                                
                                setTimeout(() => {
                                    resetTimer();
                                }, 10000);
                            }
                        }, 1000);
                    }, 5000);
                } else {
                    // No break, return to setup
                    setTimeout(() => {
                        resetTimer();
                    }, 5000);
                }
            } else {
                // Break phase completed
                playSound('breakCompleteSound', 10000);
                
                setTimeout(() => {
                    resetTimer();
                }, 10000);
            }
        }
    }, 1000);
});

resetStudyBtn.addEventListener('click', async () => {
    clearInterval(studyTimerInterval);
    
    // Only show meme if study was not completed
    if (isStudyPhase && !studyCompleted) {
        await handleEarlyReset();
    }
    
    resetTimer();
});

function resetTimer() {
    clearInterval(studyTimerInterval);
    studyTimerInterval = null;
    currentTime = 0;
    isStudyPhase = true;
    studyCompleted = false;
    
    setupPhase.style.display = 'block';
    timerPhase.style.display = 'none';
    progressFill.style.width = '0%';
}
