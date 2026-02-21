const { contextBridge, ipcRenderer } = require('electron');

// Expor APIs seguras para o renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Health check
  healthCheck: () => ipcRenderer.invoke('health-check'),

  // Análises
  dixonTest: (values, confidence) =>
    ipcRenderer.invoke('analysis-dixon', { values, confidence }),

  descriptiveStats: (values) =>
    ipcRenderer.invoke('analysis-descriptive', { values }),

  svdConcentration: (matrix, normalize) =>
    ipcRenderer.invoke('analysis-svd-concentration', { matrix, normalize }),

  svdPurity: (matrix, normalize) =>
    ipcRenderer.invoke('analysis-svd-purity', { matrix, normalize }),

  pcaAnalysis: (matrix, nComponents, scale) =>
    ipcRenderer.invoke('analysis-pca', { matrix, nComponents, scale }),

  generateReport: (data, analyses, title, author) =>
    ipcRenderer.invoke('report-generate', { data, analyses, title, author }),

  // Info do sistema
  platform: process.platform,
  isElectron: true,
});
