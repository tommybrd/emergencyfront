import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {resolve, dirname, relative, extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const args = process.argv.slice(2);
assert(args.length === 0 || (args.length === 1 && args[0] === '--static-only'),
  'Usage : node scripts/check.mjs [--static-only]');
function files(dir) {
  return readdirSync(dir, {withFileTypes: true}).flatMap(e =>
    e.isDirectory() ? files(resolve(dir, e.name)) : [resolve(dir, e.name)]);
}
function localLink(file, value) {
  if (/^(?:https?:|data:|#|mailto:)/.test(value)) return;
  assert(!value.startsWith('/'), `Chemin absolu : ${relative(root, file)}`);
  const target = resolve(dirname(file), value.split(/[?#]/)[0]);
  assert(target === dist || target.startsWith(dist + '/'), `Hors du site : ${value}`);
  assert(existsSync(target), `Ressource manquante : ${relative(root, file)} → ${value}`);
}
for (const file of files(dist)) {
  const extension = extname(file);
  if (!['.js', '.html', '.css', '.json'].includes(extension)) continue;
  const text = readFileSync(file, 'utf8');
  assert(!/appgprj_|\/Users\/|github_pat_[A-Za-z0-9_]{20}|gh[pousr]_[A-Za-z0-9]{30}/.test(text), `Contenu privé : ${relative(root, file)}`);
  if (extension === '.js') {
    const result = spawnSync(process.execPath, ['--check', file], {encoding: 'utf8'});
    assert.equal(result.status, 0, result.stderr);
    for (const [, specifier] of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"]([^'"]+)['"]/g)) {
      if (specifier === 'three') continue;
      if (specifier.startsWith('.')) localLink(file, specifier);
    }
    if (!file.includes('/vendor/')) {
      for (const [, value] of text.matchAll(/(?:new URL|fetch)\(\s*['"]([^'"]+)['"]/g)) localLink(file, value);
    }
  }
  if (extension === '.html') {
    for (const [, value] of text.matchAll(/(?:href|src)="([^"]+)"/g)) localLink(file, value);
  }
}
const reportVersion = readFileSync(resolve(dist, 'debug-report.js'), 'utf8').match(/VERSION=(\d+)/)?.[1];
assert.equal(readFileSync(resolve(dist, 'index.html'), 'utf8').match(/id="loadingVersion">Version (\d+)</)?.[1], reportVersion, 'La version du chargement suit celle du rapport');
const siren = readFileSync(resolve(dist, 'deux-tons.mp3'));
assert(siren.length>1000);
assert(siren.toString('ascii',0,3)==='ID3'||(siren[0]===255&&(siren[1]&224)===224),'Valid MP3 header');
const smurSiren = readFileSync(resolve(dist, 'deux-tons-smur.wav'));
assert(smurSiren.length>1000);
assert.equal(smurSiren.toString('ascii',0,4),'RIFF','Valid SMUR WAV header');
const captainPager=readFileSync(resolve(dist,'bipeur-commandant.wav'));assert.equal(captainPager.toString('ascii',0,4),'RIFF','Valid supplied commander pager WAV');
console.log('PASS syntaxe, ressources relatives, audio et périmètre public');
if (args.includes('--static-only')) process.exit(0);

const tests = ['service-worker','water-surface','station-access','operational-realism','command-vehicle-resume','first-aid','immersion-scenes','patient-health','dispatch-sectors','wheel-motion','volunteer-teams','volunteer-station','render-batching','forest-fire','pump-capacity','operational-depth','dispatch-pacing','signal-options','guard-features','gameplay-evolution','parking-proximity','shift-briefing','ui-input','settings-menu','ideas','tail-lights','vehicle-deadlocks','memory-guard','performance-overlay','station-refill','noria','guard-life','deferred-staff-alert','cis-activity',
  'vehicle-livery', 'immersion-updates', 'station-config', 'means-crew', 'vehicle-care', 'foam', 'scene-geometry', 'volunteer-night',
  'aerial-operations', 'aerial-integration', 'field-controls', 'building-actions', 'road-clearance', 'radio-voice', 'scene-perimeter', 'perimeter-integration', 'incident-aftermath', 'traffic-control', 'tactical-placement','forest-placement', 'reactive-traffic', 'incident-events', 'hose-deployment', 'pump-operator', 'blocked-street', 'hydrant-round-messages', 'road-refill', 'sport-outing', 'street-parking', 'vsav-order', 'specialist-entry', 'vehicle-sounds', 'lance-variable', 'incident-location',
  'incident-catalog', 'reinforcement-alerts', 'catalog-integration',
  'traffic-integration', 'manual-recovery', 'water-supply', 'elevator-rescue', 'rescue-integration', 'water-rescue-integration',
  'nursing-integration', 'smur-ambulance', 'smur-regulation', 'smur-escort', 'smur-post', 'police-post','police-bases', 'police-siren', 'building-alarm', 'park-drive', 'scene-density', 'smur-audio', 'player-roles','agres-posts','vehicle-import','vehicle-models', 'imported-engines', 'agres-control', 'shift-posts', 'walk','ground-height', 'static-batching', 'fleet-views', 'berces', 'hospital-choice', 'captain-pager', 'fleet-layout', 'fire-water', 'audit-regressions',
  'player-profile', 'player-home', 'volunteer-travel', 'next-call', 'ambulance-mission', 'beach-integration', 'call-taking', 'codis-board', 'police-forces', 'police-car', 'vehicle-weight', 'hazard-lamps', 'police-missions', 'lot-now-small', 'lot-now-operations', 'prevention'
];
for (const test of tests) {
  const result = spawnSync(process.execPath, [
    '--no-warnings', '--experimental-loader', './tests/runtime-loader.mjs', `tests/${test}.mjs`
  ], {cwd: root, stdio: 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log(`PASS ${tests.length} scénarios de vérification`);
for (const [test, loader] of [['standalone', null], ['ambulance-mission', './tests/standalone-loader.mjs']]) {
  const args = ['--no-warnings', ...(loader ? ['--experimental-loader', loader] : []), `tests/${test}.mjs`];
  const result = spawnSync(process.execPath, args, {cwd:root, stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log('PASS lancement et mission sanitaire avec les modules du HTML autonome');
