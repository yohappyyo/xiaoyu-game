
// ========================================
// 音源設定
// ========================================

const bgmAudio = new Audio('assets/audio/bgm.mp3');
const clickAudio = new Audio('assets/audio/click.mp3');

bgmAudio.loop = true;
bgmAudio.preload = 'auto';
clickAudio.preload = 'auto';

// ========================================
// 讀取玩家的音量設定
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
    console.warn('無法讀取音量設定');
}

function applyAudioSettings() {
    bgmAudio.volume = audioSettings.bgm / 100;
    clickAudio.volume = audioSettings.se / 100;

    bgmAudio.muted = audioSettings.mute;
    clickAudio.muted = audioSettings.mute;

    document.getElementById('bgm-volume').value = audioSettings.bgm;
    document.getElementById('se-volume').value = audioSettings.se;

    document.getElementById('bgm-value').textContent = audioSettings.bgm + '%';
    document.getElementById('se-value').textContent = audioSettings.se + '%';

    document.getElementById('audio-mute').checked = audioSettings.mute;

    try {
        localStorage.setItem('xiaoyuAudio', JSON.stringify(audioSettings));
    } catch (error) {
        console.warn('無法儲存音量設定');
    }
}

// ========================================
// 播放音樂與音效
// ========================================

function playBGM() {
    if (bgmAudio.paused) {
        bgmAudio.play().catch(error => {
            console.warn('BGM 播放失敗：', error);
        });
    }
}

function playClickSE() {
    clickAudio.currentTime = 0;
    clickAudio.play().catch(error => {
        console.warn('SE 播放失敗：', error);
    });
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
    playClickSE();
};

document.getElementById('audio-mute').onchange = event => {
    audioSettings.mute = event.target.checked;
    applyAudioSettings();
};

// ========================================
// 遊戲操作與聲音連動
// ========================================

document.addEventListener('click', function (event) {
    const target = event.target;

    if (target.closest('#start-button')) {
        playBGM();
    }

    if (target.closest('button, #dialogue-box')) {
        playClickSE();
    }
}, true);

applyAudioSettings();
