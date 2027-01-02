// Keep npm entry points cross-platform. Spring Boot itself runs entirely on Java.
const { existsSync, readdirSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { spawnSync } = require('node:child_process');
const windows = process.platform === 'win32';
const local = resolve(__dirname, '../.local');
const env = { ...process.env };
const action = process.argv[2];
const args = {
  test: ['test'],
  build: ['package', '-DskipTests'],
  release: ['-Pbundle', 'clean', 'package'],
  dev: ['package', '-DskipTests'],
  start: ['-jar', 'target/new-smile-2.0.0.jar'],
}[action];
if (!args) throw new Error('Unknown server command');

if (windows && !env.JAVA_HOME && existsSync(local)) {
  const jdk = readdirSync(local).find(name => name.startsWith('jdk-21') && existsSync(join(local, name, 'bin/java.exe')));
  if (jdk) env.JAVA_HOME = join(local, jdk);
}
let command;
if (action === 'start') {
  command = env.JAVA_HOME ? join(env.JAVA_HOME, 'bin', windows ? 'java.exe' : 'java') : 'java';
} else if (windows && existsSync(join(local, 'apache-maven-3.9.11/bin/mvn.cmd'))) {
  command = '..\\.local\\apache-maven-3.9.11\\bin\\mvn.cmd';
  args.unshift('-Dmaven.repo.local=../.local/repository');
} else {
  command = windows ? 'mvnw.cmd' : 'sh';
  if (!windows) args.unshift('./mvnw');
}
function run(executable, params) {
  const result = spawnSync(executable, params, { cwd: __dirname, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
if (windows && action !== 'start') {
  run('cmd.exe', ['/d', '/c', command, ...args]);
} else {
  run(command, args);
}
if (action === 'dev') run(process.execPath, ['run.cjs', 'start']);
