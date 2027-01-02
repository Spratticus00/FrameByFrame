// The only things the page can ask the computer for. places.js checks every request.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desk', Object.fromEntries(['places', 'use', 'choose', 'begin', 'write', 'end', 'cancel', 'show'].map(k => [k, (...a) => ipcRenderer.invoke('desk-' + k, ...a)])));
