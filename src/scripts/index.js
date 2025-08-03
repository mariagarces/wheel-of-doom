// ==== DOM Elements ====
const canvas = document.querySelector(".app__wheel-canvas");
const input = document.querySelector(".app__main-option-input");
const ctx = canvas.getContext("2d");

// ==== Global Variables ====
let countOptions = 0;
var colorOption;
var newUrl = "";
let options = [];
let angle = 0;
let spinning = false;

// ==== Canvas Setup ====
const dpr = window.devicePixelRatio || 1;
const size = 500;
canvas.width = size * dpr;
canvas.height = size * dpr;
canvas.style.width = size + "px";
canvas.style.height = size + "px";
ctx.scale(dpr, dpr);

// ==== Event Listeners ====
input.addEventListener("input", () => {
  addOption();
  disableButton();
  updateURLFromOptions();
});

// ==== Utils ====
const getRandomColor = () => {
  const hue = Math.floor(Math.random() * 360); // 0 - 359
  const saturation = Math.floor(Math.random() * 40) + 60; // 60% - 100%
  const lightness = Math.floor(Math.random() * 30) + 40; // 40% - 70%
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

const updateURLFromOptions = () => {
  const texts = options.map((seg) => seg.text || seg);
  const encoded = texts.map((t) => encodeURIComponent(t)).join(",");
  newUrl = `${window.location.origin}${window.location.pathname}?options=${encoded}`;
  history.replaceState(null, "", newUrl);
};

const disableButton = () => {
  const button = document.querySelector(".app__spin-button");
  if (options.length == 0) button.disabled = true;
  else button.disabled = false;
};

const shareData = () => {
  updateURLFromOptions();
  console.log(newUrl);
  navigator.clipboard.writeText(newUrl);
};

// ==== Options Management ====
const addOption = () => {
  const input = document.querySelector(".app__main-option-input");
  const value = input.value.trim();
  if (value) {
    colorOption = getRandomColor();
    options.push({ text: value, color: colorOption });
    input.value = "";
    updateOptionList();
    drawWheel();
    countOptions = countOptions + 1;
  }
};

const removeOption = (index) => {
  options.splice(index, 1);
  updateOptionList();
  drawWheel();
};

const updateOptionList = () => {
  const list = document.querySelector(".app__option-list");
  list.innerHTML = "";

  options.forEach((seg, i) => {
    const container = document.createElement("div");
    container.classList.add("app__option");

    const newInput = document.createElement("input");
    newInput.type = "text";
    newInput.value = seg.text;
    newInput.style.backgroundColor = seg.color;
    newInput.classList.add("app__option-input");

    const btn = document.createElement("button");
    btn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
        <line x1="4" y1="4" x2="12" y2="12" stroke="black" stroke-width="2" stroke-linecap="round" />
        <line x1="12" y1="4" x2="4" y2="12" stroke="black" stroke-width="2" stroke-linecap="round" />
    </svg>
    `;
    btn.style.backgroundColor = seg.color;
    btn.onclick = () => removeOption(i);

    container.appendChild(newInput);
    container.appendChild(btn);
    list.appendChild(container);

    newInput.addEventListener("input", (e) => {
      options[i].text = e.target.value;
      drawWheel();
      updateURLFromOptions();
    });

    newInput.focus();
  });
};

const loadOptionsFromURL = () => {
  const params = new URLSearchParams(window.location.search);
  const data = params.get("options");

  if (data) {
    const texts = data.split(",").map(decodeURIComponent);
    options = texts.map((text) => ({
      text,
      color: getRandomColor(),
    }));
    updateOptionList();
    drawWheel();
  }
};

// ==== Wheel Logic ====
const drawWheel = () => {
  const total = options.length;
  const arc = (2 * Math.PI) / total;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  options.forEach((option, i) => {
    const startAngle = angle + i * arc;
    const endAngle = startAngle + arc;

    ctx.beginPath();
    ctx.moveTo(250, 250);
    ctx.arc(250, 250, 250, startAngle, endAngle);
    ctx.fillStyle = option.color;
    ctx.fill();

    ctx.save();
    ctx.translate(250, 250);
    ctx.rotate(startAngle + arc / 2);
    ctx.fillStyle = "#000";
    ctx.font = "16px sans-serif";
    ctx.restore();
  });

  // Draw arrow
  ctx.save();
  ctx.translate(250, 250);
  ctx.beginPath();
  ctx.moveTo(0, -210);
  ctx.lineTo(-35, -270);
  ctx.lineTo(35, -270);
  ctx.closePath();
  ctx.fillStyle = "#000";
  ctx.fill();
  ctx.restore();
};

const spinWheel = () => {
  if (spinning) return;
  spinning = true;

  const spinAngle = Math.random() * 360 + 3600;
  const duration = 4000;
  const start = performance.now();

  const animate = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 4);

    angle = (spinAngle * easeOut * Math.PI) / 180;
    drawWheel();

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      spinning = false;
      const normalizedAngle = angle % (2 * Math.PI);
      const angleFromTop = (normalizedAngle + Math.PI / 2) % (2 * Math.PI);
      const fraction = angleFromTop / (2 * Math.PI);
      const index =
        Math.floor(options.length * (1 - fraction)) % options.length;
      resultAngle = angle % (2 * Math.PI);

      const resultText = options[index].text;
      const resultColor = options[index].color;
      const encodedResult = encodeURIComponent(resultText);
      const encodedColor = encodeURIComponent(resultColor);
      window.location.href = `result.html?opt=${encodedResult}&color=${encodedColor}`;
    }
  };

  requestAnimationFrame(animate);
};

// ==== Init ====
loadOptionsFromURL();
disableButton();
