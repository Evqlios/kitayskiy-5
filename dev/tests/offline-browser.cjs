// Each browser runs against local files, fixtures, or loopback servers only.
// Route all other Chrome HTTP(S) connections to a proxy that never forwards.
'use strict';
const { chromium } = require('playwright');
const launch = chromium.launch.bind(chromium);
chromium.launch = (options = {}) => launch({
  ...options,
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: [
    ...(options.args || []),
    '--proxy-server=http://127.0.0.1:1',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-sync'
  ]
});
