
// ========================================
// 音源路徑
// ========================================

const audioPaths = {
    bgm: 'assets/audio/bgm.mp3',
    se: 'assets/audio/click.mp3'
};

// ========================================
// 音量設定與記憶
// ========================================

let audioSettings = {
    bgm: 35,
    se: 60,
    mute: false
};

try {
    const saved = JSON.parse(localStorage.getItem('xiaoyuAudio'));

    if (saved) {
        audioSettings = { ...audioSettings, ...saved };
    }
} catch (error) {
    console.warn('無法讀取音量設定', error);
}

// ========================================
// Web Audio API
// ========================================

const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

let audioContext = null;
let bgmGain = null;
let seGain = null;
let masterGain = null;

let bgmBuffer = null;
let seBuffer = null;
let bgmSource = null;

let loadingPromise = null;
let bgmRequested = false;

// ========================================
// 初始化音訊系統
// ========================================

function initAudio() {
    if (!audioContext) {
        audioContext = new AudioContextClass();

        bgmGain = audioContext.createGain();
        seGain = audioContext.createGain();
        masterGain = audioContext.createGain();

        bgmGain.connect(masterGain);
        seGain.connect(masterGain);
        masterGain.connect(audioContext.destination);

        applyAudioSettings();
    }

    // 必須由玩家的操作觸發
    if (audioContext.state !== 'running') {
        audioContext.resume().catch(console.warn);
    }

    if (!loadingPromise) {
        loadingPromise = Promise.all([
            loadAudio(audioPaths.bgm).then(buffer => {
                bgmBuffer = buffer;

                if (bgmRequested) {
                    playBGM();
                }
            }),

            loadAudio(audioPaths.se).then(buffer => {
                seBuffer = buffer;
            })
        ]).catch(error => {
            console.error('音源載入失敗：', error);
            loadingPromise = null;
        });
    }
}

async function loadAudio(path) {
    const response = await fetch(path);

    if (!response.ok) {
        throw new Error(path + '：' + response.status);
    }

    const data = await response.arrayBuffer();

    return await audioContext.decodeAudioData(data);
}

// ========================================
// 背景音樂
// ========================================

function playBGM() {
    bgmRequested = true;

    if (!bgmBuffer || bgmSource) return;

    bgmSource = audioContext.createBufferSource();
    bgmSource.buffer = bgmBuffer;
    bgmSource.loop = true;

    bgmSource.connect(bgmGain);
    bgmSource.start(0);
}

// ========================================
// 操作音效
// ========================================

function playClickSE() {
    if (!audioContext || !seBuffer) return;
    if (audioSettings.mute || audioSettings.se === 0) return;

    const source = audioContext.createBufferSource();

    source.buffer = seBuffer;
    source.connect(seGain);
    source.start(0);

    source.onended = () => {
        source.disconnect();
    };
}

// ========================================
// 套用音量設定
// ========================================

function applyAudioSettings() {
    if (audioContext) {
        bgmGain.gain.value = audioSettings.bgm / 100;
        seGain.gain.value = audioSettings.se / 100;
        masterGain.gain.value = audioSettings.mute ? 0 : 1;
    }

    document.getElementById('bgm-volume').value =
        audioSettings.bgm;

    document.getElementById('se-volume').value =
        audioSettings.se;

    document.getElementById('bgm-value').textContent =
        audioSettings.bgm + '%';

    document.getElementById('se-value').textContent =
        audioSettings.se + '%';

    document.getElementById('audio-mute').checked =
        audioSettings.mute;

    try {
        localStorage.setItem(
            'xiaoyuAudio',
            JSON.stringify(audioSettings)
        );
    } catch (error) {
        console.warn('無法儲存音量設定', error);
    }
}

// ========================================
// 聲音設定視窗
// ========================================

const audioModal = document.getElementById('audio-modal');

document.getElementById('audio-button').onclick = () => {
    audioModal.showModal();
};

document.getElementById('audio-close').onclick = () => {
    audioModal.close();
};

document.getElementById('bgm-volume').oninput = event => {
    audioSettings.bgm = Number(event.target.value);
    applyAudioSettings();
};

document.getElementById('se-volume').oninput = event => {
    audioSettings.se = Number(event.target.value);
    applyAudioSettings();
};

document.getElementById('se-volume').onchange = () => {
    initAudio();
    playClickSE();
};

document.getElementById('audio-mute').onchange = event => {
    audioSettings.mute = event.target.checked;
    applyAudioSettings();
};

// ========================================
// 玩家操作與聲音連動
// ========================================

document.addEventListener('click', function (event) {
    const target = event.target;

    initAudio();

    if (target.closest('#start-button')) {
        playBGM();
    }

    if (target.closest('button, #dialogue-box')) {
        playClickSE();
    }
}, true);

applyAudioSettings();

console.log('Web Audio System V2.3 Loaded');
