const openLetter = document.getElementById("openLetter");
const letterContent = document.getElementById("letterContent");
const surpriseButton = document.getElementById("surpriseButton");
const surpriseMessage = document.getElementById("surpriseMessage");
const heartsLayer = document.getElementById("heartsLayer");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const musicStatus = document.getElementById("musicStatus");
const chords = [
  [48, 55, 60, 64, 67, 71],
  [45, 52, 57, 60, 64, 67],
  [41, 48, 53, 57, 60, 64],
  [43, 50, 55, 59, 62, 65]
];
const melodies = [
  [72, 76, 79, 76],
  [71, 72, 76, 79],
  [69, 72, 76, 72],
  [74, 71, 69, 67]
];
const melodyTimings = [0.65, 2.2, 3.8, 5.15];
let musicContext;
let musicGain;
let musicTimer;
let suspendTimer;
let chordIndex = 0;
let musicPlaying = false;

openLetter.addEventListener("click", () => {
  const isHidden = letterContent.hidden;
  letterContent.hidden = !isHidden;
  openLetter.innerHTML = isHidden ? 'Close my letter <span>♡</span>' : 'Open my letter <span>♡</span>';
  if (isHidden) sendHearts(12);
});

surpriseButton.addEventListener("click", () => {
  surpriseMessage.textContent = "If I had to choose again, in every lifetime, I’d still choose you. ♡";
  sendHearts(24);
  surpriseButton.textContent = "One more hug, please? ♡";
});

function sendHearts(amount) {
  for (let i = 0; i < amount; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = Math.random() > 0.5 ? "♥" : "♡";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${12 + Math.random() * 20}px`;
    heart.style.animationDuration = `${2.8 + Math.random() * 2.2}s`;
    heart.style.animationDelay = `${Math.random() * 0.8}s`;
    heartsLayer.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
  }
}

// A few soft hearts appear when the page first opens.
window.addEventListener("load", () => {
  setTimeout(() => sendHearts(8), 500);
});

function createMusicContext() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    musicStatus.textContent = "Background sound is not supported in this browser.";
    musicToggle.disabled = true;
    return false;
  }

  musicContext = new AudioContextConstructor();
  musicGain = musicContext.createGain();
  musicGain.gain.value = 0.0001;
  musicGain.connect(musicContext.destination);
  return true;
}

function playPadTone(frequency, startTime, duration) {
  const oscillator = musicContext.createOscillator();
  const envelope = musicContext.createGain();
  const endTime = startTime + duration;

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.linearRampToValueAtTime(0.1, startTime + 0.8);
  envelope.gain.setValueAtTime(0.1, endTime - 0.9);
  envelope.gain.linearRampToValueAtTime(0.0001, endTime);
  oscillator.connect(envelope);
  envelope.connect(musicGain);
  oscillator.addEventListener("ended", () => {
    oscillator.disconnect();
    envelope.disconnect();
  }, { once: true });
  oscillator.start(startTime);
  oscillator.stop(endTime + 0.02);
}

function playMelodyTone(frequency, startTime) {
  [1, 2].forEach((partial, index) => {
    const oscillator = musicContext.createOscillator();
    const envelope = musicContext.createGain();
    const peak = index === 0 ? 0.12 : 0.025;
    const endTime = startTime + 2.1;

    oscillator.type = "sine";
    oscillator.frequency.value = frequency * partial;
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(peak, startTime + 0.035);
    envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);
    oscillator.connect(envelope);
    envelope.connect(musicGain);
    oscillator.addEventListener("ended", () => {
      oscillator.disconnect();
      envelope.disconnect();
    }, { once: true });
    oscillator.start(startTime);
    oscillator.stop(endTime + 0.02);
  });
}

function midiToFrequency(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}

function scheduleMusicPhrase() {
  const startTime = musicContext.currentTime + 0.08;
  const chord = chords[chordIndex];

  chord.forEach((note) => playPadTone(midiToFrequency(note), startTime, 6.3));
  melodies[chordIndex].forEach((note, index) => {
    playMelodyTone(midiToFrequency(note), startTime + melodyTimings[index]);
  });
  chordIndex = (chordIndex + 1) % chords.length;
}

function updateMusicButton(isPlaying) {
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
  musicLabel.textContent = isPlaying ? "Pause our melody" : "Play a little melody";
  musicStatus.textContent = isPlaying ? "Soft background music is playing." : "Background music paused.";
}

musicToggle.addEventListener("click", async () => {
  if (musicPlaying) {
    musicPlaying = false;
    clearInterval(musicTimer);
    updateMusicButton(false);

    const now = musicContext.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(musicGain.gain.value, now);
    musicGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    suspendTimer = setTimeout(() => musicContext.suspend(), 450);
    return;
  }

  if (!musicContext && !createMusicContext()) return;
  clearTimeout(suspendTimer);

  try {
    await musicContext.resume();
  } catch (error) {
    console.error("Unable to start background music.", error);
    musicStatus.textContent = "Couldn't start the music. Please try again.";
    return;
  }

  musicPlaying = true;
  updateMusicButton(true);
  const now = musicContext.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setValueAtTime(musicGain.gain.value, now);
  musicGain.gain.linearRampToValueAtTime(0.28, now + 1);
  scheduleMusicPhrase();
  musicTimer = setInterval(scheduleMusicPhrase, 6400);
});
