const { execFileSync } = require('child_process');

const runGit = (args) => {
  console.log(`\n> git ${args.join(' ')}`);
  execFileSync('git', args, { stdio: 'inherit' });
};

const mensaje = String(process.argv[2] || 'correcciones realizadas').trim();
if (!mensaje || mensaje.length > 200) {
  console.error('Mensaje de commit inválido (debe tener entre 1 y 200 caracteres).');
  process.exit(1);
}

const ramaActual = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
  encoding: 'utf8',
}).trim();

if (!/^[A-Za-z0-9._/-]{1,80}$/.test(ramaActual) || ramaActual.startsWith('-')) {
  console.error(`Nombre de rama no permitido: ${ramaActual}`);
  process.exit(1);
}

if (ramaActual === 'HEAD') {
  console.error('Estás en HEAD desacoplado. Cambia a una rama antes de ejecutar deploy.');
  process.exit(1);
}

// Solo incluye archivos rastreados modificados para evitar subir accidentalmente archivos no rastreados
runGit(['add', '-u']);

// Solo hace commit si hay cambios pendientes en el índice
const cambios = execFileSync('git', ['diff', '--cached', '--name-only'], {
  encoding: 'utf8',
}).trim();

if (cambios) {
  runGit(['commit', '-m', mensaje]);
} else {
  console.log('\nSin cambios rastreados pendientes para commit; sincronizando rama existente...');
}

if (ramaActual === 'master') {
  runGit(['push', 'origin', 'master']);
  console.log('\nListo: cambios desplegados en master.');
} else {
  runGit(['push', 'origin', '--', ramaActual]);
  runGit(['checkout', 'master']);
  runGit(['merge', '--', ramaActual]);
  runGit(['push', 'origin', 'master']);
  runGit(['checkout', ramaActual]);
  console.log(`\nListo: ${ramaActual} fusionada y desplegada en master.`);
}
