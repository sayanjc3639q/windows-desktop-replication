let topZIndex = 10;
const taskbarApps = document.getElementById("taskbarApps");
const openWindows = {};

function bringToFront(win) {
  topZIndex++;
  win.style.zIndex = topZIndex;
}

function addTaskbarButton(id, title) {
  if (openWindows[id]) return;

  const btn = document.createElement("button");
  btn.className = "task-btn";
  btn.innerText = title;
  btn.onclick = function () {
    const win = document.getElementById(id);
    if (win.classList.contains("hidden")) {
      win.classList.remove("hidden");
      bringToFront(win);
    } else {
      win.classList.add("hidden");
    }
  };

  taskbarApps.appendChild(btn);
  openWindows[id] = btn;
}

function removeTaskbarButton(id) {
  if (openWindows[id]) {
    openWindows[id].remove();
    delete openWindows[id];
  }
}

function openWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.classList.remove("hidden");
  bringToFront(win);
  const title = win.querySelector(".title-bar span").innerText;
  addTaskbarButton(id, title);
}

// click to select icon, double-click to open window
const icons = document.querySelectorAll(".icon");
for (let i = 0; i < icons.length; i++) {
  icons[i].addEventListener("click", function (e) {
    e.stopPropagation();
    for (let j = 0; j < icons.length; j++) {
      icons[j].classList.remove("selected");
    }
    this.classList.add("selected");
  });

  icons[i].addEventListener("dblclick", function () {
    const targetId = this.getAttribute("data-window");
    openWindow(targetId);
  });
}

// wire window focus, minimize, close, and dragging
const windows = document.querySelectorAll(".window");
for (let i = 0; i < windows.length; i++) {
  const win = windows[i];
  win.addEventListener("mousedown", function () {
    bringToFront(win);
  });

  const minBtn = win.querySelector(".min-btn");
  minBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    win.classList.add("hidden");
  });

  const closeBtn = win.querySelector(".close-btn");
  closeBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    win.classList.add("hidden");
    removeTaskbarButton(win.id);
  });

  // make window draggable
  const titleBar = win.querySelector(".title-bar");
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  titleBar.addEventListener("mousedown", function (e) {
    if (e.target.tagName === "BUTTON") return;
    isDragging = true;
    offsetX = e.clientX - win.offsetLeft;
    offsetY = e.clientY - win.offsetTop;
    bringToFront(win);
  });

  document.addEventListener("mousemove", function (e) {
    if (!isDragging) return;
    let newLeft = e.clientX - offsetX;
    let newTop = e.clientY - offsetY;
    if (newTop < 0) newTop = 0;
    if (newLeft < 0) newLeft = 0;
    win.style.left = newLeft + "px";
    win.style.top = newTop + "px";
  });

  document.addEventListener("mouseup", function () {
    isDragging = false;
  });
}

// start menu toggle
const startBtn = document.getElementById("startBtn");
const startMenu = document.getElementById("startMenu");

startBtn.addEventListener("click", function (e) {
  e.stopPropagation();
  startMenu.classList.toggle("hidden");
});

document.addEventListener("click", function () {
  startMenu.classList.add("hidden");
  for (let i = 0; i < icons.length; i++) {
    icons[i].classList.remove("selected");
  }
});

// live taskbar clock
const clock = document.getElementById("clock");

function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  let mins = now.getMinutes();
  let h = hours < 10 ? "0" + hours : hours;
  let m = mins < 10 ? "0" + mins : mins;
  clock.innerText = h + ":" + m;
}

updateClock();
setInterval(updateClock, 1000);

// mini calculator
const miniCalcDisplay = document.getElementById("miniCalcDisplay");

function calcPress(val) {
  miniCalcDisplay.value += val;
}

function calcClear() {
  miniCalcDisplay.value = "";
}

function calcEqual() {
  try {
    if (miniCalcDisplay.value === "") return;
    miniCalcDisplay.value = eval(miniCalcDisplay.value);
  } catch (e) {
    miniCalcDisplay.value = "Error";
  }
}
