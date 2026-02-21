const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const analysisEngine = require('./electron/analysisEngine');

// Verificar se estamos em desenvolvimento ou produção
const isDev = !app.isPackaged;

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
    icon: path.join(__dirname, 'public', 'icon.png'),
    title: 'Himitsu - Análise de Amostragem Química',
  });

  // Carregar a aplicação
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
    // Abrir DevTools em produção para debug (remover depois)
    mainWindow.webContents.openDevTools();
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
