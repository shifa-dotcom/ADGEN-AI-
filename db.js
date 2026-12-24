const { execSync, spawn } = require('child_process');
const net = require('net');

const action = process.argv[2] || 'start';

function checkMongoPort(port = 27017, host = 'localhost', timeout = 1000) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(timeout);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

function runCmd(cmd) {
  try {
    execSync(cmd, { stdio: 'inherit' });
    return true;
  } catch (err) {
    return false;
  }
}

async function main() {
  if (action === 'start') {
    console.log('[DB] Checking local MongoDB container...');
    const isRunning = await checkMongoPort(27017);
    if (isRunning) {
      console.log('[DB] MongoDB is already running and accessible on port 27017.');
      return;
    }

    console.log('[DB] Starting MongoDB Docker container (adgen-ai-mongodb)...');
    const started = runCmd('docker compose up -d mongodb');
    if (!started) {
      console.log('[DB] Note: Could not execute "docker compose up -d mongodb". If Docker Desktop is installed, make sure it is running.');
      return;
    }

    console.log('[DB] Waiting for MongoDB to become ready...');
    for (let i = 0; i < 15; i++) {
      await new Promise(r => setTimeout(r, 1000));
      const ready = await checkMongoPort(27017);
      if (ready) {
        console.log('[DB] MongoDB is ready on port 27017!');
        return;
      }
    }
    console.log('[DB] MongoDB container started.');
  } else if (action === 'stop') {
    console.log('[DB] Stopping MongoDB Docker container...');
    runCmd('docker compose stop mongodb');
    console.log('[DB] MongoDB container stopped.');
  } else if (action === 'reset') {
    console.log('[DB] Resetting MongoDB database and volume...');
    runCmd('docker compose down -v');
    console.log('[DB] Starting fresh MongoDB container...');
    runCmd('docker compose up -d mongodb');
    console.log('[DB] Database reset complete. Fresh collections and templates will be initialized on backend launch.');
  }
}

main().catch(err => {
  console.error('[DB] Error:', err.message);
});
