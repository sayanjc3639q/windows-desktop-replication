let topZIndex = 10;
const taskbarApps = document.getElementById("taskbarApps");
const openWindows = {};

function bringToFront(win) {
  topZIndex++;
  win.style.zIndex = topZIndex;
}

function addTaskbarButton(id, title, iconSrc) {
  if (openWindows[id]) return;

  const btn = document.createElement("button");
  btn.className = "task-btn";

  if (iconSrc) {
    const img = document.createElement("img");
    img.src = iconSrc;
    img.alt = "";
    btn.appendChild(img);
  }

  const label = document.createElement("span");
  label.innerText = title;
  btn.appendChild(label);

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
  const title = win.querySelector(".title-left span").innerText;
  const iconEl = win.querySelector(".title-icon");
  const iconSrc = iconEl ? iconEl.getAttribute("src") : "";
  addTaskbarButton(id, title, iconSrc);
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

// wire window focus, minimize, maximize, close, and dragging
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

  const maxBtn = win.querySelector(".max-btn");
  maxBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    win.classList.toggle("maximized");
  });

  const closeBtn = win.querySelector(".close-btn");
  closeBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    win.classList.add("hidden");
    win.classList.remove("maximized");
    removeTaskbarButton(win.id);
  });

  // make window draggable
  const titleBar = win.querySelector(".title-bar");
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  titleBar.addEventListener("mousedown", function (e) {
    if (e.target.tagName === "BUTTON") return;
    if (win.classList.contains("maximized")) return;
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
const clockTime = document.getElementById("clockTime");
const clockDate = document.getElementById("clockDate");

function updateClock() {
  const now = new Date();
  clockTime.innerText = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  clockDate.innerText = now.toLocaleDateString();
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

// mini browser with tabs
const browserUrl = document.getElementById("browserUrl");
const browserFrame = document.getElementById("browserFrame");
const browserGoBtn = document.getElementById("browserGoBtn");
const browserBackBtn = document.getElementById("browserBackBtn");
const browserRefreshBtn = document.getElementById("browserRefreshBtn");
const browserHomeBtn = document.getElementById("browserHomeBtn");
const browserTabsEl = document.getElementById("browserTabs");
const newBrowserTabBtn = document.getElementById("newBrowserTabBtn");
const browserExternalLink = document.getElementById("browserExternalLink");

let browserTabs = [
  { title: "Wikipedia", url: "https://en.wikipedia.org/wiki/Windows_10", history: ["https://en.wikipedia.org/wiki/Windows_10"] }
];
let activeTabIdx = 0;

function renderBrowserTabs() {
  const existing = browserTabsEl.querySelectorAll(".b-tab");
  for (let i = 0; i < existing.length; i++) {
    existing[i].remove();
  }

  for (let i = 0; i < browserTabs.length; i++) {
    const tabDiv = document.createElement("div");
    tabDiv.className = "b-tab" + (i === activeTabIdx ? " active" : "");

    const span = document.createElement("span");
    span.innerText = browserTabs[i].title;
    tabDiv.appendChild(span);

    if (browserTabs.length > 1) {
      const closeTab = document.createElement("button");
      closeTab.className = "tab-x";
      closeTab.innerText = "x";
      closeTab.onclick = function (e) {
        e.stopPropagation();
        browserTabs.splice(i, 1);
        if (activeTabIdx >= browserTabs.length) {
          activeTabIdx = browserTabs.length - 1;
        }
        loadActiveTab();
      };
      tabDiv.appendChild(closeTab);
    }

    tabDiv.onclick = function () {
      activeTabIdx = i;
      loadActiveTab();
    };

    browserTabsEl.insertBefore(tabDiv, newBrowserTabBtn);
  }
}

function loadActiveTab() {
  const tab = browserTabs[activeTabIdx];
  browserUrl.value = tab.url;
  browserFrame.src = tab.url;
  browserExternalLink.href = tab.url;
  renderBrowserTabs();
}

function getTabTitle(url) {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch (e) {
    return "Page";
  }
}

function navigateTo(url) {
  let target = url.trim();
  if (target === "") return;
  if (!target.startsWith("http://") && !target.startsWith("https://")) {
    target = "https://" + target;
  }
  const tab = browserTabs[activeTabIdx];
  tab.url = target;
  tab.title = getTabTitle(target);
  tab.history.push(target);
  browserUrl.value = target;
  browserFrame.src = target;
  browserExternalLink.href = target;
  renderBrowserTabs();
}

newBrowserTabBtn.addEventListener("click", function () {
  browserTabs.push({
    title: "New Tab",
    url: "https://example.com",
    history: ["https://example.com"]
  });
  activeTabIdx = browserTabs.length - 1;
  loadActiveTab();
});

browserGoBtn.addEventListener("click", function () {
  navigateTo(browserUrl.value);
});

browserUrl.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    navigateTo(browserUrl.value);
  }
});

browserBackBtn.addEventListener("click", function () {
  const tab = browserTabs[activeTabIdx];
  if (tab.history.length > 1) {
    tab.history.pop();
    const prev = tab.history[tab.history.length - 1];
    tab.url = prev;
    tab.title = getTabTitle(prev);
    loadActiveTab();
  }
});

browserRefreshBtn.addEventListener("click", function () {
  browserFrame.src = browserTabs[activeTabIdx].url;
});

browserHomeBtn.addEventListener("click", function () {
  navigateTo("https://en.wikipedia.org/wiki/Windows_10");
});

renderBrowserTabs();

// paint canvas drawing
const paintCanvas = document.getElementById("paintCanvas");
const paintCtx = paintCanvas.getContext("2d");
const paintTool = document.getElementById("paintTool");
const paintColor = document.getElementById("paintColor");
const paintSize = document.getElementById("paintSize");
const paintClearBtn = document.getElementById("paintClearBtn");
const paintSaveBtn = document.getElementById("paintSaveBtn");

let painting = false;
let shapeStartX = 0;
let shapeStartY = 0;

function resetPaintCanvas() {
  paintCtx.fillStyle = "#ffffff";
  paintCtx.fillRect(0, 0, paintCanvas.width, paintCanvas.height);
}
resetPaintCanvas();

paintCanvas.addEventListener("mousedown", function (e) {
  if (paintTool.value === "fill") {
    paintCtx.fillStyle = paintColor.value;
    paintCtx.fillRect(0, 0, paintCanvas.width, paintCanvas.height);
    return;
  }
  painting = true;
  shapeStartX = e.offsetX;
  shapeStartY = e.offsetY;
  if (paintTool.value === "brush" || paintTool.value === "eraser") {
    paintCtx.beginPath();
    paintCtx.moveTo(e.offsetX, e.offsetY);
  }
});

paintCanvas.addEventListener("mousemove", function (e) {
  if (!painting) return;
  if (paintTool.value !== "brush" && paintTool.value !== "eraser") return;
  paintCtx.strokeStyle = paintTool.value === "eraser" ? "#ffffff" : paintColor.value;
  paintCtx.lineWidth = paintSize.value;
  paintCtx.lineCap = "round";
  paintCtx.lineTo(e.offsetX, e.offsetY);
  paintCtx.stroke();
});

paintCanvas.addEventListener("mouseup", function (e) {
  if (!painting) return;
  if (paintTool.value === "rect") {
    paintCtx.strokeStyle = paintColor.value;
    paintCtx.lineWidth = paintSize.value;
    paintCtx.strokeRect(shapeStartX, shapeStartY, e.offsetX - shapeStartX, e.offsetY - shapeStartY);
  } else if (paintTool.value === "circle") {
    const r = Math.hypot(e.offsetX - shapeStartX, e.offsetY - shapeStartY);
    paintCtx.strokeStyle = paintColor.value;
    paintCtx.lineWidth = paintSize.value;
    paintCtx.beginPath();
    paintCtx.arc(shapeStartX, shapeStartY, r, 0, Math.PI * 2);
    paintCtx.stroke();
  }
  painting = false;
});

paintCanvas.addEventListener("mouseleave", function () {
  painting = false;
});

paintClearBtn.addEventListener("click", function () {
  resetPaintCanvas();
});

paintSaveBtn.addEventListener("click", function () {
  const link = document.createElement("a");
  link.download = "drawing.png";
  link.href = paintCanvas.toDataURL("image/png");
  link.click();
});

// documents file & folder manager
const docsFileList = document.getElementById("docsFileList");
const docsPathBar = document.getElementById("docsPathBar");
const docsBackBtn = document.getElementById("docsBackBtn");
const newFileBtn = document.getElementById("newFileBtn");
const newFolderBtn = document.getElementById("newFolderBtn");

const defaultFS = {
  name: "Documents",
  type: "folder",
  children: [
    { name: "todo.txt", type: "file", content: "1. Finish Windows Desktop project\n2. Learn React\n3. Push code to GitHub" },
    { name: "ideas.txt", type: "file", content: "Project ideas:\n- Weather App\n- Utility Hub\n- Windows 10 UI Clone" },
    { name: "readme.txt", type: "file", content: "Welcome to Windows 10 Desktop Clone!" }
  ]
};

let fileSystem = JSON.parse(localStorage.getItem("win_fs")) || defaultFS;

function saveFileSystem() {
  localStorage.setItem("win_fs", JSON.stringify(fileSystem));
}

let folderStack = [fileSystem];

function openDocFile(filename, content) {
  const notepadText = document.getElementById("notepadText");
  notepadText.value = content;
  document.querySelector("#notepadWindow .title-left span").innerText = filename + " - Notepad";
  openWindow("notepadWindow");
}

function renderDocs() {
  const currentFolder = folderStack[folderStack.length - 1];
  const pathNames = [];
  for (let p = 0; p < folderStack.length; p++) {
    pathNames.push(folderStack[p].name);
  }
  docsPathBar.innerText = "This PC > " + pathNames.join(" > ");
  docsBackBtn.disabled = folderStack.length <= 1;

  docsFileList.innerHTML = "";

  if (currentFolder.children.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.innerText = "This folder is empty.";
    emptyLi.style.color = "#888";
    docsFileList.appendChild(emptyLi);
    return;
  }

  for (let i = 0; i < currentFolder.children.length; i++) {
    const item = currentFolder.children[i];
    const li = document.createElement("li");

    const nameSpan = document.createElement("span");
    nameSpan.innerText = (item.type === "folder" ? "[Folder] " : "[File] ") + item.name;
    li.appendChild(nameSpan);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "file-item-actions";

    const renameBtn = document.createElement("button");
    renameBtn.innerText = "Rename";
    renameBtn.onclick = function (e) {
      e.stopPropagation();
      const newName = prompt("Rename to:", item.name);
      if (newName && newName.trim() !== "") {
        item.name = newName.trim();
        saveFileSystem();
        renderDocs();
      }
    };

    const delBtn = document.createElement("button");
    delBtn.innerText = "Delete";
    delBtn.onclick = function (e) {
      e.stopPropagation();
      currentFolder.children.splice(i, 1);
      saveFileSystem();
      renderDocs();
    };

    actionsDiv.appendChild(renameBtn);
    actionsDiv.appendChild(delBtn);
    li.appendChild(actionsDiv);

    li.onclick = function () {
      if (item.type === "folder") {
        folderStack.push(item);
        renderDocs();
      } else {
        openDocFile(item.name, item.content || "");
      }
    };

    docsFileList.appendChild(li);
  }
}

docsBackBtn.addEventListener("click", function () {
  if (folderStack.length > 1) {
    folderStack.pop();
    renderDocs();
  }
});

newFileBtn.addEventListener("click", function () {
  const name = prompt("Enter file name (e.g. notes.txt):");
  if (!name || name.trim() === "") return;
  const content = prompt("Enter file text (optional):") || "";
  const currentFolder = folderStack[folderStack.length - 1];
  currentFolder.children.push({ name: name.trim(), type: "file", content: content });
  saveFileSystem();
  renderDocs();
});

newFolderBtn.addEventListener("click", function () {
  const name = prompt("Enter folder name:");
  if (!name || name.trim() === "") return;
  const currentFolder = folderStack[folderStack.length - 1];
  currentFolder.children.push({ name: name.trim(), type: "folder", children: [] });
  saveFileSystem();
  renderDocs();
});

renderDocs();

// settings toggles
const taskbarEl = document.getElementById("taskbar");
const desktopEl = document.getElementById("desktop");
const toggleTaskbarThemeBtn = document.getElementById("toggleTaskbarThemeBtn");
const toggleWallpaperFitBtn = document.getElementById("toggleWallpaperFitBtn");

toggleTaskbarThemeBtn.addEventListener("click", function () {
  taskbarEl.classList.toggle("light-taskbar");
  if (taskbarEl.classList.contains("light-taskbar")) {
    toggleTaskbarThemeBtn.innerText = "Switch to Dark";
  } else {
    toggleTaskbarThemeBtn.innerText = "Switch to Light";
  }
});

toggleWallpaperFitBtn.addEventListener("click", function () {
  if (desktopEl.style.backgroundSize === "contain") {
    desktopEl.style.backgroundSize = "cover";
  } else {
    desktopEl.style.backgroundSize = "contain";
  }
});

// code editor
const codeInput = document.getElementById("codeInput");
const codePreview = document.getElementById("codePreview");
const codeTabs = document.querySelectorAll(".code-tab");
const runCodeBtn = document.getElementById("runCodeBtn");
const resetCodeBtn = document.getElementById("resetCodeBtn");
const codeLineCount = document.getElementById("codeLineCount");

function updateLineCount() {
  const lines = codeInput.value.split("\n").length;
  codeLineCount.innerText = "Lines: " + lines;
}

const defaultCode = {
  html: "<h2>Hello Windows!</h2>\n<p>Edit HTML, CSS, or JS and click Run.</p>\n<button id='demoBtn'>Click me</button>",
  css: "body {\n  font-family: Arial, sans-serif;\n  padding: 16px;\n}\nh2 {\n  color: #0078d4;\n}",
  js: "document.getElementById('demoBtn').onclick = function() {\n  alert('It works!');\n};"
};

let codeFiles = {
  html: defaultCode.html,
  css: defaultCode.css,
  js: defaultCode.js
};
let activeLang = "html";

codeInput.value = codeFiles[activeLang];

function runCodePreview() {
  codeFiles[activeLang] = codeInput.value;
  const output =
    "<!DOCTYPE html><html><head><style>" +
    codeFiles.css +
    "</style></head><body>" +
    codeFiles.html +
    "<script>" +
    codeFiles.js +
    "<\/script></body></html>";
  codePreview.srcdoc = output;
}

for (let i = 0; i < codeTabs.length; i++) {
  codeTabs[i].addEventListener("click", function () {
    codeFiles[activeLang] = codeInput.value;
    for (let j = 0; j < codeTabs.length; j++) {
      codeTabs[j].classList.remove("active");
    }
    this.classList.add("active");
    activeLang = this.getAttribute("data-lang");
    codeInput.value = codeFiles[activeLang];
    updateLineCount();
  });
}

codeInput.addEventListener("input", updateLineCount);

codeInput.addEventListener("keydown", function (e) {
  if (e.key === "Tab") {
    e.preventDefault();
    const start = this.selectionStart;
    const end = this.selectionEnd;
    this.value = this.value.substring(0, start) + "  " + this.value.substring(end);
    this.selectionStart = this.selectionEnd = start + 2;
  }
});

runCodeBtn.addEventListener("click", runCodePreview);

resetCodeBtn.addEventListener("click", function () {
  codeFiles = {
    html: defaultCode.html,
    css: defaultCode.css,
    js: defaultCode.js
  };
  codeInput.value = codeFiles[activeLang];
  updateLineCount();
  runCodePreview();
});

updateLineCount();
runCodePreview();
