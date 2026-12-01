const openLetter = document.getElementById("openLetter");
const letterContent = document.getElementById("letterContent");
const surpriseButton = document.getElementById("surpriseButton");
const surpriseMessage = document.getElementById("surpriseMessage");
const heartsLayer = document.getElementById("heartsLayer");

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
