const { spawn, execSync } = require('child_process');
const net = require('net');
const path = require('path');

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

async function startDev() {
  console.log('==================================================');
  console.log('  ADGEN AI � Enterprise Creative Platform');
  console.log('==================================================\n');

  console.log('[Dev] Checking MongoDB availability on port 27017...');
  let mongoReady = await checkMongoPort(27017);

  if (!mongoReady) {
    console.log('[Dev] MongoDB is not currently responding on localhost:27017.');
    console.log('[Dev] Attempting to start MongoDB container via Docker Compose...');
    const dockerStarted = runCmd('docker compose up -d mongodb');
    if (dockerStarted) {
      console.log('[Dev] Waiting for MongoDB to become healthy...');
      for (let i = 0; i < 15; i++) {
        await new Promise(r => setTimeout(r, 1000));
        mongoReady = await checkMongoPort(27017);
        if (mongoReady) {
          console.log('[Dev] MongoDB Docker container is online and ready!\n');
          break;
        }
      }
    } else {
      console.log('[Dev] Warning: Docker Compose command was not found or failed.');
      console.log('[Dev] If using Docker Desktop, please ensure Docker Desktop is running.');
      console.log('[Dev] Or ensure a local MongoDB service is listening on port 27017.\n');
    }
  } else {
    console.log('[Dev] Local MongoDB is active and ready on port 27017!\n');
  }

  // Start Backend and Frontend
  const isWindows = process.platform === 'win32';
  const npmCmd = isWindows ? 'npm.cmd' : 'npm';

  console.log('[Dev] Starting Backend (Port 5000) and Frontend (Port 5173)...\n');

  const backend = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(__dirname, '..', 'backend'),
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --use-system-ca`.trim(),
    },
  });

  const frontend = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(__dirname, '..', 'frontend'),
    stdio: 'inherit',
    shell: true,
  });

  const cleanup = () => {
    backend.kill();
    frontend.kill();
    process.exit(0);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

startDev().catch(console.error);
