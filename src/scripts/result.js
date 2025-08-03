// ==== Get URL Parameters ====
const params = new URLSearchParams(window.location.search);
const option = params.get("opt");
const color = params.get("color");

// ==== DOM Elements ====
const restartButton = document.querySelector(".app__result-button");
const resultTitle = document.querySelector(".app__result-title");
const resultContainer = document.querySelector(".app__result");
const canvas = document.querySelector(".app__result-canvas");
const ctx = canvas.getContext("2d");

// ==== Apply Result Content ====
resultTitle.textContent = `${option}`;
resultContainer.style.backgroundColor = color;
restartButton.style.color = color;

// ==== Canvas Resize Handling ====
let W, H;
function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W;
  canvas.height = H;
}
window.addEventListener("resize", resize);
resize();

// ==== Confetti Setup ====
const confettiCount = 150;
const colors = [
  "#f94144",
  "#f3722c",
  "#f9844a",
  "#f9c74f",
  "#90be6d",
  "#43aa8b",
  "#577590",
];

// ==== Utils ====
const randomRange = (min, max) => {
  return Math.random() * (max - min) + min;
};

// ==== Confetti ====
function Confetto() {
  this.x = randomRange(0, W);
  this.y = randomRange(-H, 0);
  this.width = randomRange(6, 12);
  this.height = randomRange(12, 20);
  this.color = colors[Math.floor(Math.random() * colors.length)];
  this.speedY = randomRange(2, 5);
  this.speedX = randomRange(-1, 1);
  this.rotation = randomRange(0, 2 * Math.PI);
  this.rotationSpeed = randomRange(-0.05, 0.05);
}

Confetto.prototype.update = function () {
  this.y += this.speedY;
  this.x += this.speedX;
  this.rotation += this.rotationSpeed;

  if (this.y > H) {
    this.y = randomRange(-20, 0);
    this.x = randomRange(0, W);
    this.speedY = randomRange(2, 5);
    this.speedX = randomRange(-1, 1);
    this.rotationSpeed = randomRange(-0.05, 0.05);
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.width = randomRange(6, 12);
    this.height = randomRange(12, 20);
    this.rotation = randomRange(0, 2 * Math.PI);
  }

  if (this.x > W) this.x = 0;
  else if (this.x < 0) this.x = W;
};

Confetto.prototype.draw = function () {
  ctx.save();
  ctx.translate(this.x, this.y);
  ctx.rotate(this.rotation);
  ctx.fillStyle = this.color;
  ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
  ctx.restore();
};

// ==== Confetti Setup and Animation ====
const confetti = [];

const initConfetti = () => {
  for (let i = 0; i < confettiCount; i++) {
    confetti.push(new Confetto());
  }
};

const animate = () => {
  ctx.clearRect(0, 0, W, H);
  confetti.forEach((c) => {
    c.update();
    c.draw();
  });
  requestAnimationFrame(animate);
};

initConfetti();
animate();

// ==== Restart Button Handler ====
const restart = () => {
  window.location.href = `index.html`;
};
