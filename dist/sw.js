// Scoped to this deployment so other GitHub Pages projects keep their own cache.
const PREFIX = 'valmont-' + encodeURIComponent(self.registration.scope) + '-';
const CACHE = PREFIX + 'a5958da7a2a38779';
const FILES = ["./", "./.nojekyll", "./aerial-operations.js", "./aerial-visuals.js", "./agres-view.js", "./ambulance-loading.js", "./audio.js", "./automatic-siren.js", "./batching.js", "./beach-layout.js", "./beach-scenery.js", "./berces.js", "./bipeur-commandant.wav", "./bipeur.mp3", "./building-actions.js", "./call-taking.js", "./cis-activity.js", "./city-activity.js", "./city-layout.js", "./city-scenery.js", "./civilian-routing.js", "./codis-board.js", "./command-deployment.js", "./command.js", "./credits.html", "./crew-config.js", "./crew-identity.js", "./crew-insignia.js", "./crew.js", "./data/departures-reference.json", "./day-summary.js", "./debug-report.js", "./defense-sectors.js", "./deferred-staff-alert.js", "./departure-types.js", "./deux-tons-smur.wav", "./deux-tons.mp3", "./dispatch-distance.js", "./dispose.js", "./diver-model.js", "./driver-view.js", "./duster.js", "./dynamic-tube.js", "./effects.js", "./elevator-rescue.js", "./equipment-maneuvers.js", "./escort-convoy.js", "./extrication-visuals.js", "./extrication.js", "./fire-status.js", "./fleet-maintenance.js", "./fleet-sidebar.css", "./fleet-view.js", "./foam-visuals.js", "./foam.js", "./forest-fire.js", "./garage.js", "./group-transport.js", "./guard-campaign.js", "./guard-features.css", "./guard-features.js", "./guard-save.js", "./hospital-choice.js", "./hospital-reception.js", "./hospital-routing.js", "./hydrant-care.js", "./hydraulics.js", "./incident-aftermath.js", "./incident-catalog.js", "./incident-coordination.js", "./incident-events.js", "./incident-evolution.js", "./incident-life.js", "./incident-location.js", "./incident-props.js", "./incident-state.js", "./index.html", "./interior-scene.js", "./lake-supply.js", "./means-assessment.js", "./mission-status.css", "./models.js", "./motifs.html", "./motifs.js", "./nonplayer-recovery.js", "./noria.js", "./nursing.js", "./operational-environment.js", "./operations-room.js", "./operations.js", "./parking.js", "./patient-health.js", "./placement-markers.js", "./player-home-model.js", "./player-home.js", "./player-profile.js", "./player-role.js", "./player-vehicle.js", "./plot-clearance.js", "./police-accident.js", "./police-missions.js", "./police.js", "./prevention.js", "./radio-voice.js", "./reactive-traffic.js", "./real-neighborhood.js", "./reinforcements.js", "./response-visuals.js", "./river-layout.js", "./river-scenery.js", "./road-clearance.js", "./road-sign.js", "./roads.js", "./role-ai.js", "./rotary-beacons.js", "./route3d.js", "./salle-vehicle.js", "./scene-lighting.js", "./scene-perimeter.js", "./scene.js", "./service-signals.js", "./settings-menu.js", "./shift-briefing.js", "./signalling.js", "./sim.js", "./simulation-clock.js", "./sirene-gendarmerie.wav", "./smur-regulation.js", "./sources.html", "./specialists.js", "./staff-status.js", "./static-batching.js", "./station-access.js", "./station-config.js", "./station-exercises.js", "./station-layout.js", "./station-life.js", "./station-live.js", "./station-menu.js", "./station-refill.js", "./station-routing.js", "./station-spaces.js", "./stretcher-crew.js", "./style.css", "./supply-crew.js", "./support-console.js", "./support-vehicles.js", "./surveillance.js", "./tactical-placement.js", "./traffic-control.js", "./traffic-recovery.js", "./trailer-motion.js", "./urban-detail.js", "./vehicle-console.css", "./vehicle-console.js", "./vehicle-livery.js", "./vehicle-spacing.js", "./vendor/LICENSE", "./vendor/OrbitControls.js", "./vendor/three.core.js", "./vendor/three.module.js", "./ventilation.js", "./volunteer-availability.js", "./volunteer-models.js", "./volunteer-station.js", "./volunteer-travel.js", "./vsav-supplies.js", "./walking-patient.js", "./water-models.js", "./water-rescue.js", "./water-supply.js", "./water-surface.js", "./wheel-motion.js"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url => new Request(url, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  // Version Unity (dossier unity/, 28 Mo) : servie directement, jamais copiée dans le cache du jeu.
  if (event.request.url.slice(self.registration.scope.length).startsWith('unity/')) return;
  event.respondWith(fetch(event.request, {cache: 'no-cache'}).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy)).catch(() => {}));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(event.request)) ||
      (event.request.mode === 'navigate' ? await cache.match('./index.html') : null) || Response.error();
  }));
});
