const { spawn } = require('child_process');
const axios = require('axios');
require('dotenv').config();

const SERVER_URL = process.env.BASE_URL || 'http://localhost:3000';
const START_COMMAND = ['node', ['Backend/router.js']];

let serverProcess;

async function waitForServer(url, retries = 30, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      await axios.get(url);
      console.log(`Server is up at ${url}`);
      return true;
    } catch (_) {
      await new Promise(res => setTimeout(res, delay));
    }
  }
  throw new Error(`Server did not start after ${retries} attempts`);
}

module.exports = async () => {
  console.log(`Starting server: ${START_COMMAND.join(' ')}`);

  serverProcess = spawn(START_COMMAND[0], START_COMMAND[1], {
    stdio: 'inherit',
    shell: true
  });

  process.env.SERVER_PID = serverProcess.pid;

  await waitForServer(SERVER_URL);
};
