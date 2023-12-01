let topZIndex = 10;

function bringToFront(win) {
  topZIndex++;
  win.style.zIndex = topZIndex;
}

function openWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.classList.remove("hidden");
  bringToFront(win);
}

// click desktop icon to open window
const icons = document.querySelectorAll(".icon");
for (let i = 0; i < icons.length; i++) {
  icons[i].addEventListener("click", function () {
    const targetId = this.getAttribute("data-window");
    openWindow(targetId);
  });
}

// bring window to front on click and wire close button
const windows = document.querySelectorAll(".window");
for (let i = 0; i < windows.length; i++) {
  const win = windows[i];
  win.addEventListener("mousedown", function () {
    bringToFront(win);
  });

  const closeBtn = win.querySelector(".close-btn");
  closeBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    win.classList.add("hidden");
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
    win.style.left = e.clientX - offsetX + "px";
    win.style.top = e.clientY - offsetY + "px";
  });

  document.addEventListener("mouseup", function () {
    isDragging = false;
  });
}
