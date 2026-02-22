import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import analysisEngine from './electron/analysisEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Verificar se estamos em desenvolvimento ou produção
// Em dev, o electron:dev script usa concurrently com Vite
// Verificamos se o VITE_DEV_SERVER_URL existe ou se há um dist/index.html
const isDev = process.env.VITE_DEV_SERVER_URL ||
  (process.argv.includes('--dev')) ||
  (!app.isPackaged && !fs.existsSync(path.join(__dirname, 'dist', 'index.html')));

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'electron', 'preload.js'),
    },
    icon: path.join(__dirname, 'electron', 'logo_windows.png'),
    title: 'Himitsu - Análise de Amostragem Química',
  });

  // Carregar a aplicação
  if (isDev) {
    console.log('Running in DEV mode - loading from localhost:5173');
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    console.log('Running in PROD mode - loading from dist/index.html');
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Quando o Electron estiver pronto
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Fechar quando todas as janelas forem fechadas (exceto no macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ============================================================================
// IPC Handlers - Comunicação entre renderer e main process
// ============================================================================

// Health Check
ipcMain.handle('health-check', async () => {
  return {
    status: 'ok',
    message: 'Himitsu Desktop funcionando',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    platform: process.platform,
  };
});

// Teste de Dixon
ipcMain.handle('analysis-dixon', async (event, { values, confidence }) => {
  try {
    const result = analysisEngine.dixonTest(values, confidence);
    return { success: true, result };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

// Estatística Descritiva
ipcMain.handle('analysis-descriptive', async (event, { values }) => {
  try {
    const statistics = analysisEngine.descriptiveStatistics(values);
    return { success: true, statistics };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

// SVD Concentração
ipcMain.handle('analysis-svd-concentration', async (event, { matrix, normalize }) => {
  try {
    const result = analysisEngine.svdConcentration(matrix, normalize);
    return { success: true, result };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

// SVD Pureza
ipcMain.handle('analysis-svd-purity', async (event, { matrix, normalize }) => {
  try {
    const result = analysisEngine.svdPurity(matrix, normalize);
    return { success: true, result };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

// PCA
ipcMain.handle('analysis-pca', async (event, { matrix, nComponents, scale }) => {
  try {
    const result = analysisEngine.pcaAnalysis(matrix, nComponents, scale);
    return { success: true, result };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

// Gerar Relatório
ipcMain.handle('report-generate', async (event, { data, analyses, title, author }) => {
  try {
    const report = analysisEngine.generateReport(data, analyses, title, author);
    return { success: true, report };
  } catch (error) {
    return { success: false, message: error.message };
  }
});
