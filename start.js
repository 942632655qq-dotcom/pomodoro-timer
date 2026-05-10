// Launcher that removes ELECTRON_RUN_AS_NODE before spawning Electron
const env = Object.assign({}, process.env);
delete env.ELECTRON_RUN_AS_NODE;

const childProcess = require('child_process');
const path = require('path');

const electronPath = require('electron');
const args = [path.join(__dirname, '.')];

const child = childProcess.spawn(electronPath, args, {
  stdio: 'inherit',
  env: env
});

child.on('exit', (code) => process.exit(code));
