# ControlPorts

CLI para ver y gestionar procesos en puertos en Windows.

## Instalación

```bash
npm install -g controlports
```

## Uso

### Menú interactivo

```bash
controlports
```

### Comandos directos

```bash
controlports list                    # Listar todos los puertos
controlports find <nombre>           # Buscar proceso por nombre
controlports info <puerto>           # Ver info de un puerto
controlports kill --port <puerto>    # Terminar proceso por puerto
controlports kill --pid <pid>        # Terminar proceso por PID
```

## Ejemplo

```
  ╔══════════════════════════════════════╗
  ║       ControlPorts v1.0.4            ║
  ║  Gestor de Puertos y Procesos        ║
  ╚══════════════════════════════════════╝

  Bienvenido. Selecciona una opción:

  [1]  Listar puertos en uso
  [2]  Buscar proceso por nombre
  [3]  Ver info de un puerto
  [4]  Terminar proceso por puerto
  [5]  Terminar proceso por PID
  [0]  Salir
```

## Requisitos

- Node.js >= 14.0.0
- Windows (usa `netstat` y `taskkill` del sistema)

## Licencia

MIT
