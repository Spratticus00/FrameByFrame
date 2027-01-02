// The only things the page can ask the computer for. places.js and update.js check every request.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desk', Object.fromEntries(['places', 'use', 'choose', 'begin', 'write', 'end', 'cancel', 'show', 'update-check', 'update-get', 'update-state', 'update-install', 'update-open'].map(k => [k, (...a) => ipcRenderer.invoke('desk-' + k, ...a)])));
