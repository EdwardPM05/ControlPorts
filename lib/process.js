const { execSync } = require('child_process');

function getProcessInfo(pid) {
  try {
    const output = execSync(`tasklist /FI "PID eq ${pid}" /FO CSV /NH`, { encoding: 'utf-8' });
    const match = output.match(/"([^"]+)","(\d+)"/);

    return {
      pid,
      name: match ? match[1] : 'Desconocido',
      path: 'N/A',
      command: 'N/A',
    };
  } catch {
    return {
      pid,
      name: 'Desconocido',
      path: 'N/A',
      command: 'N/A',
    };
  }
}

function killProcess(pid) {
  try {
    execSync(`taskkill /PID ${pid} /F`, { encoding: 'utf-8' });
    return true;
  } catch {
    return false;
  }
}

module.exports = { getProcessInfo, killProcess };
