#!/usr/bin/env node

const readline = require('readline');
const chalk = require('chalk');
const { Command } = require('commander');
const { getPorts, getPortsByPort } = require('./lib/ports');
const { getProcessInfo, killProcess } = require('./lib/process');
const { displayPorts, displayProcessInfo, displaySuccess, displayError } = require('./lib/display');

function showWelcome(isFirstTime = true) {
  console.log('');
  console.log(chalk.cyan.bold('  ╔══════════════════════════════════════╗'));
  console.log(chalk.cyan.bold('  ║       ControlPorts v1.0.4            ║'));
  console.log(chalk.cyan.bold('  ║  Gestor de Puertos y Procesos        ║'));
  console.log(chalk.cyan.bold('  ╚══════════════════════════════════════╝'));
  console.log('');
  if (isFirstTime) {
    console.log(chalk.white('  Bienvenido. Selecciona una opción:'));
  } else {
    console.log(chalk.white('  Continuamos. Selecciona otro proceso:'));
  }
  console.log('');
  console.log(chalk.green('  [1]') + chalk.white('  Listar puertos en uso'));
  console.log(chalk.green('  [2]') + chalk.white('  Buscar proceso por nombre'));
  console.log(chalk.green('  [3]') + chalk.white('  Ver info de un puerto'));
  console.log(chalk.green('  [4]') + chalk.white('  Terminar proceso por puerto'));
  console.log(chalk.green('  [5]') + chalk.white('  Terminar proceso por PID'));
  console.log(chalk.red('  [0]') + chalk.white('  Salir'));
  console.log('');
}

function askQuestion(rl, question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function interactiveMenu() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let running = true;
  let isFirstTime = true;

  while (running) {
    showWelcome(isFirstTime);
    const answer = await askQuestion(rl, chalk.cyan('  Opción: '));

    switch (answer.trim()) {
      case '1': {
        console.log('');
        try {
          const ports = getPorts();
          displayPorts(ports);
        } catch (err) {
          displayError('Error: ' + err.message);
        }
        break;
      }
      case '2': {
        const name = await askQuestion(rl, chalk.cyan('  Nombre a buscar: '));
        console.log('');
        try {
          const ports = getPorts();
          const filtered = ports.filter(p =>
            p.name && p.name.toLowerCase().includes(name.toLowerCase())
          );
          if (filtered.length === 0) {
            displayError(`No se encontraron procesos con "${name}"`);
          } else {
            displayPorts(filtered);
          }
        } catch (err) {
          displayError('Error: ' + err.message);
        }
        break;
      }
      case '3': {
        const port = await askQuestion(rl, chalk.cyan('  Puerto: '));
        console.log('');
        try {
          const portNum = parseInt(port);
          const ports = getPortsByPort(portNum);
          if (ports.length === 0) {
            displayError(`No hay procesos en el puerto ${port}`);
          } else {
            const pid = ports[0].pid;
            const info = getProcessInfo(pid);
            displayProcessInfo(info, ports);
          }
        } catch (err) {
          displayError('Error: ' + err.message);
        }
        break;
      }
      case '4': {
        const port = await askQuestion(rl, chalk.cyan('  Puerto a terminar: '));
        console.log('');
        try {
          const ports = getPortsByPort(parseInt(port));
          if (ports.length === 0) {
            displayError(`No hay procesos en el puerto ${port}`);
          } else {
            const pid = ports[0].pid;
            const info = getProcessInfo(pid);
            const success = killProcess(pid);
            if (success) {
              displaySuccess(`Proceso ${info.name} (PID: ${pid}) terminado`);
            } else {
              displayError(`No se pudo terminar el proceso PID ${pid}`);
            }
          }
        } catch (err) {
          displayError('Error: ' + err.message);
        }
        break;
      }
      case '5': {
        const pid = await askQuestion(rl, chalk.cyan('  PID a terminar: '));
        console.log('');
        try {
          const info = getProcessInfo(parseInt(pid));
          const success = killProcess(parseInt(pid));
          if (success) {
            displaySuccess(`Proceso ${info.name} (PID: ${pid}) terminado`);
          } else {
            displayError(`No se pudo terminar el proceso PID ${pid}`);
          }
        } catch (err) {
          displayError('Error: ' + err.message);
        }
        break;
      }
      case '0': {
        running = false;
        console.log(chalk.cyan('\n  ¡Hasta luego!\n'));
        break;
      }
      default: {
        displayError('Opción no válida');
        break;
      }
    }

    isFirstTime = false;
  }

  rl.close();
}

const program = new Command();

program
  .name('controlports')
  .description('CLI para ver y gestionar procesos en puertos')
  .version('1.0.4');

program
  .command('list')
  .description('Lista todos los puertos en uso con su proceso')
  .action(() => {
    try {
      const ports = getPorts();
      displayPorts(ports);
    } catch (err) {
      displayError('Error al obtener los puertos: ' + err.message);
    }
  });

program
  .command('find <name>')
  .description('Busca procesos por nombre')
  .action((name) => {
    try {
      const ports = getPorts();
      const filtered = ports.filter(p =>
        p.name && p.name.toLowerCase().includes(name.toLowerCase())
      );
      if (filtered.length === 0) {
        displayError(`No se encontraron procesos con "${name}"`);
        return;
      }
      displayPorts(filtered);
    } catch (err) {
      displayError('Error al buscar procesos: ' + err.message);
    }
  });

program
  .command('info <port>')
  .description('Muestra info detallada de un proceso en un puerto')
  .action((port) => {
    try {
      const portNum = parseInt(port);
      const ports = getPortsByPort(portNum);

      if (ports.length === 0) {
        displayError(`No hay procesos en el puerto ${port}`);
        return;
      }

      const pid = ports[0].pid;
      const info = getProcessInfo(pid);
      displayProcessInfo(info, ports);
    } catch (err) {
      displayError('Error al obtener info: ' + err.message);
    }
  });

program
  .command('kill')
  .description('Termina un proceso')
  .option('--port <port>', 'Terminar proceso por puerto')
  .option('--pid <pid>', 'Terminar proceso por PID')
  .action((options) => {
    try {
      let pid;

      if (options.port) {
        const ports = getPortsByPort(parseInt(options.port));
        if (ports.length === 0) {
          displayError(`No hay procesos en el puerto ${options.port}`);
          return;
        }
        pid = ports[0].pid;
      } else if (options.pid) {
        pid = parseInt(options.pid);
      } else {
        displayError('Debes especificar --port o --pid');
        return;
      }

      const info = getProcessInfo(pid);
      const success = killProcess(pid);

      if (success) {
        displaySuccess(`Proceso ${info.name} (PID: ${pid}) terminado`);
      } else {
        displayError(`No se pudo terminar el proceso PID ${pid}`);
      }
    } catch (err) {
      displayError('Error al terminar proceso: ' + err.message);
    }
  });

if (process.argv.length <= 2 || process.argv[2] === 'controlports') {
  interactiveMenu();
} else {
  program.parse();
}
