const { app, BrowserWindow, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

let backendProcess = null;

app.setPath("userData", path.join(app.getPath("documents"), "ChandanPOS"));

const isDev = Boolean(process.env.ELECTRON_DEV);
const rootDir = path.join(__dirname, "..");
const backendDir = path.join(rootDir, "backend");
const backendEntry = path.join(backendDir, "index.js");
const buildIndex = path.join(rootDir, "frontend", "build", "index.html");

const startBackend = () => {
  if (!fs.existsSync(backendEntry)) {
    dialog.showErrorBox(
      "Backend missing",
      "Backend entry not found. Check backend/index.js"
    );
    return;
  }

  backendProcess = spawn(process.execPath, ["--run-as-node", backendEntry], {
    cwd: backendDir,
    stdio: "inherit",
    env: { ...process.env },
  });

  backendProcess.on("exit", (code) => {
    if (code !== 0) {
      console.error(`Backend exited with code ${code}`);
    }
  });
};

const createWindow = () => {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 700,
    autoHideMenuBar: true,
    backgroundColor: "#0b0f1a",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    const devUrl = process.env.ELECTRON_START_URL || "http://localhost:3000";
    win.loadURL(devUrl);
    win.webContents.openDevTools({ mode: "detach" });
    return;
  }

  if (!fs.existsSync(buildIndex)) {
    dialog.showErrorBox(
      "Frontend build missing",
      "Run: cd frontend && npm run build"
    );
    return;
  }

  win.loadFile(buildIndex);
};

app.whenReady().then(() => {
  startBackend();
  setTimeout(createWindow, isDev ? 800 : 1200);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("before-quit", () => {
  if (backendProcess) {
    backendProcess.kill();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
