// Σάρωση ολόκληρου του ιστορικού για μυστικά, χωρίς εξωτερικά εργαλεία.
import { execFileSync } from 'node:child_process';

const patterns = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'ιδιωτικό κλειδί'],
  [/\bghp_[A-Za-z0-9]{30,}/, 'token GitHub'],
  [/\bgithub_pat_[A-Za-z0-9_]{30,}/, 'token GitHub'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'κλειδί AWS'],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}/, 'token Slack'],
  [/\bAIza[0-9A-Za-z_-]{30,}/, 'κλειδί Google'],
  [/\bsk-[A-Za-z0-9]{20,}/, 'κλειδί API']
];
const skip = /(^|\/)(Cargo\.lock|sbom\.json|ui\/bundle\.js)$/;

const log = execFileSync('git', ['log', '--all', '-p', '--unified=0', '--no-color'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
let file = '';
const hits = [];
for (const line of log.split('\n')) {
  if (line.startsWith('+++ b/')) { file = line.slice(6); continue; }
  if (line.startsWith('+') === false) continue;
  if (skip.test(file)) continue;
  for (const [re, label] of patterns) if (re.test(line)) hits.push(file + ': ' + label);
}
if (hits.length) {
  for (const h of new Set(hits)) console.error('history-scan: ' + h);
  process.exit(1);
}
console.log('history-scan: καθαρό ιστορικό, ' + log.split('\n').length + ' γραμμές');
