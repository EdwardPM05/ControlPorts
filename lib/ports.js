const { execSync } = require('child_process');

function getProcessNames() {
  try {
    const output = execSync('tasklist /FO CSV /NH', { encoding: 'utf-8' });
    const lines = output.split('\n').filter(line => line.trim());
    const names = {};

    for (const line of lines) {
      const match = line.match(/"([^"]+)","(\d+)"/);
      if (match) {
        const name = match[1];
        const pid = parseInt(match[2]);
        if (!isNaN(pid)) {
          names[pid] = name;
        }
      }
    }

    return names;
  } catch {
    return {};
  }
}

function getPorts() {
  const names = getProcessNames();
  const output = execSync('netstat -ano', { encoding: 'utf-8' });
  const lines = output.split('\n').filter(line => line.trim());
  const ports = [];

  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts.length >= 5 && parts[0] !== 'Protocolo' && parts[0] !== 'Proto') {
      const [protocol, localAddress, remoteAddress, state, pid] = parts;

      if (localAddress.includes(':')) {
        const ipParts = localAddress.split(':');
        const ip = ipParts.slice(0, -1).join(':');
        const port = ipParts[ipParts.length - 1];
        const pidNum = parseInt(pid);

        ports.push({
          protocol: protocol.toUpperCase(),
          localAddress: ip,
          port: parseInt(port),
          remoteAddress,
          state: state || 'LISTENING',
          pid: pidNum,
          name: names[pidNum] || 'Desconocido',
        });
      }
    }
  }

  return ports;
}

function getPortsByPid(pid) {
  return getPorts().filter(p => p.pid === pid);
}

function getPortsByPort(port) {
  return getPorts().filter(p => p.port === port);
}

function getPortsByName(name) {
  return getPorts().filter(p => p.name && p.name.toLowerCase().includes(name.toLowerCase()));
}

module.exports = { getPorts, getPortsByPid, getPortsByPort, getPortsByName };
