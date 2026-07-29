const chalk = require('chalk');
const Table = require('cli-table3');

function displayPorts(ports) {
  if (ports.length === 0) {
    console.log(chalk.yellow('No se encontraron puertos.'));
    return;
  }

  const table = new Table({
    head: [
      chalk.cyan('Protocolo'),
      chalk.cyan('Puerto'),
      chalk.cyan('Estado'),
      chalk.cyan('PID'),
      chalk.cyan('Nombre'),
    ],
    colWidths: [12, 10, 16, 8, 30],
  });

  for (const p of ports) {
    table.push([
      p.protocol,
      p.port,
      p.state,
      p.pid,
      p.name || '-',
    ]);
  }

  console.log(table.toString());
}

function displayProcessInfo(info, ports) {
  console.log(chalk.bold('\n=== Información del Proceso ==='));
  console.log(`${chalk.cyan('PID:')}        ${info.pid}`);
  console.log(`${chalk.cyan('Nombre:')}     ${info.name}`);
  console.log(`${chalk.cyan('Ruta:')}       ${info.path}`);
  console.log(`${chalk.cyan('Comando:')}    ${info.command}`);

  if (ports && ports.length > 0) {
    console.log(chalk.bold('\n=== Puertos Asociados ==='));
    const table = new Table({
      head: [
        chalk.cyan('Protocolo'),
        chalk.cyan('Puerto'),
        chalk.cyan('Estado'),
        chalk.cyan('Dirección Remota'),
      ],
      colWidths: [12, 10, 16, 25],
    });

    for (const p of ports) {
      table.push([p.protocol, p.port, p.state, p.remoteAddress]);
    }

    console.log(table.toString());
  }
}

function displaySuccess(message) {
  console.log(chalk.green(`✓ ${message}`));
}

function displayError(message) {
  console.log(chalk.red(`✗ ${message}`));
}

module.exports = { displayPorts, displayProcessInfo, displaySuccess, displayError };
