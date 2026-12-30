import {createLightBudget} from './light-budget.js';
import {duePrevention,settlePrevention} from './prevention.js';
import {groupPartner,canGroupTransport,aboard,GROUP_HANDOVER_MINUTES} from './group-transport.js';
import {tickRestock,useKits,kitsStatus} from './vsav-supplies.js';
import {tickAccidentPolice,accidentPoliceStatus,onlookersFactor} from './police-accident.js';
import {dueSurveillance,tickSurveillance,onSite,surveillanceStatus,surveillanceBlocksWork,surveillanceEnd,mayorRequest} from './surveillance.js';
import {dueHydrantRounds,roundMessage,roundFree} from './hydrant-care.js';
import {updateHazardLamps} from './hazard-lamps.js';
import {updateTailLights} from './tail-lights.js';
import {vehicleSoundLevels,trackIgnition,engineDistanceGain,engineRunning} from './vehicle-sounds.js';
import {syncTruckSounds,startDeparture,startIgnition} from './audio.js';
import {createRoadRefill,canRoadRefill,roadRefillStatus} from './road-refill.js';import {createSportOuting,sportStatus,waitsForStadium} from './sport-outing.js';
import {createTimeLapse,lapseView,lapseTarget,LAPSE} from './time-lapse.js';
import {createSpecialists,dueSpecialist,specialtyPending,specialtyStatus,holdVictims,TEAMS} from './specialists.js';
import {POLICE_MISSIONS,FORCE_RANK,policeMissionCall,duePoliceMissions,tickSecurity,securityPending,securityStatus} from './police-missions.js';
import {codisBoard,codisFilterOptions} from './codis-board.js';
import {displayName,revealQualification} from './call-taking.js';
import {diverResponder} from './diver-model.js';
import {createCityActivity} from './city-activity.js';
import {createIncidentLife} from './incident-life.js';
import {updateStationGate,updateGarageDoors,updateGarageWarnings,garagePassageBlocked} from './garage.js';
import {initialHealth,tickPatientHealth,patientHealthPanel,resolvedVictims,transportReady} from './patient-health.js';
import {setHighVisibility} from './crew-insignia.js';
import {updateRoadSign} from './road-sign.js';
import {updateCommandPost} from './command-post.js';
import {distanceLabel} from './dispatch-distance.js';
import {defenseSector,createDefenseSectors} from './defense-sectors.js';
import {installDebug,debugReport,pageErrors} from './debug-report.js';
import {installIdeas} from './ideas-ui.js';
import {installSettings} from './settings-menu.js';
import {supportVehiclePanel,supportAction} from './support-console.js';
import {setInsigniaState,applyEngineInsignia,applyPersonInsignia} from './crew-insignia.js';
import {rollWheels} from './wheel-motion.js';
import {updateWalkers} from './walk-animation.js';
import {updateCrowd,setGround} from './human-model.js';
import {createGroundHeight} from './ground-height.js';
import {volunteerFleet,createVolunteerStation,mobilizeLocalCrew,tickLocalCrew,localStationPanel} from './volunteer-station.js';
import {localShortage,localVolunteersFree} from './volunteer-availability.js';
import {createForestFire} from './forest-fire.js';
import {coordination} from './incident-coordination.js';
import {applyServiceSignals} from './service-signals.js';
import {tickSupportVehicles,animateContainer} from './support-vehicles.js';
import {installGuardFeatures} from './guard-features.js';
import {weatherEffects} from './operational-environment.js';
import {prepareDay,plannedDay,withRandom,withSimulationRandom,planDeparture,earlierUnits} from './guard-campaign.js';
import {departureKinds,missingKinds,matchesKind,motifOf,DEPARTURE_KINDS,DEPARTURE_LABELS,saveDepartureOverride} from './departure-types.js';
import {takeResume,restoreGuard,saveGuard,readGuard,requestResume} from './guard-save.js';
import {beginStationRefill,tickStationRefill,stationRefillStatus,updateStationRefillVisual} from './station-refill.js';
import {createNoria,noriaStatus} from './noria.js';
import {fireResistance,smallFireProgress} from './fire-status.js';
import {createPolice,FORCES as POLICE_FORCES,concoursDelay,policeBeacons,areaForces,policeArea} from './police.js';
import {tickMaintenance} from './fleet-maintenance.js';
import {daySummary} from './day-summary.js';
import {configureCrew} from './crew-config.js';
import {shiftBriefHtml} from './shift-briefing.js';
import {ownEngine,handles,engageRefusal,roleRefusal,playerRuns,playerAtCall,hasRole,roleLabel,rolePicker,loadRole,saveRole,chooseRole,ANY_ENGINE,ANY_SMUR,agresChoices,playerLeads,callLead,manyPosts,markPost,nextPosts,pickedPosts,wirePosts} from './player-role.js';
import {dressedResponder} from './outfits.js';
import {serviceOf,serviceWords,serviceOfId,forceOfId} from './services.js';
import {tickPolicePost,policeOrder,policeReport,BAC_CALL,OPJ_CALL} from './police-post.js';
import {SMUR_WAIT,smurFocus,smurHold,smurReport} from './smur-post.js';
import {agresPanel,agresKit,radioQueue,sceneOrders,refillOrder,agresOutfit,agresPose,agresPhase,agresLabel,cabDoor,engineStopped,BOARD_RANGE,routineRadio} from './agres-view.js';
import {createRoleAI,PLAYER_SCENE_SECONDS} from './role-ai.js';
import {simulationClock,paceOf,adaptSimulationSpeed,vehicleTimeScale} from './simulation-clock.js';
import {nonPlayerStuck} from './nonplayer-recovery.js';
import {nearestRoad} from './roads.js';
import {applyStationComposition} from './station-live.js';
import {createLakeIntake,findLakeSupply} from './lake-supply.js';
import {startVentilation,createVentilation,ventilationBusy} from './ventilation.js';
import {canWalkPatient} from './walking-patient.js';
import {loadComposition,composedFleet} from './station-config.js';
import {openStationMenu} from './station-menu.js';
import {loadVehicleModels,modelFor,modelSettled} from './vehicle-models.js';
import {crewLeader} from './crew-identity.js';
import {FLEET_BASES,onFleetBase,policeFleet,policeStatusText,policeWaiting} from './fleet-view.js';
import {policeView} from './police-layout.js';
import {buildOperationsRoom,operationsRoom} from './operations-room.js';
import {SALLE_VEHICLE,isSalleVehicle,salleSpec,salleModel,buildSalleParking,syncSalle,updateSalleOfficer} from './salle-vehicle.js';
import {referencedObjects,snapshotStatic,batchStatic as batchFixedParts,pruneShadowCasters} from './static-batching.js';
import {reportMeans} from './command.js';
import {initExtrication,tickExtrications,extricationStatus,rescueTruck} from './extrication.js';
import {createExtricationVisuals} from './extrication-visuals.js';
import {initFoam,foamIncident,toggleFoam,tickFoam,decayFoam,foamPower} from './foam.js';
import {createFoamVisuals} from './foam-visuals.js';
import {initElevator,releaseElevator} from './elevator-rescue.js';
import {findHydrantSupply,connectSupply,validateSupply,SUPPLY_REACH} from './water-supply.js';
import {initAerial,initElevatedRescue,tickAerial,transferAerialFlow,requestAerial,aerialBusy,aerialLinked,aerialReturnError,stopAerialFor,aerialStatus,stopAerial} from './aerial-operations.js';
import {createAerialVisuals} from './aerial-visuals.js';
import {formatRadio} from './radio-voice.js';
import {createBuildingActions} from './building-actions.js';
import {createRoadClearance,cleanupPanel} from './road-clearance.js';
import {applyIncidentTemplate,createPatients} from './incident-catalog.js';
import {incidentProps,fireAnchor} from './incident-props.js';
import {disposeObject} from './dispose.js';
import {isTyping} from './typing.js';
import {createWalk,turnTo} from './walk.js';
import {createMemoryGuard} from './memory-guard.js';
import {createPerformanceOverlay} from './performance-overlay.js';
import {trimBaked} from './human-model.js';
import {installSceneLighting,updateSceneLighting,updateMastBeacon,responseHeadlights} from './scene-lighting.js';
import {staffLevel,staffBadge} from './staff-status.js';
import {fireBar} from './fire-status.js';
import {supplyCrew} from './supply-crew.js';
import {locateIncident} from './incident-location.js';
import {updatePenetrationLights,installRotaryBeacons,updateRotaryBeacons,installAmberEffects,updateAmberEffects,installBlueLedEffects,updateBlueLedEffects} from './rotary-beacons.js';
import {tickNursing,tickMedical,tickMedicalTransport,nursingMultiplier} from './nursing.js';
import {createCisActivity} from './cis-activity.js';
import {createDeferredStaffAlert} from './deferred-staff-alert.js';
import {createSmurRegulation,smurNotificationPanel,reportedMedicalEmergency} from './smur-regulation.js';
import {initWaterRescue,tickWaterRescue,waterStatus,waterBusy} from './water-rescue.js';
import {divingTeam,updateDivingTeam} from './water-models.js';
import {chooseRescue,rescueFireFactor,fireMissionComplete} from './incident-events.js';
import {createTrafficControl,inStation} from './traffic-control.js';
import {stationPath,waypointYaw} from './station-routing.js';
import {planCivilian,finishCivilian} from './civilian-routing.js';
import {createOvertaking} from './overtaking.js';
import {createReactiveTraffic} from './reactive-traffic.js';
import {createScenePerimeters} from './scene-perimeter.js';
import {createIncidentAftermath,vehicleRemainsObstacle} from './incident-aftermath.js';
import {placementError,tacticalChoices,tacticalKinds,manualPlacement} from './tactical-placement.js';
import {createPlacementMarkers} from './placement-markers.js';
import {victimCountFor} from './sim.js';
import {recoverySpot,recoveryDue,resetRecovery,canManualRecovery,manualRecoverySpot,MANUAL_RECOVERY_DISTANCE} from './traffic-recovery.js';
import {releaseVolunteerTeam,recallButtonState,volunteerStatus,requestVolunteers,tickVolunteers,cancelVolunteer,volunteerPanel} from './reinforcements.js';
import {givesBilan,samuSent,samuBilan,codisBilan,bilanPatient,vitals} from './vsav-bilan.js';
import {radioGate,initIncident,tickCommand,radio,situationWithMeans,commandPanel,radioPanel,reinforcementPanel,PRIORITIES} from './command.js';
import {captain,dressCaptain,setInterventionHelmet,medicalResponder,dressMedicalResponder,forestResponder} from './models.js';
import {loadProfile,saveProfile,normalizeProfile,playerLabel,escapeHtml,profileForm,PLAYER_VEHICLES,GRADES} from './player-profile.js';
import {playerBasePoint,playerBaseYaw,canChangePlayerVehicle,syncPlayerVehicle,parkedPlayerVehicles} from './player-vehicle.js';
import {PLAYER_HOME,isHomeTime,boardingAtBase,returnPoint,returnYaw,prepareHomeDeparture,beginHomeRoutine,markHomeDeparture,markHomeArrival,personAtCis} from './player-home.js';
import {createPlayerHome} from './player-home-model.js';
import {createVolunteerTravel} from './volunteer-travel.js';
import {clearMove,clearPlacement,queueLeader,footprint,overlaps} from './vehicle-spacing.js';
import {junctions,automaticSiren} from './automatic-siren.js';
import {assignCrew,releaseCrew,recallCrew,dismissCrew,prepareCrew,duty,dutyLabels} from './crew.js';
import {incidentState,incidentBadge} from './incident-state.js';
import {terrainMultiplier,travelMultiplier,vehiclePace} from './roads.js';
import {AMBER_PATTERNS,amberDefault,amberPatternFor} from './signalling.js';
import {vehicleNavigation,vehicleRecoveryKey,vehicleConsole,signalPanel,consoleIcon,incidentVehicleActions,lancePopup} from './vehicle-console.js';
import {districts} from './city-layout.js';
import {responseVisuals,pumpInUse} from './response-visuals.js';
import {FETCH_FROM} from './ambulance-loading.js';
import {roads,hospitalPoint,block} from './roads.js';
import {HOSPITAL_ENTRY,hospitalArrival,hospitalDeparture} from './hospital-routing.js';
import {BERCES,initBerce,loadBerceForCall,restockBerce,showBerce} from './berces.js';
import {HOSPITALS,CHU_EXIT,CHU_TRIP_MINUTES,destinationFor,patientNeed,orientationPanel} from './hospital-choice.js';
import {tickEquipment,equipmentBusy,equipmentStatus,waterMinutes,initWater,setNozzle,tickWater,stow,setLanceFlow,setLanceJet,setLanceOpen,setLancePosition,lanceMoveError,lanceAt,setFireProtection,nozzleCount} from './hydraulics.js';
import {stationLife} from './station-life.js';
import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {neighborhood,cityDensity} from './real-neighborhood.js';
import {addAmbulanceDoors,addPenetrationLights,vehicle,person,cylinder,box,mat} from './models.js';
import {streetRoute,smoothRoute,snap,remainingRouteDistance} from './route3d.js';
import {joinsAhead,followPoint,pathLength,escortSpacing,followedPace,escortDepartureReady,escortPace,escortTravelAllowance} from './escort-convoy.js';
import {createShift,tickShift,nextCallTime,bringCallForward,nextCallBlocked,continueShift,fleet,medicalSupportFleet,SHIFT,time} from './sim.js';
import {createIncidentFx} from './effects.js';
import {batchStatic} from './batching.js';
import {accessCapable,accessOpener,fireCapable,canEngage,capability,engagementError} from './operations.js';
import {reserveParking,parkingExit,streetFurniture} from './parking.js';
import {parkPhase,parkError,driveStep,parkedAt,kerbSlot,plantedObstacles} from './park-drive.js';
import {buildingAlarmGain} from './building-alarm.js';
import {sound,toggleSound,testPager,testCaptainPager,setVolume,isSoundOn,getVolume,stopPager,stopCaptainPager,testTwoTone,stopSiren,syncSiren,syncPoliceSiren,syncBuildingAlarm,sirenDistanceGain,sirenViewGain,sirenOnce,holdSiren,activateAudio,radioVoice,sirenScheduleScale,syncAmbience} from './audio.js';
window.addEventListener('pointerdown',()=>activateAudio().catch(()=>{}),{once:true});window.addEventListener('keydown',()=>activateAudio().catch(()=>{}),{once:true});
let pressedControl=null;
window.addEventListener('pointerdown',ev=>{pressedControl=ev.target.closest?.('button')||null;},true);
window.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' ')pressedControl=ev.target.closest?.('button')||null;},true);
const releasePressedControl=()=>{setTimeout(()=>{pressedControl=null;},0);};
window.addEventListener('pointerup',releasePressedControl,true);window.addEventListener('keyup',releasePressedControl,true);
window.addEventListener('pointercancel',()=>{pressedControl=null;},true);window.addEventListener('blur',()=>{pressedControl=null;});
const markupCache=new WeakMap();function setMarkup(el,content){if(pressedControl&&el.contains?.(pressedControl))return;if(markupCache.get(el)!==content){const open=[...(el.querySelectorAll?.('details[data-crew][open]')||[])].map(d=>d.dataset.crew);el.innerHTML=content;for(const d of el.querySelectorAll?.('details[data-crew]')||[])if(open.includes(d.dataset.crew))d.open=true;markupCache.set(el,content);}}
let extraFeatures=null;
const resumeGuard=takeResume();
const $=id=>document.getElementById(id),state=createShift(),world=new T.Scene();world.matrixAutoUpdate=false;setInsigniaState(state);
state.playerProfile=loadProfile();if(!resumeGuard)prepareDay(state,plannedDay());
world.background=new T.Color('#acbfbc');world.fog=new T.Fog('#acbfbc',390,1000);
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('loading').innerHTML='<h2>La vue 3D ne peut pas démarrer</h2><p>Activez l’accélération graphique du navigateur puis rechargez cette page.</p>';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.outputColorSpace=T.SRGBColorSpace;$('scene').appendChild(renderer.domElement);
const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.3,1400);camera.position.set(-20,64,164);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(-68,0,88);controls.enableDamping=true;controls.dampingFactor=.065;controls.minDistance=18;controls.maxDistance=700;controls.minPolarAngle=.15;controls.maxPolarAngle=Math.PI*.46;controls.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.ROTATE};controls.touches={ONE:T.TOUCH.PAN,TWO:T.TOUCH.DOLLY_ROTATE};
let timeLapse=null;const hemi=new T.HemisphereLight('#e7eee0','#666d54',2);world.add(hemi);const sun=new T.DirectionalLight('#fff0d3',3.2);sun.position.set(-65,115,50);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-145;sun.shadow.camera.right=145;sun.shadow.camera.top=145;sun.shadow.camera.bottom=-145;sun.shadow.camera.near=1;sun.shadow.camera.far=350;sun.shadow.normalBias=.12;sun.shadow.bias=-.00025;world.add(sun);
state.citySeed??=resumeGuard?.citySeed??Math.floor(Math.random()*4294967296);
const defenseOverlay=createDefenseSectors(world);
const southFleet=composedFleet(volunteerFleet,loadComposition(volunteerFleet),fleet);
await loadVehicleModels([...(resumeGuard?.specs||composedFleet(fleet,loadComposition(fleet))),...southFleet,{kind:'VLCG'},{force:'PN'},{force:'GN'},...medicalSupportFleet]);
const district=withRandom(state.citySeed,()=>neighborhood(world)),savedSpecs=resumeGuard?.specs||null,engineSpecs=savedSpecs?[...savedSpecs,...medicalSupportFleet.filter(s=>!savedSpecs.some(e=>e.id===s.id)),...southFleet.filter(s=>!savedSpecs.some(e=>e.home.join(':')===s.home.join(':')))]:[...composedFleet(fleet,loadComposition(fleet)),...medicalSupportFleet,...southFleet],engines=[...engineSpecs.filter(spec=>spec.kind!=='VLCS'),salleSpec()].map(spec=>{const model=spec.kind==='VLCS'?salleModel(world):vehicle(world,spec.kind,undefined,{...spec,commandVehicle:spec.kind==='VLCG'?(spec.commandVehicle||state.playerProfile.vehicle):undefined});model.visible=spec.localVolunteer||!spec.mutualAid;model.position.set(spec.home[0],.2,spec.home[1]);model.rotation.y=spec.baseYaw??(spec.external?Math.PI:0);return{...spec,commandVehicle:spec.kind==='VLCG'?model.userData.playerVehicle:undefined,model,status:'ready',crew:0,call:null,path:null,segment:1,progress:0,workStarted:0,beacons:false};});
for(const building of district.buildings)batchStatic(building);
batchStatic(district.root,[...district.doors.map(d=>d.root),district.gate.root,...district.buildings,district.beach.visitors,district.beach.water.root,...district.roofs,...district.lamps,...district.citizens.map(c=>c.model),...district.traffic.map(c=>c.model),...district.hydrants]);
engines.forEach(e=>{installRotaryBeacons(e.model);installBlueLedEffects(e.model);installAmberEffects(e.model);addPenetrationLights(e.model);addAmbulanceDoors(e.model);installSceneLighting(world,e);});
const localStation=createVolunteerStation(world);
updateGarageDoors(district.doors,engines,0);localStation.updateDoors(engines,0);
const homeLife=createPlayerHome(world);
const incidentLife=createIncidentLife(world),cityActivity=createCityActivity(world);
const lakeIntake=createLakeIntake(world);
const ventilation=createVentilation(world,engines,(c,s,m)=>radio(c,state.minute,s,m,log));
const divingTeams=new Map();
const forestFire=createForestFire(world);
engines.forEach(initWater);engines.filter(e=>e.kind==='SAMU').forEach(e=>applyServiceSignals(e.model,'samu'));engines.forEach(initFoam);engines.forEach(e=>{initBerce(e);showBerce(e.model,e.berce);});const foamVisuals=createFoamVisuals(world),extricationVisuals=createExtricationVisuals(world);engines.forEach(initAerial);const aerialVisuals=createAerialVisuals(world,engines);const updateSupplyCrew=supplyCrew(world,engines);const life=stationLife(world),responseFx=responseVisuals(world,engines),fireEffects=new Map();
// A resumed mission keeps its saved physical vehicle; a pending choice waits for CIS return.
applyPlayerProfile(resumeGuard?{...state.playerProfile,vehicle:engines.find(e=>e.kind==='VLCG').model.userData.playerVehicle}:state.playerProfile,false);
const raycaster=new T.Raycaster(),pointer=new T.Vector2(),ground=new T.Plane(new T.Vector3(0,1,0),-.3);const pendingUnits=new Set(),cameraKeys=new Set();let incidentPanelOpen=false;
let vehiclePanelOpen=false;
let lancePopupAt=null,lanceMove=null,lancePopupHtml='';
// Abandon d'une mission bloquée : corbeille dans l'en-tête, deuxième clic sous 4 s pour confirmer.
let abandonArmed=null;
const trashIcon='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
function abandonButton(c){const armed=abandonArmed?.id===c.id&&performance.now()<abandonArmed.until,label=armed?'Confirmer l’abandon : les engins rentrent, la mission ne compte pas comme réussie':'Abandonner la mission (deux clics)';return `<button data-abandon-incident class="abandonIncident ${armed?'armed':''}" aria-pressed="${armed}" aria-label="${label}" title="${label}">${trashIcon}${armed?'<span>Confirmer</span>':''}</button>`;}
// Jauge d'eau des engins à citerne dans le bandeau des moyens.
function fleetWater(e){if(!(e.capacity>0))return '';const percent=Math.max(0,Math.min(100,Math.round((e.water??e.capacity)/e.capacity*100)));return `<span class="fleetWater ${percent<10?'critical':percent<30?'low':''}" role="meter" aria-label="Eau ${percent} %" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" title="Eau · ${Math.round(e.water??e.capacity).toLocaleString('fr-FR')} / ${e.capacity.toLocaleString('fr-FR')} L" style="--water:${percent}%"></span>`;}
const LOADING_MIN_MS=2200;
let fleetBase=null,selectedPolice=null,garageView=true,selectedCall=1,follow=false,moveMode=false,nightOverride=null,lastNight=null,lastUI=0,lastShadow=-Infinity,shadowFrame=0,last=performance.now(),elapsed=0,toastTimer,routeLine=null;
const markers=new Map(),victims=new Map(),hazards=new Map();
const placementMarkers=createPlacementMarkers(world);let tacticalOpen=null,tacticalOptions=[];
// Le bandeau du haut ne répète plus la radio (choix du joueur) : il répond seulement à un geste refusé ou à confirmer.
let activeBanner=null,answering=false;for(const name of['click','keydown'])document.addEventListener?.(name,()=>{answering=true;setTimeout(()=>{answering=false;},0);},true);
const captainPagerQueue=[];let activeCaptainPage=null;
export function captainProblem(message){return /effectif (?:critique|réduit|insuffisant)|non armé|maintenance|panne|citerne vide|alimentation interrompue/i.test(message);}
// Une tournée de contrôle garde ses engins mobilisables : son équipage compte dans l'effectif disponible.
// Les équipiers partis en mission non urgente (visite, surveillance), sur place comme au retour, restent mobilisables : ils comptent comme disponibles.
const standbyStaff=()=>state.freeStaff+engines.filter(e=>e.onPrevention&&e.crew&&['enroute','scene','positioning','returning'].includes(e.status)).reduce((n,e)=>n+e.crew,0);
const staffAlerts=createDeferredStaffAlert({deliver:alert=>{if(standbyStaff()>alert.maxStaff)return;const message=alert.message.replace(/\d+ équipiers disponibles/,`${standbyStaff()} équipiers disponibles`);log(message,true,true);}});
// Chef d'agrès : les messages de statut de son engin (départ, SLL, transport…) attendent qu'il les transmette.
const AGRES_STATUSES=[[/prend le départ/,'Départ','Parti, en route sur les lieux.'],[/arrivé sur les lieux/,'Sur les lieux','Sur les lieux.'],[/arrivé au CH/,'Arrivé au CH','Arrivé au CH, transmission au service.'],[/vers le CH|transport vers/,'Transport CH','Transport vers le CH.'],[/disponible sur route/,'Disponible','Disponible sur route.'],[/— retour au (?:CH|Centre hospitalier)/,'Disponible, retour CH','Disponible, retour à l’hôpital.'],[/— Retour CIS\./,'Disponible, retour CIS','Disponible, retour au CIS.'],[/rentré au CIS/,'Rentré au CIS','Rentré au CIS, disponible.']];
function log(message,notify=false,deferred=false){message=roundMessage(message,engines,state.calls);if(message==null)return;if(state.role==='agres'&&state.playerEngine&&!state.statusSending&&message.startsWith(state.playerEngine+' ')){const status=AGRES_STATUSES.find(([pattern])=>pattern.test(message));const own=status&&myEngine();if(own){own.pendingStatus={label:status[1],text:status[2],callId:own.call??own.lastCall??null};return;}}if(notify&&(state.role==='agres'||state.role==='salle')&&/effectif (?:critique|réduit|insuffisant)|non armé/i.test(message))notify=false;if(notify&&!deferred&&/effectif (?:critique|réduit|insuffisant)|non armé/i.test(message)){staffAlerts.queue({message,maxStaff:/équipiers disponibles/.test(message)?standbyStaff()<=3?3:6:standbyStaff()});return;}const explicit=message.match(/(?:n°\s*|intervention\s+)(\d+)/i),unit=engines.find(e=>message.startsWith(e.id+' ')),callId=explicit?Number(explicit[1]):unit?.call||unit?.lastCall,entry={at:state.minute,message:unit&&callId&&/prend le départ|vers le CH|arrivé au CH|rentré au CIS|disponible sur route/i.test(message)?'Radio · '+formatRadio(callId,unit.id,message.slice(unit.id.length).replace(/^\s*[—–-]?\s*/,'')):message,urgent:notify,callId};message=entry.message;state.logs.push(entry);if(state.logs.length>180)state.logs.shift();const c=state.calls.find(c=>c.id===callId);if(c){c.events??=[];c.events.push(entry);if(c.events.length>60)c.events.shift();}if(timeLapse?.running()&&(state.role==='agres'||!notify))return;{if(notify&&answering&&!message.startsWith('Radio'))bannerNow(message);if(!extraFeatures||extraFeatures.radioAllowed(callId,notify&&message.startsWith('Radio')))if(!radioVoice.enqueue(message,notify&&message.startsWith('Radio'))&&!state.statusSending&&message.startsWith('Radio'))airUntil=Date.now()+Math.min(5000,1200+message.length*30);sound('radio');}if(notify&&captainProblem(message)&&state.role!=='salle'&&(state.role!=='agres'||!!state.playerEngine&&message.includes(state.playerEngine)))pageCaptain('ALERTE CASERNE',/effectif (?:critique|réduit|insuffisant)|non armé/i.test(message)?'Manque de personnel':'Anomalie opérationnelle',message,callId,true);}

const trackingIcon='<svg class="trackingIcon" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s6-6.2 6-11A6 6 0 0 0 4 7c0 4.8 6 11 6 11Z"/><circle cx="10" cy="7" r="2"/></svg>';
// Suivi de caméra : la patrouille du joueur tant qu'elle est affichée, sinon l'engin choisi.
function followed(){const own=state.role==='agres'?myEngine():null;return own?.kind==='POLICE'&&selectedPolice===own.id?own:selected();}
function selected(){return engines.find(e=>e.id===state.selected);}
function selectIncident(id){closePlacement();vehiclePanelOpen=false;incidentPanelOpen=true;selectedCall=id;pendingUnits.clear();const c=callNow();if(c){setGarage(false);follow=false;$('follow').classList.remove('active');const target=new T.Vector3(c.target[0],0,c.target[1]);controls.target.copy(target);camera.position.copy(target).add(new T.Vector3(35,48,58));}renderUI();}
function callNow(){return state.calls.find(c=>c.id===selectedCall&&(c.status!=='closed'||c.deceasedCount));}
// Places SMUR au pied de l'hôpital : vues du nord, sinon le toit les cache.
const atHomePlace=e=>Math.hypot(e.model.position.x-e.home[0],e.model.position.z-e.home[1])<4,atSmurBase=e=>e.kind==='SAMU'&&atHomePlace(e);
function selectEngine(e){if(!e)return;if(e.kind==='POLICE'){closePlacement();setGarage(false);follow=true;$('follow').classList.add('active');controls.target.copy(e.model.position);camera.position.copy(e.model.position).add(new T.Vector3(15,23,21));openPoliceUnit(e);return;}selectedPolice=null;closePlacement();vehiclePanelOpen=true;incidentPanelOpen=false;state.selected=e.id;setGarage(false);follow=true;$('follow').classList.add('active');controls.target.copy(e.model.position);camera.position.copy(e.model.position).add(atSmurBase(e)?new T.Vector3(13,15,-24):new T.Vector3(22,27,32));engines.forEach(x=>x.model.userData.ring.visible=false);renderUI();showRoute(e);}
function showRoute(e){if(routeLine){world.remove(routeLine);routeLine.geometry.dispose();routeLine.material.dispose();routeLine=null;}if(!e.path)return;const points=e.path.map(p=>new T.Vector3(p[0],.37,p[1]));routeLine=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineDashedMaterial({color:'#e1ce93',dashSize:1.1,gapSize:.7,transparent:true,opacity:.65}));routeLine.computeLineDistances();world.add(routeLine);}
const sirenJunctions=junctions(roads),trafficControl=createTrafficControl(sirenJunctions,roads);
const volunteerTravel=createVolunteerTravel(world,state,{vehicles:allVehicles,advance:advanceTraffic,release:v=>trafficControl.release(v)});
const aftermath=createIncidentAftermath(world);
const perimeters=createScenePerimeters(world,{engines,vehicles:allVehicles,release:v=>trafficControl.release(v)});
const buildingActions=createBuildingActions(world,{engines,emit:(c,sender,message)=>radio(c,state.minute,sender,message,log)});
const roadClearance=createRoadClearance(world,{engines,vehicles:allVehicles,advance:advanceVehicle,release:v=>trafficControl.release(v),emit:(c,sender,message)=>radio(c,state.minute,sender,message,log),perimeter:id=>perimeters.records.get(id)});
const reactiveTraffic=createReactiveTraffic({vehicles:allVehicles,engines,crossings:sirenJunctions,release:v=>trafficControl.release(v),hydrants:district.hydrants,pedestrians:district.citizens,permitted:p=>!perimeters.blockedPoint(p,2)});
function advanceTraffic(v,dt){return reactiveTraffic.advance(v,dt,advanceVehicle);}
const noria=createNoria(world,{engines,hydrants:district.hydrants,obstacles:vehicleObstacles,travel:setRoute,emit:log});
const sportOuting=createSportOuting({state,engines,obstacles:vehicleObstacles,travel:(e,parking)=>{setRoute(e,parking.entry,'moving');e.beacons=false;},home:startReturn,settle:e=>{trafficControl.release(e);const home=playerBasePoint(e);Object.assign(e,{path:null,segment:1,parking:null,sceneParking:null,status:'ready',beacons:false,controlWaiting:null,trafficWaiting:false,boarding:[]});resetRecovery(e);e.model.position.set(home[0],.2,home[1]);e.model.rotation.y=playerBaseYaw(e);},emit:(message,urgent)=>log(message,urgent),kept:()=>state.role==='agres'?engines.filter(e=>e.id===state.playerEngine||state.agresPosts?.includes(e.id)):[]});
const roadRefill=createRoadRefill({engines,hydrants:district.hydrants,obstacles:vehicleObstacles,travel:(e,parking)=>{setRoute(e,parking.entry,'moving');e.beacons=false;},home:startReturn,emit:message=>log(message)});
const salleRoom=buildOperationsRoom(world)&&operationsRoom();buildSalleParking(world);
const police=createPolice(world,{advance:advanceVehicle,actors:allVehicles,release:v=>trafficControl.release(v),player:()=>state.role==='agres'?state.playerEngine:null,posts:()=>manyPosts(state)?playerFree()?postUnits().filter(e=>e.kind==='POLICE'):[]:null,accepts:policePostAccepts,onPlayerCall:(v,c)=>{takePost(v);log(`Centre 17 · ${v.id} envoyé sur l’intervention n°${c.id} : ${displayName(c)}.`,true);agresPaged(v,c);openAlert(v);renderUI();},onPlayerScene:v=>{log(`${v.id} arrivé sur les lieux.`);renderUI();},onPlayerBlocks:v=>log(`${v.id} gêne le passage d’un engin : déplacez la voiture.`,true),driving:()=>!!agresDrive,crewed:v=>state.role==='agres'&&(state.playerEngine===v.id||!!manyPosts(state)?.includes(v.id))});
const overtaking=createOvertaking({vehicles:()=>allVehicles()});
const specialists=createSpecialists(world,{advance:advanceVehicle,actors:allVehicles,release:v=>trafficControl.release(v)});
function roadVehicles(){return [...district.traffic,...volunteerTravel.vehicles()];}
function allVehicles(){return [...engines,...specialists.units.filter(v=>!v.retired&&v.model.visible!==false),...police.units,...parkedPlayerVehicles(engines.find(e=>e.kind==='VLCG')),...roadVehicles(),...roadClearance.vehicles(),...[...hazards.values()].map(vehicleRemainsObstacle).filter(Boolean),...aftermath.obstacles()];}
function setRoute(e,target,status){
 e.escortJoinSegment=null;e.escortTurn=null;e.escortAssembling=false;e.zoneLighting=false;delete e.engineManual;if(e.zoneLightRig){e.zoneLightRig.extension=0;updateSceneLighting(e,0);}if(!(e.status==='departing'&&trafficControl.stationGranted(e)))trafficControl.release(e);e.controlWaiting=null;e.ladderDeployed=false;e.amber=null;e.siren=false;e.sirenCut=false;
 if(status!=='moving')delete e.refillRun;if(['enroute','positioning'].includes(status)&&e.parking)target=e.parking.entry;
 const start=[e.model.position.x,e.model.position.z];
 // Nouvel ordre avant d'avoir quitté sa place : la manœuvre de sortie en cours est conservée, sinon l'engin pivoterait sur place contre ses voisins.
 const from=p=>Math.hypot(start[0]-p[0],start[1]-p[1]),leaving=e.path&&e.leaving&&from(e.leaving.target)<Math.hypot(e.leaving.exit[0]-e.leaving.target[0],e.leaving.exit[1]-e.leaving.target[1])-.5?e.leaving:null;
 const departure=e.sceneParking&&from(e.sceneParking.target)<3?{...e.sceneParking,...parkingExit(e.model,e.sceneParking,vehicleObstacles().filter(o=>o.visible!==false))}:leaving;
 const roadStart=departure?departure.exit:start;
 const startYaw=departure?.yaw??(!inStation(...start)&&nearestRoad(start).distance<4.6?e.model.rotation.y:undefined);
 if(status==='transport'&&e.destination==='chu'&&!e.escortVehicle){
  e.path=stationPath(e,roadStart,CHU_EXIT,status,streetRoute,{startYaw});
 }else if(status==='transport'){
  const goal=e.destination==='chu'&&e.escortVehicle?CHU_EXIT:HOSPITAL_ENTRY;
  let approach=stationPath(e,roadStart,goal,status,streetRoute,{startYaw});
  const partner=escorting(e)&&engines.find(v=>v.id===e.escortVehicle);
  if(partner?.path&&e.escortLeadStart){
   // Rejoindre la route du VSAV avant de mener le convoi : les places sur
   // intervention peuvent déboucher sur deux rues différentes.
   let distance=0,previous=[partner.model.position.x,partner.model.position.z],join=-1;
   for(let i=partner.segment;i<partner.path.length;i++){const p=partner.path[i];distance+=Math.hypot(p[0]-previous[0],p[1]-previous[1]);previous=p;if(distance>=18&&nearestRoad(p).distance<4.6){join=i;break;}}
   const end=partner.path.findIndex((p,i)=>i>=join&&Math.hypot(p[0]-goal[0],p[1]-goal[1])<.1);
   if(join>=0&&end>join){const point=partner.path[join],joining=stationPath(e,roadStart,point,status,streetRoute,{startYaw}),next=partner.path[join+1]||goal;
    // Détour trop long, ou arrivée face au VSAV : la voiture ne prend pas la tête, le VSAV part et elle le suit.
    if(joinsAhead(joining,point,next,distance)){e.escortJoinSegment=joining.length-1;approach=[...joining,...partner.path.slice(join+1,end+1)];}
    else{Object.assign(e,{escortLeadStart:null,escortJoinSegment:null,escortAssembling:false,escortFollows:true});if(partner.escortLead===e.id)partner.escortLead=null;
     // Elle laisse passer le VSAV, puis fait demi-tour s'il le faut et prend la même route que lui, au lieu de partir de son côté.
     const merge=followPoint(partner.path,partner.segment,roadStart),along=merge>=0&&end>merge?stationPath(e,roadStart,partner.path[merge],status,streetRoute):null;
     if(along&&pathLength(along)<70){approach=[...along,...partner.path.slice(merge+1,end+1)];e.escortTurn=1;}}}
  }
  const arrival=goal===CHU_EXIT?[goal]:e.kind==='SAMU'&&e.escortVehicle?[HOSPITAL_ENTRY,[369,-96],[375,-102],[375,-152],e.home]:e.kind==='VLI'?[HOSPITAL_ENTRY,[369,-96],[375,-102],[383,-110],[383,-141]]:hospitalArrival(e.medicalTransport?0:engines.filter(v=>v.kind==='VSAV').indexOf(e));e.path=[...approach,...arrival.slice(1)];
 }else if(e.external&&e.kind==='SAMU'&&status==='returning'){
  if(e.hospitalAway){e.hospitalAway=false;e.model.visible=true;e.model.position.set(CHU_EXIT[0],.2,CHU_EXIT[1]);e.path=[...stationPath(e,CHU_EXIT,HOSPITAL_ENTRY,status,streetRoute),...smoothRoute([HOSPITAL_ENTRY,[369,-96],[375,-102],[375,-152],e.home]).slice(1)];}
  else if(e.status==='hospital')e.path=smoothRoute([start,[375,-152],e.home]);
  else{const approach=stationPath(e,roadStart,HOSPITAL_ENTRY,status,streetRoute,{startYaw}),arrival=smoothRoute([HOSPITAL_ENTRY,[369,-96],[375,-102],[375,-152],e.home]);e.path=[...approach,...arrival.slice(1)];}
 }else if(e.external&&e.kind==='SAMU'&&['ready','departing'].includes(e.status)&&status==='enroute'){
  const hospitalExit=hospitalDeparture(start);e.path=[...hospitalExit,...stationPath(e,HOSPITAL_ENTRY,target,status,streetRoute).slice(1)];
 }else if(e.status==='hospital'&&e.hospitalAway){
  e.hospitalAway=false;e.model.visible=true;e.model.position.set(CHU_EXIT[0],.2,CHU_EXIT[1]);e.path=stationPath(e,CHU_EXIT,target,status,streetRoute);
 }else if(e.status==='hospital'){
  e.path=[...hospitalDeparture(start),...stationPath(e,HOSPITAL_ENTRY,target,status,streetRoute).slice(1)];
 }else e.path=stationPath(e,roadStart,target,status,streetRoute,{startYaw,endYaw:['enroute','positioning'].includes(status)||e.refillRun||e.outing&&status==='moving'?e.parking?.yaw:undefined});
 if(departure){e.path=[...smoothRoute([start,...(departure.through?[departure.through]:[]),departure.exit]),...e.path.slice(1)];e.maneuver={center:departure.target.slice(),radius:18};}else e.maneuver=null;
 e.sceneParking=null;e.leaving=departure;
 if((['enroute','positioning'].includes(status)||e.refillRun||e.outing&&status==='moving')&&e.parking){const end=e.path.pop();e.path.push(...smoothRoute([end,...(e.parking.via?[e.parking.via]:[]),e.parking.approach,e.parking.target]).slice(0));}
 markHomeDeparture(state,e);e.segment=1;e.status=status;e.beacons=status!=='returning'&&!(['enroute','positioning'].includes(status)&&state.calls.find(c=>c.id===e.call)?.prevention);resetRecovery(e);if(e===selected())showRoute(e);
}
function arm(e){if(e.localVolunteer){mobilizeLocalCrew(e,state.minute);return true;}if(e.external){e.crew=e.size;return true;}if(e.crew)return true;if(e.dedicated)return assignCrew(state,e);if(state.freeStaff<e.size){log(`${e.id} non armé — effectif insuffisant. Déclenchez les astreintes ou attendez un retour.`,true);return false;}assignCrew(state,e);return true;}
// Chef de salle et « tout gérer moi-même » engagent le SAMU eux-mêmes ; chef de caserne et chef d'agrès n'y touchent pas.
// state.regulatedSmur rend la main à la régulation médicale seule (tests de régulation).
const smurDirect=()=>!state.regulatedSmur&&(state.role==='salle'||!hasRole(state));
function engageUnits(ids=[...pendingUnits]){const refused=engageRefusal(state,ids.map(id=>engines.find(e=>e.id===id)).filter(Boolean));if(refused){log(refused,true);return refused;}if(smurDirect()){const c=callNow();if(c&&ids.some(id=>engines.find(e=>e.id===id)?.kind==='SAMU'))c.smurCalled=true;}else if(ids.some(id=>engines.find(e=>e.id===id)?.kind==='SAMU')){const error='Le SMUR décide de son engagement. Utilisez « Notifier SMUR ».';log(error,true);return error;}return dispatchUnits(ids,callNow());}
const cisActivity=createCisActivity({state,engines});
const smurRegulation=createSmurRegulation({state,engines,dispatch:(unit,c)=>dispatchUnits([unit.id],c),release:unit=>returnEngine(unit,true),emit:(c,sender,message)=>radio(c,state.minute,sender,message,log)});
const roleAI=createRoleAI({state,engines,hydrants:district.hydrants,dispatch:(ids,c)=>dispatchUnits(ids,c),toggleHydrant:e=>toggleHydrant(e),toggleNoria:(e,c)=>noria.toggle(e,c),requestAerial:(e,c,mode)=>requestAerial(e,c,mode,engines,(sender,message)=>radio(c,state.minute,sender,message,log)),chooseRescue:(c,choice)=>chooseRescue(c,choice,engines,state.minute,(sender,message,urgent)=>radio(c,state.minute,sender,message,log,urgent)),notifySmur:c=>smurRegulation.notify(c),police,specialists,announce:(c,sender,message)=>radio(c,state.minute,sender,message,log)});
function notifySmur(c=callNow(),unitId=null){const error=smurDirect()?smurRegulation.engage(c,unitId):smurRegulation.notify(c);if(error)log(error,true);renderUI();return error;}
// Chef d'agrès : le deux-tons de son engin est à lui seul, aucun déclenchement automatique.
// Coupée au bouton, la sirène automatique reste muette jusqu'au départ suivant.
function autoSiren(e,traffic,crossings){return e.sirenCut||state.role==='agres'&&e.id===state.playerEngine?false:automaticSiren(e,traffic,crossings);}
const patrolSiren=v=>v.status==='enroute'&&policeBeacons(v)&&!v.sirenCut;
function toggleSiren(e,auto){if(e.siren||auto){e.siren=false;e.sirenHeld=false;e.sirenCut=true;}else{e.siren=true;e.beacons=true;e.sirenCut=false;}}
const REINFORCE_KINDS=['VSAV','SMUR','FPT','EPA','VSR','CCF','VTU','VLCG','POLICE'];
// Hors de la ville, la gendarmerie remplace la police.
const reinforceLabel=(k,c)=>k==='SMUR'?'SMUR (régulation médicale)':k==='POLICE'?(policeArea(c)==='rural'?'Gendarmerie':'Police'):k==='FPT'?'FPT ou FPTL':DEPARTURE_LABELS[k]||k;
// Le VLCG sur les lieux commande : les renforts passent par lui, plus par le chef d'agrès.
function vlcgLeads(e,c){const lead=callLead(c,engines);return lead?.kind==='VLCG'&&lead.id!==e?.id;}
function openReinforcementRequest(){const c=callNow();if(!c||state.role!=='agres')return;modal(`<span class="eyebrow">RENFORTS</span><h2>Demander des renforts · I${String(c.id).padStart(2,'0')}</h2><p>Le CODIS déclenche l’engin demandé s’il est disponible.</p><div class="reinforceChoices">${REINFORCE_KINDS.map(k=>`<button data-reinforce-kind="${k}">${escapeHtml(reinforceLabel(k,c))}</button>`).join('')}</div><div class="actions"><button data-close>Annuler</button></div>`);
 $('modalContent').querySelectorAll('[data-reinforce-kind]').forEach(b=>b.onclick=()=>{$('modal').close();requestReinforcement(b.dataset.reinforceKind,c);});
}
export function requestReinforcement(kind,c){
 const sender=state.playerEngine||'Chef d’agrès';
 if(kind==='SMUR'){c.playerReinforced=true;playerRadio(c,sender,'Demande de SMUR à la régulation médicale.');notifySmur(c);return;}
 if(kind==='POLICE'){
  const result=police.request(state,c,policeArea(c)==='rural'?'GN':'PN');
  if(result.error)log(result.error,true);else{c.playerReinforced=true;playerRadio(c,sender,`Demande de concours : ${reinforceLabel(kind,c)}.`);radio(c,state.minute,'CODIS',result.message,log);}
  renderUI();return;
 }
 // Demande expresse du chef d'agrès : ce type d'engin est accepté quelle que soit l'intervention.
 if(!c.askedKinds?.includes(kind))(c.askedKinds??=[]).push(kind);
 const plan=planDeparture(c,engines,state,[kind]);c.playerReinforced=true;
 if(!plan.ids.length)(c.playerRequests??=[]).push(kind);
 playerRadio(c,sender,`Demande de renfort : ${kind}.`);
 if(!plan.ids.length)log(`Renfort ${kind} en attente au CODIS : aucun engin armé pour le moment, rappel des personnels en cours.`,true);
 else if(!dispatchUnits(plan.ids,c))radio(c,state.minute,'CODIS',`Renfort ${plan.ids.join(', ')} engagé.`,log);
 renderUI();
}
// Chef d'agrès : tout message radio de son engin attend qu'il le transmette depuis la tablette.
function playerRadio(c,sender,text,urgent=false){state.statusSending=true;try{return radio(c,state.minute,sender,text,log,urgent);}finally{state.statusSending=false;}}
// Chef d'agrès référent : le premier bilan est le sien, transmis depuis sa radio.
radioGate.playerBilan=c=>state.role==='agres'&&!!state.playerEngine&&engines.some(e=>e.id===state.playerEngine&&e.call===c.id)&&playerLeads(state,c,engines);
radioGate.hold=(c,sender,message,urgent)=>{if(c.hydrantRound)return true;if(state.role!=='agres'||state.statusSending||!state.playerEngine||!(sender===state.playerEngine||sender==='Chef d’agrès'&&playerLeads(state,c,engines)))return false;const own=myEngine();if(!own)return false;if(routineRadio(message)){log(`${own.id} — ${message}`);return true;}(own.pendingRadio??=[]).push({callId:c.id,message,urgent});if(own.pendingRadio.length>6)own.pendingRadio.shift();return true;};
// Chef d'agrès d'un VSAV : brancard et départ vers le CH attendent sa décision.
// Le chargement suit tout seul (choix du joueur) ; les porteurs vont chercher le brancard entre FETCH_FROM et .5 (ambulance-loading.js).
const VSAV_GATES=[[FETCH_FROM,'stretcher','Brancard','Prendre le brancard et installer la victime'],[.995,'depart','Départ vers le CH','Partir vers le CH']];
function vsavGate(e,patient){if(state.role!=='agres'||e.id!==state.playerEngine||e.kind!=='VSAV'||e.firstAid||patient.transportRequired===false||e.patientWalking)return null;return VSAV_GATES.find(([at,key])=>!e.vsavSteps?.[key]&&e.patientProgress>=at)||null;}
// Plusieurs piquets : unités correspondantes ; les patrouilles BAC et gendarmerie sont créées au besoin.
function postUnits(){return (manyPosts(state)||[]).map((id,i)=>{if(serviceOfId(id)!=='police')return engines.find(e=>e.id===id);const unit=police.units.find(v=>v.id===id&&!v.retired)||police.standing(forceOfId(id));state.agresPosts[i]=unit.id;return unit;}).filter(Boolean);}
// Le joueur est libre tant que son engin n'est ni engagé ni sur le chemin du retour.
function playerFree(){const own=myEngine();return !own||roundFree(own)||own.call==null&&(own.kind==='POLICE'||own.status==='ready');}
// En mélange avec des pompiers, la police ne prend au joueur ni les feux ni deux accidents de suite.
function policePostAccepts(v,c){
 if(!manyPosts(state))return true;if(c.forPost)return c.forPost===v.id;
 const units=postUnits();return !!c.security||!units.some(e=>serviceOf(e)==='pompiers')||c.type==='AVP'&&serviceOf(nextPosts(state,units)[0])!=='pompiers';
}
// Le joueur passe sur ce piquet : à bord de la patrouille, au CIS ou à l'hôpital selon l'engin.
function takePost(e){
 if(!manyPosts(state))return;markPost(state,e.id);if(e.kind==='SAMU')state.lastSmur=e.id;if(state.playerEngine===e.id)return;
 state.playerEngine=e.id;
 if(e.kind==='POLICE'){agresRides(e);return;}
 state.agresAboard=null;agresBoarding=false;agresWalkTo=null;
 const p=agresAvatar?.position;if(!p||!agresPlaced||Math.hypot(p.x-e.model.position.x,p.z-e.model.position.z)>60){agresSpawn=e.kind==='SAMU'?null:agresPose(null,null,0).point;agresPlaced=false;}
}
// Appel réservé à un autre piquet du joueur : cet engin ne le prend que si le piquet réservé, faute d'équipage, ne part pas avec lui.
// Le SMUR et la police sont engagés plus tard, par leur propre centre : leur réservation tient.
function reservedElsewhere(e,c,units){if(!c?.forPost||c.forPost===e.id)return false;const wanted=engines.find(x=>x.id===c.forPost);return !wanted||serviceOf(wanted)!=='pompiers'||units.includes(wanted)||wanted.call===c.id;}
function agresOwn(e,c,units=[e]){if(manyPosts(state)){if(e.id!==state.playerEngine){if(!state.agresPosts.includes(e.id)||reservedElsewhere(e,c,units)||!playerFree()||!e.wasAtStation&&!(e.external&&atHomePlace(e)))return false;}takePost(e);return true;}if(e.kind==='SAMU'&&state.agresChoice===ANY_SMUR){const own=myEngine();if(own!==e&&own?.status!=='ready')return false;state.playerEngine=e.id;state.lastSmur=e.id;return true;}if(e.id===state.playerEngine)return true;if(state.agresChoice===ANY_ENGINE&&!state.playerEngine&&!e.fromStadium&&agresChoices(engines).includes(e)){state.playerEngine=e.id;return true;}return false;}
function dispatchUnits(ids,c){const units=ids.map(id=>engines.find(e=>e.id===id)).filter(Boolean),there=new Map(onSite(c,units).map(e=>[e,e.parking]));const error=state.ended?'La garde est terminée.':engagementError(units,c,state.freeStaff,state.roster)||localShortage(units,engines,state.minute,state.citySeed);if(error){log(error,true);return error;}let stationDeparture=false;const sport=new Map(units.filter(e=>e.outing).map(e=>[e,sportOuting.leave(e)]));for(const e of units){e.fromStadium=sport.has(e)&&!sport.get(e).boarding;if(e.refillRun){roadRefill.cancel(e);e.status='returning';}const role=capability(e,c),yardMoving=e.status==='yardMoving',routinePreparation=e.status==='departing'&&(e.commuteDestination||e.yardRoutine||sport.get(e)?.boarding);const retasked=e.status==='returning',fromPrevention=e.onPrevention&&e.call!=null&&e.call!==c.id;if(fromPrevention&&e.status==='scene'){stow(e);e.workActive=false;}const leftRound=!!e.onRound&&!c.hydrantRound&&e.status!=='ready';e.onPrevention=!!(c.prevention||c.surveillance);e.onRound=!!c.hydrantRound;e.hazards=false;e.headlightsOn=null;arm(e);e.parking=reserveParking(e,c,engines,vehicleObstacles());e.tacticalPlacement=null;e.call=c.id;e.lastCall=c.id;e.sceneSince=undefined;e.patientAssigned=false;e.patientProgress=0;e.nursingPatient=null;e.support=role==='firstAid';e.roadRescue=role==='roadRescue';e.command=role==='nursing'||role==='supply'||role==='command'||role==='aerial'||role==='medical'||e.roadRescue;e.workActive=false;e.wasAtHome=e.kind==='VLCG'&&e.atResidence&&(e.status==='ready'||!!routinePreparation);e.wasAtStation=!yardMoving&&!e.atResidence&&!e.external&&(e.status==='ready'||!!routinePreparation&&e.wasAtStation);e.commuteDestination=null;e.returnTo=null;stationDeparture||=e.kind!=='VLCG'&&(e.wasAtStation||e.wasAtHome||e.localVolunteer);e.alertAt=state.minute;e.departAt=state.minute+(e.external?(e.mobilization??1):e.wasAtHome?prepareHomeDeparture(state,e):e.wasAtStation?prepareCrew(state,e,Math.random,engines):sport.get(e)?.delay||0);{const loading=loadBerceForCall(e,c);if(loading){e.departAt+=loading;showBerce(e.model,e.berce);log(`${e.id} — chargement de la ${BERCES[e.berce].label.toLowerCase()} avant le départ.`);}}e.retasked=retasked;e.yardRoutine=null;e.status='departing';e.path=null;e.beacons=!c.prevention&&(!!e.beacons||fromPrevention||!e.wasAtStation&&!e.wasAtHome&&!e.external);log(`${e.id} engagé sur l’intervention n°${c.id}. ${e.kind==='SAMU'?'Décision de la régulation médicale.':e.support?'Premiers secours en attendant le VSAV.':e.wasAtHome?'Sélectif au domicile · réveil et préparation.':e.wasAtStation?(c.prevention?'Sélectif non urgent · mission de prévention.':'Sélectif déclenché.'):e.mutualAid?`Mobilisation au ${e.base} : ${Math.ceil(e.mobilization)} min avant trajet.`:'Réengagement depuis sa position sur route.'}`,true);if(state.role==='agres'){if(e.onRound){if(e.id===state.playerEngine)agresRides(e);}else if(agresOwn(e,c,units)){if(leftRound)agresRides(e);agresPaged(e,c);openAlert(e);}}else if(state.role==='salle'){if(isSalleVehicle(e))pageCaptain('DÉPART VL CODIS',`I${String(c.id).padStart(2,'0')} · ${c.name}`,`${c.address} · Chef de salle déclenché`,c.id,true);}else if(e.kind==='VLCG')pageCaptain('DÉPART VLCG',`I${String(c.id).padStart(2,'0')} · ${c.name}`,`${c.address} · Commandant déclenché`,c.id,true);if(retasked)radio(c,state.minute,'Centre → '+e.id,`Nouveau départ, ${c.name}, ${c.address||'adresse transmise'}. Rejoignez les lieux.`,log);}c.status='active';
 // Déjà sur place : ni départ ni trajet, l'engin garde sa place et l'équipage commence.
 for(const [e,parking]of there){Object.assign(e,{parking,status:'enroute',departAt:state.minute});c.firstDeparture??=state.minute;arrive(e);}if(!units.every(e=>e.kind==='SAMU')){staffAlerts.postpone();pendingUnits.clear();moveMode=false;follow=false;$('follow').classList.remove('active');}if(stationDeparture&&!c.hydrantRound&&state.role!=='agres')sound(c.prevention?'routine':'selective');renderUI();return null;}
function respond(){return engageUnits([selected().id]);}
const ESCORT_STUCK=12;
// Secondes pendant lesquelles l'engin attend, à l'arrêt, une voiture de tête elle-même immobile.
function escortStuck(e,lead,dt,held){
 const p=lead.model.position,at=e.leadAnchor;
 if(!at||!held||Math.hypot(p.x-at[0],p.z-at[1])>=1){e.leadAnchor=[p.x,p.z];e.leadHeld=0;}
 e.leadHeld+=dt;if(e.leadHeld<=ESCORT_STUCK)return false;
 e.leadAnchor=null;e.leadHeld=0;return true;
}
// Dans un virage serré, la voiture de tête revient vers l'engin escorté : il lui laisse la place de tourner.
function escortGap(e,lead){const yaw=e.model.rotation.y,dx=lead.model.position.x-e.model.position.x,dz=lead.model.position.z-e.model.position.z;return Math.cos(lead.model.rotation.y-yaw)<.85&&dx*Math.sin(yaw)+dz*Math.cos(yaw)>0?9:6.75;}
const escorting=e=>['VLI','SAMU'].includes(e.kind)&&!!e.escortVehicle,HOSPITAL_LABEL=d=>d==='chu'?'CHU':'CH';
function startReturn(e){e.escortLead=null;if(aerialBusy(e)||aerialLinked(e,engines))return;if(e.external){if(atHomePlace(e)&&e.status!=='scene'){cancelPreparation(e);e.crew=0;log(`${e.id} — départ annulé, équipe de nouveau disponible au ${e.base||'CH'}.`);return;}stow(e);e.call=null;e.siren=false;e.parking=null;setRoute(e,e.home,'returning');log(`${e.id} — retour au ${e.base||'CH'}.`);return;}stow(e);e.siren=false;e.sirenHeld=false;e.parking=null;e.returnTo=e.kind==='VLCG'?(e.commuteDestination||(isHomeTime(state.minute)?'home':'cis')):'cis';e.commuteDestination=null;setRoute(e,returnPoint(e),'returning');log(`${e.id} — ${e.returnTo==='home'?'Retour domicile':'Retour CIS'}.`);}
function prepareOnSite(e){stopAerialFor(e,engines);e.zoneLighting=false;if(e.external){startReturn(e);return;}e.status='reconditioning';e.path=null;e.beacons=true;stow(e);e.readyAt=state.minute+6;log(`${e.id} — remise en condition sur les lieux avant remise à disposition.`);}
function cancelPreparation(e){trafficControl.release(e);e.controlWaiting=null;e.call=null;e.path=null;e.status='ready';e.beacons=false;e.siren=false;e.commuteDestination=null;e.boarding=[];releaseCrew(state,e);stow(e);syncPlayerVehicle(e,state.playerProfile);}
function orderReturnToCis(e){
 if(e.kind==='SAMU')return;
 const c=state.calls.find(c=>c.id===e.call);returnEngine(e);
 if(c&&e.call!==c.id)radio(c,state.minute,'Centre → '+e.id,'Concours inutile, vous pouvez rejoindre le centre.',log);
}
function returnEngine(e,automatic=false){if(isSalleVehicle(e)&&e.status==='departing'){cancelPreparation(e);e.crew=0;state.salleCall=null;log(`${e.id} — départ annulé, chef de salle de retour en salle.`);renderUI();return;}if(e.yardRoutine){e.yardRoutine=null;e.nextYardMoveAt=state.minute+90;}if(e.kind==='SAMU'&&!automatic){if(smurDirect()){const error=smurRegulation.disengage(e);if(error)log(error,true);renderUI();return;}log('Le retour du SMUR est géré par son équipe médicale.',true);return;}if(e.longSupplyTarget){log(`${e.id} — rangez la longue alimentation avant le retour.`,true);return;}if(escorting(e)){log(`${e.id} — escorte sanitaire en cours jusqu’au ${HOSPITAL_LABEL(e.destination)}.`,true);return;}if(e.ventilationCrew){log(`${e.id} — ventilation en cours, attendez le rangement du matériel.`,true);return;}const aerialError=aerialReturnError(e);if(aerialError){log(aerialError,true);return;}const waterCall=state.calls.find(c=>c.id===e.call);if(waterBusy(waterCall,e)){log(`${e.id} — sauvetage nautique en cours, retour possible après débarquement de la victime.`,true);return;}if(['refilling','maintenance','ready','hospital','transport','reconditioning','doctorTransit','awaitingEscortDeparture'].includes(e.status))return;const onScene=e.status==='scene',old=state.calls.find(c=>c.id===e.call);if(old?.patients){const patient=old.patients.find(p=>p.assignedTo===e.id&&!p.evacuated&&!p.deceased);if(patient)patient.assignedTo=null;}e.call=null;e.patientAssigned=false;e.patientProgress=0;e.support=false;e.command=false;if(old&&old.status!=='closed'){const left=engines.filter(x=>x.call===old.id);old.stabilized=left.some(x=>x.support&&x.status==='scene');old.status=left.length?'active':'waiting';}if(boardingAtBase(e)){cancelPreparation(e);log(`${e.id} — départ annulé, équipage de nouveau disponible ${e.atResidence?'au domicile':'au CIS'}.`);}else if(onScene)prepareOnSite(e);else startReturn(e);renderUI();}
function onCall(c,restoring=false,seeded=false){
 if(!restoring&&!seeded&&state.dayPlan)return withRandom(c.seed||state.dayPlan.seed+c.id*7919,()=>onCall(c,false,true));
 if(!restoring){
 if(c.callBack)log(`Rappel du requérant, appel n°${c.phoneId} : la situation nécessite finalement des secours.`,true);
 applyIncidentTemplate(c);
 if(c.inspection)c.fireConfirmed=null;
 initIncident(c);
 if(['SUAP','AVP'].includes(c.type)){c.victimCount??=victimCountFor(c);c.victimsKnown=false;c.evacuated=0;c.patients??=createPatients(c);}
 const choices=roads.filter(r=>!r.name.includes('(simulation)')&&Math.hypot(r.a[0]-r.b[0],r.a[1]-r.b[1])>20&&(c.requires==='CCF'?r.trail:c.setting==='express'||c.name.includes('voie rapide')?r.express:!r.express&&!r.trail&&r.zone!=='forest'));
 const r=choices[Math.floor(Math.random()*choices.length)];
 c.target=[(r.a[0]+r.b[0])/2,(r.a[1]+r.b[1])/2];c.address=r.name;
 locateIncident(c);initElevator(c);initElevatedRescue(c);initWaterRescue(c);initExtrication(c);
 c.reportedVictimCount=c.victimCount||0;c.reportedMedicalEmergency=reportedMedicalEmergency(c);


 }
 if(c.type==='INC'){const {anchor,scale}=fireAnchor(c),effect=createIncidentFx(world,anchor,scale,c.requires==='CCF'||['forest','vegetation'].includes(c.scene));effect.setActive(!c.inspection);fireEffects.set(c.id,effect);}
 if(!incidentPanelOpen||!callNow())selectedCall=c.id;
 if(!restoring){extraFeatures?.onNewCall(c);if(!c.handover){if(state.role!=='agres')sound('printer');log(`18 / 112 — ${c.name}, ${c.address}.`,true);}}
 const marker=new T.Mesh(new T.CylinderGeometry(1.5,1.5,.12,32),new T.MeshBasicMaterial({color:c.type==='INC'?'#ef9754':'#7ed4df',transparent:true,opacity:.65}));
 marker.position.set(c.target[0],(c.site?.height||0)+.5,c.target[1]);world.add(marker);markers.set(c.id,marker);
 if(['AVP','OD','INC'].includes(c.type))hazards.set(c.id,incidentProps(world,c));
 if(c.type==='SUAP'||c.type==='AVP'){const victim=person(world,c.actionPoint?.[0]??c.target[0]+6,c.actionPoint?.[1]??c.target[1]-6,'#976857');victim.rotation.x=-Math.PI/2;victim.position.y=.24;victims.set(c.id,{model:victim,responders:[]});}
 renderUI();
}
function updateNauticalVisuals(seconds=0){for(const c of state.calls){if(!c.nautical)continue;let team=divingTeams.get(c.id);if(c.status==='closed'){if(team){disposeObject(team);divingTeams.delete(c.id);}continue;}if(!team){team=divingTeam(world);divingTeams.set(c.id,team);}const engine=engines.find(e=>e.id===c.nautical.unitId);team.userData.divers.forEach((diver,i)=>applyEngineInsignia(diver,engine,i));updateDivingTeam(c,team,victims.get(c.id)?.model,seconds);}}
function updateElevatorVictims(){
 for(const c of state.calls){if(!c.elevator?.released||!c.victimCount||c.status==='closed'||victims.has(c.id))continue;
  const p=c.actionPoint||c.target,model=person(world,p[0],p[1],'#976857');model.rotation.x=-Math.PI/2;model.position.y=.24;victims.set(c.id,{model,responders:[]});
 }
}
function updateRescueVictims(){for(const c of state.calls){if(!c.complication||c.status==='closed')continue;const patient=c.patients.find(p=>p.fromComplication);let record=victims.get(c.id);if(!record){const site=block.buildings.slice().sort((a,b)=>Math.hypot(a.x-c.fireTarget[0],a.z-c.fireTarget[1])-Math.hypot(b.x-c.fireTarget[0],b.z-c.fireTarget[1]))[0],upper=new T.Vector3(c.site?.kind==='building'?c.actionPoint[0]:site?.x??c.fireTarget[0],Math.min(3.7,(c.site?.height??(site?.levels||2)*3)-2),c.site?.kind==='building'?c.actionPoint[1]:site?site.z+site.d/2+.6:c.fireTarget[1]+4),lower=new T.Vector3(c.target[0]+4,0,c.target[1]-5);record={model:person(world,0,0,'#ba835c'),responders:[],upper,lower};victims.set(c.id,record);}const ambulance=engines.find(e=>e.id===patient?.assignedTo);record.model.visible=!patient?.evacuated&&!patient?.deceased&&!(ambulance?.patientProgress>.75);record.model.position.copy(record.upper).lerp(record.lower,c.complication.progress);record.model.children[4].rotation.x=c.complication.progress===0?-2.25+Math.sin(elapsed*3)*.2:0;}}
function arrive(e){trafficControl.release(e);e.controlWaiting=null;e.reversing=false;e.path=null;e.beacons=false;if(e.status==='yardMoving'){cisActivity.arrive(e);return;}if(e.status==='returning'){e.hazards=false;e.headlightsOn=null;e.status=e.external&&e.doctorAway?'doctorTransit':'ready';const refilling=beginStationRefill(e);e.foamReserve=e.foamCapacity;restockBerce(e);e.foamOn=false;e.foamFlow=0;const destination=returnPoint(e);e.model.position.set(destination[0],.2,destination[1]);e.model.rotation.y=returnYaw(e);if(!refilling)releaseCrew(state,e);markHomeArrival(state,e);if(e.kind==='VLCG')e.nextYardMoveAt=state.minute+60;e.siren=false;e.sirenHeld=false;e.amber=false;e.call=null;syncPlayerVehicle(e,state.playerProfile);log(refilling?`${e.id} — plein de la citerne au CIS.`:e.external?`${e.id} au ${e.base||'CH'} — disponible.`:e.atResidence?'Chef de centre à domicile — repos, VLCG garée devant la maison et disponible.':`${e.id} rentré au CIS — disponible en remise.`);return;}if(e.status==='moving'&&e.outing){e.status='idle';e.sceneParking=e.parking;e.model.position.set(e.parking.target[0],.2,e.parking.target[1]);e.model.rotation.y=e.parking.yaw;sportOuting.arrive(e);return;}if(e.status==='moving'&&e.refillRun){e.status='idle';e.sceneParking=e.parking;return;}if(e.status==='moving'){e.status='idle';log(`${e.id} disponible sur route.`);return;}const c=state.calls.find(c=>c.id===e.call);if(!c||c.status==='closed'){if(e.kind==='SAMU')startReturn(e);else returnEngine(e);return;}const repositioned=e.status==='positioning';e.status='scene';e.sceneSince??=state.minute;e.beacons=!c.prevention;e.siren=false;e.maneuver=null;e.sceneParking=e.parking;if(e.parking){e.model.position.set(e.parking.target[0],.2,e.parking.target[1]);e.model.rotation.y=e.parking.yaw;}if(e.resumeNoria){const resume=e.resumeNoria===c.id;e.resumeNoria=null;if(resume){const error=noria.toggle(e,c);if(error)log(error,true);}}if(e.noria)return;if(repositioned){radio(c,state.minute,e.id,'Position atteinte : '+e.tacticalPlacement+'.',log);if(e===selected())showRoute(e);return;}if(e.roadRescue){c.roadSecured=true;log(`${e.id} — sécurisation du secours routier en appui du VSAV.`,true);}if(!(state.role==='agres'&&e.id===state.playerEngine))radio(c,state.minute,e.kind==='VLCG'?playerLabel(state.playerProfile):e.id,'Sur les lieux.',log);c.firstArrival??=state.minute;if(!e.command||e.roadRescue)c.firstUsefulArrival??=state.minute;e.workStarted=state.minute;e.workActive=false;log(`${e.id} arrivé sur les lieux. ${c.accessClosed&&accessCapable(e)?'Concours pour l’ouverture de l’accès.':e.support?'Premiers secours engagés, en attente du VSAV.':c.type==='INC'?(c.inspection?'Levée de doute en cours.':'Reconnaissance en cours. Préparez les lances et l’alimentation.'):c.type==='OD'?'Reconnaissance et dégagement en cours.':'Prise en charge de la victime.'}`,true);if(e.support)c.stabilized=!engines.some(x=>x.call===c.id&&x.kind==='VSAV'&&x.status==='scene');if(e.kind==='VSAV')c.stabilized=false;if(c.type!=='INC'&&!e.command)e.workActive=true;
 if(e===selected())showRoute(e);}
function vehicleObstacles(){return allVehicles().filter(v=>v.model?.visible!==false).map(v=>v.model);}
// Police et équipes spécialisées : allure d'urgence vers l'intervention, gyrophares allumés.
const serviceUrgent=e=>e.kind==='POLICE'?e.call!=null&&e.status!=='returning'&&policeBeacons(e):e.kind==='SPECIALIST'&&e.status==='enroute';
function advanceVehicle(e,dt){
 if(e.path&&(['enroute','transport','returning','patrol'].includes(e.status)||e.refillRun)&&agresHolds(e)){e.controlWaiting=`Attente du ${serviceWords(e).chief} à bord`;return false;}
 if(e.controlWaiting?.includes('à bord'))e.controlWaiting=null;
 if(garagePassageBlocked([...district.doors,...localStation.doors],e)){e.controlWaiting='Ouverture de la porte du garage';return false;}
 if(district.gate.progress<.95&&e.path&&!e.external&&Math.abs(e.model.position.x+70)<9&&Math.abs(e.model.position.z-103)<(e.model.userData.length||6)/2+2){e.controlWaiting='Ouverture du portail';return false;}
 if(e.model.userData.roadSign?.progress>0){e.roadSignDeployed=false;return false;}
 if(!e.path)return false;
 const heldBefore=e.escortWaiting;e.escortWaiting=false;const escort=escorting(e)?engines.find(v=>v.id===e.escortVehicle):null;
 if(escorting(e)&&e.escortLeadStart&&escort?.path){
  if(e.escortJoinSegment!=null){if(e.segment>e.escortJoinSegment){e.escortLeadStart=null;e.escortJoinSegment=null;e.escortAssembling=true;}}
  else if(escortDepartureReady(e,escort))e.escortLeadStart=null;
 }
 if(e.escortTurn){const {distance,ahead}=escort?.status==='transport'?escortSpacing(e,escort):{distance:99,ahead:0};if(distance>=9&&ahead<0||distance>=40||(e.escortTurn+=dt)>40)e.escortTurn=null;else{trafficControl.release(e);e.controlWaiting='Escorte · laisse passer le VSAV';return false;}}
 if(e.escortAssembling&&escort&&e.model.position.distanceTo(escort.model.position)<11.5)e.escortAssembling=false;
 const follower=e.status==='transport'&&e.kind==='VSAV'&&engines.find(v=>v.escortVehicle===e.id&&v.status==='transport'&&v.path&&!v.escortPending&&!v.escortLeadStart&&!v.escortAssembling);
 const escortSpeed=follower?followedPace(e,follower):escort?.status==='transport'&&!e.escortLeadStart&&!e.escortFollows?escortPace(e,escort):1;
 if(escortSpeed===0){e.escortWaiting=true;trafficControl.release(e);e.controlWaiting='Escorte · attend le VSAV';return false;}
 let lead=e.escortLead&&engines.find(v=>v.id===e.escortLead);
 // Voiture de tête coincée derrière l'engin escorté : il passe devant et elle le suit, au lieu de s'attendre l'un l'autre.
 if(e.status==='transport'&&lead?.status==='transport'&&!lead.escortPending&&escortStuck(e,lead,dt,heldBefore)){Object.assign(lead,{escortLeadStart:null,escortJoinSegment:null,escortAssembling:false,escortFollows:true});e.escortLead=null;lead=null;}
 if(e.status==='transport'&&lead?.status==='transport'&&(lead.escortPending||lead.escortLeadStart||e.model.position.distanceTo(lead.model.position)<escortGap(e,lead))){e.escortWaiting=true;trafficControl.release(e);e.controlWaiting='Escorte · départ groupé';return false;}
 const actors=allVehicles(),obstacles=actors.filter(v=>!(e.escortLeadStart&&v===escort)).map(v=>v.model),civil=e.status==='traffic',response=!e.service&&!e.personal&&!civil,baseSpeed=e.service?(serviceUrgent(e)?8.5:5.5):e.personal?(e.travelSpeed||5):civil?(e.yielding?3:e.road.express?16:5):e.status==='yardMoving'?2:e.status==='positioning'?4:7.5*vehiclePace(e)*travelMultiplier(e),speed=baseSpeed*(response?terrainMultiplier([e.model.position.x,e.model.position.z],e):1);const weatherSpeed=state.campaign?weatherEffects(state.conditions).travel:1;
 let remaining=Math.min(dt*speed*weatherSpeed*vehicleTimeScale(state)*escortSpeed,escort?.status==='transport'&&!e.escortLeadStart&&!e.escortFollows?escortTravelAllowance(e,escort):Infinity);e.trafficWaiting=false;e.controlWaiting=null;
 {const wait=overtaking.check(e,dt);if(wait){e.controlWaiting=wait;return false;}}
 while(remaining>0&&e.segment<e.path.length){
  const p=e.path[e.segment],dx=p[0]-e.model.position.x,dz=p[1]-e.model.position.z,d=Math.hypot(dx,dz);
  if(d<.07){e.segment++;continue;}
  const reversing=p.gear===-1,step=Math.min(d,remaining,.5),x=e.model.position.x+dx/d*step,z=e.model.position.z+dz/d*step,yaw=waypointYaw(e.path,e.segment,dx,dz);
  const wait=perimeters.reason(e,x,z,yaw)||trafficControl.reason(e,x,z);if(wait){e.controlWaiting=wait;return false;}
  if(!reversing&&queueLeader(e,actors,dx,dz,yaw)){e.controlWaiting='Distance de sécurité';return false;}
  if(!clearMove(e.model,x,z,yaw,obstacles)){const leader=actors.find(o=>o!==e&&o.path&&o.controlWaiting&&Math.cos(o.model.rotation.y-yaw)>.7&&Math.hypot(o.model.position.x-x,o.model.position.z-z)<14&&(o.model.position.x-x)*dx+(o.model.position.z-z)*dz>0);if(leader)e.controlWaiting='File de circulation';else e.trafficWaiting=true;return false;}
  e.model.position.x=x;e.model.position.z=z;e.model.rotation.y=yaw;if(e.maneuver&&Math.hypot(x-e.maneuver.center[0],z-e.maneuver.center[1])>e.maneuver.radius+8)e.maneuver=null;e.reversing=reversing;
  rollWheels(e.model,reversing?-step:step);
  remaining-=step;if(step>=d)e.segment++;
 }return e.segment>=e.path.length;
}
function moveEngine(e,dt){if(!advanceVehicle(e,dt))return;const p=e.status==='returning'?returnPoint(e):e.parking?.target,yaw=e.status==='returning'?returnYaw(e):e.parking?.yaw;if(p&&!clearMove(e.model,p[0],p[1],yaw,vehicleObstacles())){e.trafficWaiting=true;return;}arrive(e);}
function releaseIncidentUnits(c){
 for(const unit of engines.filter(x=>x.call===c.id&&!['transport','hospital'].includes(x.status))){
  unit.call=null;unit.support=false;
  if(boardingAtBase(unit))cancelPreparation(unit);else if(unit.status==='scene')prepareOnSite(unit);else startReturn(unit);
 }
}
function finishCall(c,e){
 if(c.status==='closed')return;
 // A PS extinguishes the fire before becoming the transporting ambulance.
 if(e.firstAid&&c.type==='INC'&&c.progress>=1&&!c.fireContained){finishCall(c,{id:e.id,kind:'FPT'});return;}
 if(e.firstAid&&c.victimCount&&e.status==='scene'&&(equipmentBusy(e)||Object.values(e.nozzles||{}).some(Boolean)||e.hydrant||(e.patientProgress||0)<1))return;
 if(c.victimCount&&(e.kind==='VSAV'||e.medicalTransport)&&e.status==='scene'){
  const patient=c.patients?.find(p=>p.assignedTo===e.id&&!p.evacuated&&!p.deceased);
  if(!patient)return;
  if(!transportReady(patient)){patient.healthState='Soins sur place · transport à 80 / 100';e.patientProgress=1;return;}
  patient.evacuated=true;patient.releasedOnSite=patient.transportRequired===false;
  const partner=groupPartner(c,patient,e);if(partner){partner.assignedTo=e.id;partner.evacuated=true;partner.releasedOnSite=false;partner.transportStartedAt=state.minute;c.evacuated++;}
  useKits(e,partner?2:1,message=>log(message,true));
  e.patientAssigned=false;e.patientProgress=0;c.evacuated++;
  if(c.type!=='INC')c.progress=resolvedVictims(c)/c.victimCount;
  if(patient.releasedOnSite){log(`${e.id} — relevage et bilan terminés, maintien à domicile après régulation.`,true);}
  else{
   patient.transportStartedAt=state.minute;e.parking=null;
   e.destination=destinationFor(c,[patient,...(partner?[partner]:[])]);for(const p of [patient,partner].filter(Boolean))p.destination=e.destination;
   setRoute(e,e.destination==='chu'?CHU_EXIT:[hospitalPoint[0],hospitalPoint[1]+engines.filter(x=>x.kind==='VSAV').indexOf(e)*11],'transport');
   log(`${e.id} — ${partner?'deux victimes légères':'une victime'} à bord, départ vers le ${HOSPITALS[e.destination].label}${e.destination==='chu'?' par la rocade Nord':''}.`,true);
   // SMUR sur les lieux : il escorte le VSAV dans tous les cas (CH ou CHU, quelle que soit la gravité), sauf s'il soigne encore une autre victime.
   const onboard=[patient,partner].filter(Boolean),smur=e.kind==='VSAV'?engines.find(v=>v.kind==='SAMU'&&v.call===c.id&&v.status==='scene'&&!v.escortVehicle&&!c.patients?.some(p=>!onboard.includes(p)&&!p.evacuated&&!p.deceased&&(p.assignedTo===v.id||p.medicalUnit===v.id))):null;
   if(smur){smur.escortVehicle=e.id;smur.escortPending=true;smur.escortFollows=false;smur.status='transport';smur.path=null;smur.parking=null;smur.destination=e.destination;e.escortLead=smur.id;radio(c,state.minute,smur.id,`Escortons ${e.id} vers le ${HOSPITAL_LABEL(e.destination)}.`,log);}
   const nurse=!smur&&patient.severe&&!e.medicalTransport&&e.destination!=='chu'?engines.find(v=>v.kind==='VLI'&&v.call===c.id&&v.status==='scene'&&(!patient.nursingUnit||patient.nursingUnit===v.id)):null;
   if(nurse){nurse.escortVehicle=e.id;nurse.escortPending=true;nurse.escortFollows=false;nurse.status='transport';nurse.path=null;nurse.nursingPatient=null;e.escortLead=nurse.id;radio(c,state.minute,nurse.id,`Escortons ${e.id} vers le CH.`,log);}
  }
  if(resolvedVictims(c)<c.victimCount){log(`Intervention n°${c.id} : ${c.victimCount-resolvedVictims(c)} victime(s) encore sur place.`,true);return;}
 }
 if(c.type==='INC'){
  if(c.progress>=1&&!c.fireContained){
   c.fireContained=true;startVentilation(c);
   for(const unit of engines.filter(x=>x.call===c.id)){if(unit.capacity){stow(unit);unit.workActive=false;}if(unit.aerial)stopAerial(unit);}
   fireEffects.get(c.id)?.dispose();fireEffects.delete(c.id);
   radio(c,state.minute,e.id,(c.inspection&&c.fireConfirmed===false?'Levée de doute terminée : absence d’incendie.':'Foyer éteint.')+(fireMissionComplete(c)?'':' Mise en sécurité et prise en charge à terminer.'),log);
  }
  if(!fireMissionComplete(c))return;
 }
 if(c.elevator){if(releaseElevator(c))radio(c,state.minute,e.id,c.victimCount?'Personne dégagée de l’ascenseur. Relais VSAV nécessaire.':'Occupants libérés, sans blessé.',log);if(!c.elevator.released)return;}
 if(c.victimCount&&resolvedVictims(c)<c.victimCount)return;

 c.siteCompletedAt??=state.minute;
 if(!c.policeFalseAlarm)roadClearance.request(c,hazards.get(c.id),state.minute);
 releaseIncidentUnits(c);
 // Evacuated means aboard the VSAV, not handed over to the hospital yet.
 if(c.patients?.some(p=>p.evacuated&&!p.releasedOnSite&&p.deliveredAt==null)){
  if(c.status!=='transport')log(`Intervention n°${c.id} — opérations sur place terminées, transport et remise au CH en cours.`);
  c.status='transport';return;
 }
 c.closedAt=state.minute;c.status='closed';c.progress=1;if(!c.deceasedCount)state.completed++;

 fireEffects.get(c.id)?.dispose();fireEffects.delete(c.id);
 const marker=markers.get(c.id);if(marker){world.remove(marker);marker.geometry.dispose();marker.material.dispose();markers.delete(c.id);}
 const hazard=hazards.get(c.id),retained=aftermath.capture(c,hazard,state.minute);if(hazard){if(!retained&&!roadClearance.owns(hazard))disposeObject(hazard);hazards.delete(c.id);}
 const v=victims.get(c.id);if(v){disposeObject(v.model);v.responders.forEach(disposeObject);victims.delete(c.id);}
 if(c.hydrantRound)extraFeatures?.completeHydrantRound(c);
 const transported=c.patients?.some(p=>p.deliveredAt!=null);
 log(`Intervention n°${c.id} terminée. ${c.policeFalseAlarm?'Levée de doute par la patrouille : aucun secours nécessaire.':c.deceasedCount?`${c.deceasedCount} victime(s) décédée(s).`:transported?'Victime(s) remise(s) au service des urgences.':c.type==='INC'?(c.inspection&&c.fireConfirmed===false?'Absence d’incendie confirmée après contrôle.':'Foyer maîtrisé, reconnaissance finale effectuée.'):c.type==='OD'?'Opération diverse terminée, zone sécurisée.':'Personne assistée à domicile, sans transport.'}`,true);
 const next=state.calls.find(c=>c.status!=='closed');if(next&&!c.deceasedCount)selectedCall=next.id;
}
// Explicit escape hatch: never invent a rescued victim or a successful mission.
export function abandonIncident(c){
 if(!c||c.status==='closed')return false;
 c.status='closed';c.closedAt=state.minute;c.abandoned=true;c.cutaway=false;
 c.accessTask=null;c.radioAlert=null;c.reinforcementAlerts=[];
 for(const e of engines.filter(e=>e.call===c.id)){
  trafficControl.release(e);noria.stop(e);stow(e);initAerial(e);
  Object.assign(e,{call:null,path:null,segment:1,parking:null,sceneParking:null,status:'ready',beacons:false,siren:false,sirenHeld:false,amber:false,zoneLighting:false,trafficWaiting:false,controlWaiting:null,patientAssigned:false,patientProgress:0,patientWalking:false,escortVehicle:null,escortLead:null,workActive:false,support:false,command:false,boarding:[],longSupplyTarget:null,longSupplyProvider:null,supplyHydrant:null,supplyAnchor:null,supplyRoute:null,supplyProgress:0,supplyDeployWait:0,containerPhase:null,containerProgress:0,buildingCrew:0,perimeterCrew:0,ventilationCrew:0,rescueCrew:0,extricationTask:null,resumeNoria:null,atResidence:false,returnTo:'cis',commuteDestination:null});
  e.hoses?.forEach(h=>h.progress=0);resetRecovery(e);
  const home=playerBasePoint(e);
  e.model.position.set(home[0],.2,home[1]);e.model.rotation.y=e.external?(e.baseYaw??Math.PI):playerBaseYaw(e);
  releaseCrew(state,e);beginStationRefill(e);animateContainer(e);
 }
 fireEffects.get(c.id)?.dispose();fireEffects.delete(c.id);
 const marker=markers.get(c.id);if(marker){disposeObject(marker);markers.delete(c.id);}
 const hazard=hazards.get(c.id);if(hazard){if(!roadClearance.owns(hazard))disposeObject(hazard);hazards.delete(c.id);}
 roadClearance.cancel(c.id);perimeters.cancel(c.id);buildingActions.cancel(c.id);
 const victim=victims.get(c.id);if(victim){disposeObject(victim.model);victim.responders.forEach(disposeObject);victims.delete(c.id);}
 for(const patient of c.patients||[])if(patient.deliveredAt==null){patient.assignedTo=null;patient.abandoned=true;}
 updateNauticalVisuals();extraFeatures?.visuals(elapsed,false);noria.visuals();
 log(`Intervention n°${c.id} abandonnée — moyens libérés et replacés à leur base. Aucun secours fictif comptabilisé.`,true);
 selectedCall=state.calls.find(v=>v.status!=='closed')?.id??null;renderUI();return true;
}
function completeHospitalHandover(e){
 if(escorting(e)){const partner=engines.find(v=>v.id===e.escortVehicle);if(partner&&['transport','hospital'].includes(partner.status))return;if(partner&&partner.model.position.distanceTo(e.model.position)<=30){e.status='awaitingEscortDeparture';return;}e.escortVehicle=null;e.destination=null;e.call=null;startReturn(e);return;}
 const c=state.calls.find(c=>c.id===e.call);
 for(const patient of aboard(c,e)){patient.deliveredAt=state.minute;if(e.destination!=='chu'&&patientNeed(c,patient)){patient.secondaryTransfer=true;state.secondaryTransfers=(state.secondaryTransfers||0)+1;if(c)radio(c,state.minute,e.id,'Victime remise au CH de Valmont : transfert secondaire vers le CHU, prise en charge spécialisée retardée.',log);}}
 e.destination=null;
 if(c)finishCall(c,e);
 e.call=null;startReturn(e);
}
function moveTraffic(dt){for(const v of district.traffic)if(v.model.visible!==false&&advanceTraffic(v,dt))finishCivilian(v);}
function updateCityPopulation(){const density=cityDensity(state.minute,state.campaign?state.conditions:null);for(const p of district.citizens)p.model.visible=p.densityRank<=density;for(const v of district.traffic){const wanted=v.densityRank<=density;if(!wanted&&!v.path){trafficControl.release(v);v.model.visible=false;}else if(wanted&&v.model.visible===false&&v.recoveryCooldown==null){const others=vehicleObstacles();if(clearPlacement(v.model,v.model.position.x,v.model.position.z,v.model.rotation.y,others))v.model.visible=true;}}}
function recoverNonPlayers(dt){for(const v of roadVehicles()){
 if(v.recoveryCooldown!=null){v.recoveryCooldown-=dt;if(v.recoveryCooldown>0)continue;const r=v.road,dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],n=Math.hypot(dx,dz),w=r.express?5:2.1,x=r.a[0]+dx*.35-dz/n*w,z=r.a[1]+dz*.35+dx/n*w,yaw=Math.atan2(dx,dz);if(!clearPlacement(v.model,x,z,yaw,vehicleObstacles()))continue;v.model.position.set(x,.15,z);v.model.rotation.y=yaw;v.model.visible=true;v.recoveryCooldown=null;v.progress=.35;continue;}
 if(!nonPlayerStuck(v,dt))continue;trafficControl.release(v);if(v.personal)volunteerTravel.recover(v);else{v.model.visible=false;v.path=null;v.yielding=false;v.recoveryCooldown=15;v.stallWatch=null;}state.trafficRecoveries=(state.trafficRecoveries||0)+1;
 }}
function hardResetEngine(e){if(!engines.includes(e)||!e.path)return false;if(e.yardRoutine){e.yardRoutine=null;e.cisParked=false;e.basePoint=e.home;}const old=state.calls.find(c=>c.id===e.call),wasTransport=e.status==='transport';trafficControl.release(e);stopAerialFor(e,engines);e.resumeNoria=e.noria&&!e.noria.stop?e.call:null;noria.stop?.(e);stow(e);e.path=null;e.sceneParking=null;e.beacons=false;e.siren=false;e.sirenHeld=false;e.trafficWaiting=false;e.controlWaiting=null;e.model.visible=true;if(wasTransport){const destination=hospitalArrival(e.medicalTransport?0:engines.filter(v=>v.kind==='VSAV').indexOf(e)).at(-1);e.model.position.set(destination[0],.2,destination[1]);e.status='hospital';e.hospitalArrivedAt=state.minute;const onboard=aboard(old,e);e.transportAt=state.minute+15+(onboard.length>1?GROUP_HANDOVER_MINUTES:0);for(const patient of onboard)patient.hospitalAt=state.minute;log(`${e.id} — blocage persistant : transfert de sécurité vers le CH.`,true);}else{const home=e.home;e.model.position.set(home[0],.2,home[1]);e.model.rotation.y=playerBaseYaw(e);if(old&&old.status!=='closed'&&e.call){e.status='departing';e.wasAtStation=true;e.departAt=state.minute+.25;e.parking=reserveParking(e,old,engines,vehicleObstacles());log(`${e.id} — blocage persistant : retour de sécurité au CIS et reprise du départ.`,true);}else{e.call=null;e.parking=null;e.status='ready';e.patientAssigned=false;e.workActive=false;e.support=false;e.command=false;e.foamReserve=e.foamCapacity;if(!beginStationRefill(e))releaseCrew(state,e);log(`${e.id} — blocage persistant : retour de sécurité au CIS.`,true);}}resetRecovery(e);return true;}
// Rue barrée par un engin déjà en place : après un premier retour de sécurité au CIS, inutile de recommencer sans fin.
// L'engin s'arrête au plus près et l'équipage travaille de là.
const STOP_SHORT=60,LAST_METRES=40;
// Barré par un engin déjà en place sur la même intervention, à quelques pas : l'équipage finit à pied, sans retour au CIS.
function lastMetres(e){
 if(e.status!=='enroute'||e.kind==='VPL')return false;const c=state.calls.find(c=>c.id===e.call&&c.status!=='closed'),p=e.model.position;
 return !!c&&Math.hypot(p.x-c.target[0],p.z-c.target[1])<=LAST_METRES&&engines.some(o=>o!==e&&o.call===c.id&&o.status==='scene'&&o.model.position.distanceTo(p)<14);
}
function stopShort(e){
 const c=state.calls.find(c=>c.id===e.call&&c.status!=='closed'),p=e.model.position;
 if(!c||e.status!=='enroute'||e.kind==='VPL')return false;
 if(!lastMetres(e)&&(e.blockedCall!==c.id||Math.hypot(p.x-c.target[0],p.z-c.target[1])>STOP_SHORT)){e.blockedCall=c.id;return false;}
 e.blockedCall=null;e.parking=parkedAt(e.model,vehicleObstacles().filter(m=>m!==e.model));log(`${e.id} — rue barrée : arrêt au plus près de l’intervention.`,true);arrive(e);resetRecovery(e);return true;
}
// Bloqué au ras de l'intervention : une place libre le long du trottoir dégage la voie avant l'arrêt au plus près.
function pullOver(e){
 const slot=kerbSlot(e.model,vehicleObstacles());if(!slot)return false;
 const at={position:{x:slot.target[0],z:slot.target[1]},rotation:{y:slot.yaw},scale:e.model.scale,userData:e.model.userData};
 trafficControl.release(e);e.parking=parkedAt(at,vehicleObstacles().filter(m=>m!==e.model));e.path=slot.path;e.segment=1;e.blockedCall=null;e.trafficWaiting=false;e.controlWaiting=null;resetRecovery(e);if(e===selected())showRoute(e);return true;
}
function unblockTraffic(v,dt,moving){if(v.yielding){resetRecovery(v);return;}if(v.controlWaiting?.includes('à bord')||v.controlWaiting?.startsWith('Escorte')||v.controlWaiting?.includes('passage caserne')||v.controlWaiting==='Passage alterné · piste'&&trafficControl.trailTaken(v)){resetRecovery(v);return;}const due=recoveryDue(v,dt,moving);if(engines.includes(v)&&v.trafficWaiting&&v.blockedSeconds>=12&&!(v.blockedSeconds-(v.pullOverAt??0)<3&&v.pullOverAt<=v.blockedSeconds)&&lastMetres(v)){v.pullOverAt=v.blockedSeconds;if(pullOver(v)){v.pullOverAt=null;return;}}if(!due)return;
 // Nez à nez dans un virage : quelques mètres de recalage valent mieux qu'un retour forcé au CIS.
 if(engines.includes(v)&&(v.trafficWaiting&&v.blockedSeconds>=35||v.controlWaiting==='File de circulation'&&v.blockedSeconds>=45)&&!lastMetres(v)&&v.blockedSeconds-(v.nudgeAt??-99)>=15){
  // Deux recalages au plus au même endroit : ensuite, le retour de sécurité reprend la main.
  const at=v.model.position;if(!v.nudged||Math.hypot(at.x-v.nudged.x,at.z-v.nudged.z)>30)v.nudged={x:at.x,z:at.z,times:0};
  v.nudgeAt=v.blockedSeconds;if(v.nudged.times<2){v.nudged.times++;if(repositionEngine(v,true)){v.nudgeAt=null;return;}}}
 if(engines.includes(v)){if((v.blockedSeconds||0)>=(lastMetres(v)?45:75)&&!stopShort(v))hardResetEngine(v);return;}const p=v.model.position,obstacles=vehicleObstacles();let spot;
 if(v.path){const finalYaw=v.status==='returning'?undefined:v.parking?.yaw;spot=recoverySpot(v.model,v.path,v.segment,obstacles,finalYaw,(x,z,yaw)=>!trafficControl.reason(v,x,z)&&!perimeters.reason(v,x,z,yaw));if(spot)v.segment=spot.segment;
 }else if(v.road){const r=v.road,next=roads.filter(x=>x!==r&&!x.trail&&!x.name.includes('(simulation)')&&(Math.hypot(x.a[0]-r.b[0],x.a[1]-r.b[1])<.01||Math.hypot(x.b[0]-r.b[0],x.b[1]-r.b[1])<.01));const choices=[r,...next.map(n=>Math.hypot(n.a[0]-r.b[0],n.a[1]-r.b[1])<.01?n:{...n,a:n.b,b:n.a})];for(const road of choices){const dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],length=Math.hypot(dx,dz),offset=road.express?5:2,yaw=Math.atan2(dx,dz),begin=road===r?v.progress:0;for(let f=begin+6/length;f<.98;f+=4/length){const x=road.a[0]+dx*f-dz/length*offset,z=road.a[1]+dz*f+dx/length*offset;if(Math.hypot(x-p.x,z-p.z)>45)break;if(clearPlacement(v.model,x,z,yaw,obstacles)){spot={x,z,yaw};v.road=road;v.progress=f;break;}}if(spot)break;}}
 if(!spot)return;p.x=spot.x;p.z=spot.z;v.model.rotation.y=spot.yaw;resetRecovery(v);v.trafficWaiting=false;v.controlWaiting=null;if(engines.includes(v))log(`${v.id} — voie bloquée depuis 20 s : reprise du trajet après recalage automatique.`);}
function repositionEngine(e,automatic=false){
 if(!canManualRecovery(e))return false;
 const finalYaw=e.status==='returning'?returnYaw(e):e.parking?.yaw;
 const spot=manualRecoverySpot(e,vehicleObstacles(),finalYaw,(x,z,yaw)=>{
  const f=footprint(e.model,x,z,yaw);
  return !block.buildings.some(b=>overlaps(f,{x:b.x,z:b.z,yaw:0,length:b.d,width:b.w}));
 });
 if(!spot){if(!automatic)log(`${e.id} — aucun emplacement libre dans un rayon de ${MANUAL_RECOVERY_DISTANCE} m.`,true);return false;}
 const distance=Math.round(Math.hypot(spot.x-e.model.position.x,spot.z-e.model.position.z));
 trafficControl.release(e);e.model.position.x=spot.x;e.model.position.z=spot.z;e.model.rotation.y=spot.yaw;e.segment=spot.segment;
 e.reversing=e.path[Math.min(e.segment,e.path.length-1)]?.gear===-1;e.trafficWaiting=false;e.controlWaiting=null;if(e.kind==='POLICE'){e.stall=0;e.makingRoom=false;}resetRecovery(e);
 trafficControl.update(allVehicles(),state.minute);overtaking.update();if(e===selected())showRoute(e);
 log(automatic?`${e.id} — voie bloquée : reprise du trajet après recalage automatique de ${distance} m.`:`${e.id} — replacé de ${distance} m. Destination conservée.`,!automatic);return true;
}
function tickAerialWater(dt){for(const c of state.calls)decayFoam(c,dt*state.speed/60);
 const minutes=dt*state.speed/60;
 for(const e of engines)if(['scene','reconditioning'].includes(e.status)||e.refillRun&&!e.path){if(!validateSupply(e,[...district.hydrants,lakeIntake],engines))log(`${e.id} — alimentation interrompue : ${e.dryHydrant?'poteau défaillant, pas de débit':'poteau indisponible'}. Utilisation de la citerne.`,true);e.dryHydrant=false;e.rescueCrew=state.calls.some(c=>c.complication?.status==='active'&&c.complication.unitId===e.id)?2:0;tickEquipment(e,minutes);}
 tickAerial(engines,state.calls,minutes,(c,sender,message,urgent)=>radio(c,state.minute,sender,message,log,urgent));
 for(const e of engines){if(!e.capacity)continue;const c=state.calls.find(c=>c.id===e.call);if(e.status==='scene'&&c?.reconComplete&&c.status!=='closed'&&c.progress<1&&((c.type==='INC'&&(!e.firstAid||fireCapable(e,c))&&(!c.inspection||c.fireConfirmed===true)&&!c.fireContained)||(c.scene==='fuel'&&e.foamOn))){tickWater(e,waterMinutes(minutes));if(c.type==='INC')e.workActive=e.flow>0;}else{e.externalFlow=0;e.pumpFlow=0;e.flow=0;if(e.hydrant?.userData?.supplyKind==='lake'&&e.supplyProgress>=1)e.water=Math.min(e.capacity,e.water+1000*waterMinutes(minutes));}tickFoam(e,c,minutes,message=>radio(c,state.minute,e.id,message,log,true));}
 transferAerialFlow(engines);
}
let pendingStationRows=null,pendingSouthRows=null;
function configureServiceSignals(config){for(const [key,model]of Object.entries(engines.find(e=>e.kind==='VLCG').playerVehicles))applyServiceSignals(model,['duster','scenic','hilux'].includes(key)?'van':key,config);for(const v of police.units)applyServiceSignals(v.model,'police',config);for(const e of engines.filter(e=>e.kind==='SAMU'))applyServiceSignals(e.model,'samu',config);}
function configureStation(rows){pendingStationRows=rows;return refreshStation();}
function refreshStation(){const a=refreshStationGroup(false),b=refreshStationGroup(true);return {changed:a.changed+b.changed,pending:a.pending+b.pending};}
function refreshStationGroup(local){
 const rows=local?pendingSouthRows:pendingStationRows;if(!rows)return {changed:0,pending:0};
 const loading=composedFleet(local?volunteerFleet:fleet,rows,fleet).filter(e=>!modelSettled(modelFor(e)));if(loading.length){loadVehicleModels(loading).then(refreshStation);return {changed:0,pending:loading.length};}
 const result=applyStationComposition(engines,local?volunteerFleet:fleet,rows,{templateFleet:fleet,
 create(spec){const model=vehicle(world,spec.kind,undefined,spec);model.position.set(spec.home[0],.2,spec.home[1]);model.rotation.y=spec.baseYaw??0;
 if(!clearPlacement(model,model.position.x,model.position.z,model.rotation.y,vehicleObstacles().filter(m=>!engines.some(e=>e.model===m&&e.home.join(':')===spec.home.join(':'))))){disposeObject(model);return null;}
 const e={...spec,model,status:'ready',crew:0,call:null,path:null,segment:1,progress:0,workStarted:0,beacons:false};installRotaryBeacons(model);installBlueLedEffects(model);installAmberEffects(model);addPenetrationLights(model);addAmbulanceDoors(model);installSceneLighting(world,e);initWater(e);initFoam(e);initAerial(e);return e;},
 remove(e){trafficControl.release(e);responseFx.remove(e);updateSupplyCrew.remove(e);aerialVisuals.remove(e);for(const l of e.zoneLightRig?.lights||[])l.target.removeFromParent();disposeObject(e.model);pendingUnits.delete(e.id);},
 replace(old,e){if(e){responseFx.add(e);updateSupplyCrew.add(e);aerialVisuals.add(e);}if(state.selected===old?.id)state.selected=e?.id||'VLCG';}
 });if(!result.pending){if(local)pendingSouthRows=null;else pendingStationRows=null;}return result;
}
function tickEngines(dt,seeded=false){for(const e of engines)tickLocalCrew(e,state.minute);for(const e of engines)tickRestock(e,dt*state.speed/60,message=>log(message,true));if(state.dayPlan&&!seeded)return withSimulationRandom(state,'simulation',()=>tickEngines(dt,true));updateStationGate(district.gate,engines,dt*vehicleTimeScale(state));updateGarageDoors(district.doors,engines,dt*vehicleTimeScale(state));localStation.updateDoors(engines,dt*vehicleTimeScale(state));for(const e of engines){updateRoadSign(e,dt);updateCommandPost(e,dt);}tickSupportVehicles(engines,dt*state.speed/60);extraFeatures?.tick(dt*state.speed/60);forestFire.tick(state,engines,dt*state.speed/60);for(const c of state.calls)c.weatherFactor=extraFeatures?.weather()||1;for(const e of engines)tickStationRefill(e,dt*state.speed/60,unit=>{releaseCrew(state,unit);log(`${unit.id} — plein terminé, disponible au CIS.`);});noria.update(state,dt*state.speed/60);roadRefill.update(dt*state.speed/60);sportOuting.update();tickMaintenance(state,engines,log);if(state.pendingGuardSize!=null)configureCrew(state,state.pendingGuardSize);refreshStation();const routine=beginHomeRoutine(state,engines.find(e=>e.kind==='VLCG'));if(routine)log(routine);cisActivity.tick();volunteerTravel.sync();updateCityPopulation();perimeters.update(state.calls,state.minute);aftermath.update(state.minute,p=>perimeters.blockedPoint(p));const closedRoads=perimeters.blockedRoads();for(const v of district.traffic)if(v.model.visible!==false&&v.recoveryCooldown==null&&!v.path&&!v.yielding)planCivilian(v,roads,Math.random,closedRoads);perimeters.reroute(district.traffic);reactiveTraffic.update(roadVehicles(),dt*state.speed/60);trafficControl.update(allVehicles(),state.minute);overtaking.update();tickCommand(state,engines,dt,log);smurRegulation.tick();reportMeans(state,engines,log);tickExtrications(state.calls,engines,dt*state.speed/60,(c,s,m,u)=>radio(c,state.minute,s,m,log,u),e=>hasRole(state)&&playerRuns(state,e));ventilation.update(state.calls,dt*state.speed/60,state.minute);tickAerialWater(dt);for(const c of state.calls)if(c.status!=='closed'&&c.siteCompletedAt==null&&c.fireContained&&fireMissionComplete(c)){const unit=engines.find(e=>e.call===c.id&&!(e.kind==='VSAV'&&e.status==='scene'))||{id:'Centre',kind:'VLCG'};finishCall(c,unit);}roadClearance.update(state.minute,dt*state.speed/60,dt);for(const vehicle of [...engines,...roadClearance.vehicles()])unblockTraffic(vehicle,dt,!!vehicle.path);moveTraffic(dt);police.update(state,dt);if(state.role==='agres'){const own=police.units.find(v=>v.id===state.playerEngine);if(own)own.officers[0].visible=false;}specialists.update(state,dt);volunteerTravel.move(dt);recoverNonPlayers(dt);for(const e of engines){if(e.escortPending){const partner=engines.find(v=>v.id===e.escortVehicle);if(partner?.status==='transport'){e.escortPending=false;e.escortLeadStart=state.minute;e.parking=null;setRoute(e,hospitalPoint,'transport');}}if(e.status==='awaitingEscortDeparture'){const escort=engines.find(x=>x.id===e.escortVehicle);if(!escort||escort.model.position.distanceTo(e.model.position)>30){e.escortVehicle=null;e.call=null;startReturn(e);}}if(e.status==='departing'&&state.minute>=e.departAt){if(agresHolds(e)){e.controlWaiting=`Départ en attente · ${serviceWords(e).chief} à bord`;continue;}if((e.wasAtStation||inStation(e.model.position.x,e.model.position.z))&&!trafficControl.stationGranted(e)){e.controlWaiting='Départ en attente · passage caserne';continue;}if(waitsForStadium(e,state.roster))continue;if(e.outing)sportOuting.depart(e);else if(e.yardRoutine){cisActivity.depart(e);resetRecovery(e);}else if(e.commuteDestination){startReturn(e);}else{const c=state.calls.find(c=>c.id===e.call);if(!c||c.status==='closed'){startReturn(e);continue;}setRoute(e,c.target,'enroute');e.departedAt=state.minute;c.firstDeparture??=state.minute;if(e.retasked){radio(c,state.minute,e.id,'Bien reçu, prenons le départ vers la nouvelle intervention.',log);e.retasked=false;}else log(`${e.id} prend le départ — en route sur les lieux.`);if(e.wasAtStation){e.leftAt=performance.now();if(truckGain(e)>.05||e.id===state.playerEngine)startDeparture();}}}if(e.path){if(e.status==='transport'){moveEngineTransport(e,dt);}else moveEngine(e,dt);}if(e.status==='hospital'&&state.minute>=e.transportAt)completeHospitalHandover(e);updateSceneLighting(e,dt*state.speed/60);if(e.status==='reconditioning'&&state.minute>=e.readyAt&&!equipmentBusy(e)&&!(e.zoneLightRig?.extension>0))startReturn(e);if(e.status==='scene'){if(e.noria)continue;const c=state.calls.find(c=>c.id===e.call);if(!c||c.status==='closed')continue;if(!c.reconComplete)continue;if(c.inspection&&c.fireConfirmed!==true){if(c.fireConfirmed===false&&e.capacity){stow(e);e.workActive=true;const inspectors=engines.filter(x=>x.call===c.id&&x.status==='scene'&&x.capacity).length;c.progress=Math.min(1,c.progress+dt*state.speed/60/c.duration/Math.max(1,inspectors));if(c.progress>=1)finishCall(c,e);}continue;}if(securityPending(c)||specialtyPending(c)&&!c.victimCount||surveillanceBlocksWork(c)||extraFeatures?.gates(c,e))continue;if(e.kind==='VLI'){tickNursing(e,c,dt*state.speed/60,message=>radio(c,state.minute,e.id,message,log,true));continue;}if(e.kind==='SAMU'){const mine=state.role==='agres'&&e.id===state.playerEngine;if(mine&&smurHold(e,c,engines,dt)){e.medicalPatient=c.patients?.indexOf(smurFocus(e,c,engines))??null;continue;}tickMedical(e,c,dt*state.speed/60,message=>mine?null:radio(c,state.minute,e.id,message,log,true),engines);if(e.medicalTransport)tickMedicalTransport(e,c,dt*state.speed/60,finishCall);continue;}if(e.kind==='VPL'){tickWaterRescue(c,e,dt*state.speed/60,message=>radio(c,state.minute,e.id,message,log,true));continue;}if(e.kind==='VSAV'&&c.elevator&&!c.victimCount){e.workActive=false;continue;}if(e.support){c.stabilized=!engines.some(x=>x.call===c.id&&x.kind==='VSAV'&&x.status==='scene');continue;}if(e.command&&!(e.kind==='EPA'&&e.aerial?.mode==='attack'))continue;if(e.kind==='VSAV'&&c.victimCount&&!(e.firstAid&&(equipmentBusy(e)||Object.values(e.nozzles||{}).some(Boolean)||e.hydrant))){if(!e.patientAssigned){const patient=(c.patients[c.priorityPatient]&&!c.patients[c.priorityPatient].evacuated&&!c.patients[c.priorityPatient].deceased&&!c.patients[c.priorityPatient].assignedTo&&!c.patients[c.priorityPatient].trapped?c.patients[c.priorityPatient]:null)||c.patients.find(p=>!p.evacuated&&!p.deceased&&!p.assignedTo&&!p.trapped);if(!patient)continue;patient.assignedTo=e.id;e.patientAssigned=true;e.vsavSteps={};e.vsavAwait=null;e.patientTransportRequired=patient.transportRequired;e.patientWalking=canWalkPatient(c,patient);e.patientProgress=0;}const patient=c.patients.find(p=>p.assignedTo===e.id&&!p.evacuated&&!p.deceased);e.needsDoctor=false;patient.health=Math.min(100,(patient.health??initialHealth(patient))+dt*state.speed/60*1.5);patient.healthState=transportReady(patient)?'Transport possible':'Soins sur place · transport à 80 / 100';e.patientProgress+=dt*state.speed/60/(c.type==='INC'?24:c.duration)*(c.priority==='rescue'?1.2:1)*nursingMultiplier(patient)*coordination(c,engines).rescue*onlookersFactor(c);{const gate=vsavGate(e,patient);if(gate){e.vsavHold=(e.vsavAwait===gate[1]?e.vsavHold||0:0)+dt;if(e.vsavHold>=PLAYER_SCENE_SECONDS){(e.vsavSteps??={})[gate[1]]=true;e.vsavAwait=null;e.vsavHold=0;}else{e.patientProgress=gate[0];if(e.vsavAwait!==gate[1]){e.vsavAwait=gate[1];renderRolePanel();}continue;}}}if(e.patientProgress>=1)finishCall(c,e);continue;}if(c.type==='INC'&&c.fireContained){finishCall(c,e);continue;}if(e.workActive){const totalFlow=c.type==='INC'?engines.filter(x=>x.call===c.id&&x.status==='scene'&&(x.capacity||x.aerial)).reduce((sum,x)=>sum+(x.flow||0),0):0;const power=c.type==='INC'?(totalFlow>0?Math.min(1.4,totalFlow/500)*e.flow*(e.attackFactor??1)/totalFlow:0)/((c.fireLoad||1)*fireResistance(c))*(c.priority==='contain'?.85:1)*rescueFireFactor(c,e)*foamPower(c)*(e.buildingCrew?Math.max(.35,1-e.buildingCrew/(e.crew||e.size||4)):1):1;const duration=c.duration||60;const smallGain=smallFireProgress(c,(e.flow||0)*(e.attackFactor??1),totalFlow,waterMinutes(dt*state.speed/60));c.progress=Math.min(1,c.progress+(smallGain==null?dt*state.speed/60/duration*power:smallGain*foamPower(c))*(e.protectNeighbor?.5:1));if(c.progress>=1)finishCall(c,e);}}}}
// Sortie de ville vers le CHU : dès qu'il y touche, l'engin est parti, sans manœuvrer face à celui qui le suit.
const leftForChu=e=>e.destination==='chu'&&Math.hypot(e.model.position.x-CHU_EXIT[0],e.model.position.z-CHU_EXIT[1])<7;
function moveEngineTransport(e,dt){if(advanceVehicle(e,dt)||leftForChu(e)){e.path=null;e.status='hospital';e.hospitalArrivedAt=state.minute;const onboard=aboard(state.calls.find(c=>c.id===e.call),e);e.transportAt=state.minute+15+(onboard.length>1?GROUP_HANDOVER_MINUTES:0);if(e.destination==='chu'){e.hospitalAway=true;e.model.visible=false;e.transportAt+=CHU_TRIP_MINUTES;trafficControl.release(e);}for(const patient of onboard)patient.hospitalAt=state.minute;if(state.role==='agres'&&e.id===state.playerEngine)e.pendingStatus={label:'Arrivé au CH',text:'Arrivé au CH, transmission au service des urgences.',callId:e.call};if(e.escortSamu){const samu=engines.find(x=>x.id===e.escortSamu);samu.doctorAway=false;if(samu.status==='doctorTransit')samu.status='ready';e.escortSamu=null;log('Médecin de retour au CH.',true);}e.beacons=false;e.siren=false;}}
function statusText(e){if(e.kind==='POLICE')return policeStatusText(e);if(e.refillRun)return roadRefillStatus(e);if(e.outing)return sportStatus(e);if(waitsForStadium(e,state.roster))return 'Attend son équipage';const access=state.calls.find(c=>c.id===e.call);if(e.status==='scene'&&accessCapable(e)){if(access?.accessClosed)return access.accessTask?.unit===e.id?'Ouverture de l’accès en cours':'Concours pour l’ouverture';if(access?.accessOpenedBy===e.id)return 'Ouverture terminée · en appui';}if(e.yardRoutine)return e.yardRoutine.parking?'Manœuvre vers le parking de cour':'Manœuvre vers la remise';if(e.localVolunteer&&e.status==='ready')return localVolunteersFree(engines,state.minute,state.citySeed)<e.size?'Effectif SPV insuffisant':'Disponible';if(e.localVolunteer&&e.localReturning)return 'SPV · retour au domicile · rappel possible';if(e.localVolunteer&&e.status==='departing')return `Rassemblement SPV · ${e.crew}/${e.size} au centre`; if(e.status==='refilling')return stationRefillStatus(e);if(e.noria)return noriaStatus(e);if(e.status==='maintenance')return `${e.maintenanceReason} · ${Math.max(1,Math.ceil(e.maintenanceUntil-state.minute))} min`;if(escorting(e))return e.status==='hospital'||e.status==='awaitingEscortDeparture'?'Transmission '+HOSPITAL_LABEL(e.destination):'Escorte '+e.escortVehicle;if(e.extricationTask!=null&&e.status==='scene')return extricationStatus(state.calls.find(c=>c.id===e.extricationTask));if(aerialStatus(e))return aerialStatus(e);if(e.buildingTask&&e.status==='scene')return e.buildingTask+' en cours';if(['scene','reconditioning'].includes(e.status)&&equipmentStatus(e))return equipmentStatus(e);if(e.kind==='VLI'&&e.status==='scene')return e.nursingPatient!=null?'Soins infirmiers en cours':'Infirmier sur place · en soutien';if(e.kind==='SAMU'&&e.status==='scene'&&e.medicalTransport&&e.patientAssigned&&e.patientProgress>0)return 'Préparation du transport médicalisé';if(e.kind==='SAMU'&&e.status==='scene')return e.medicalPatient!=null?'Médicalisation SMUR en cours':'Équipe médicale sur place';const incident=state.calls.find(c=>c.id===e.call);if(e.kind==='EPA'&&e.status==='scene'&&incident?.reconComplete&&incident.elevatedRescue&&!incident.elevatedRescue.done)return 'Brancardage à lancer · commande EPA';if(e.kind==='VPL'&&e.status==='scene')return waterStatus(incident);if(e.firstAid&&e.status==='scene'&&e.flow>0)return 'Attaque incendie · '+Math.round(e.flow)+' L/min';if(e.status==='scene'&&incident?.complication?.status==='active'&&incident.complication.unitId===e.id)return 'Sauvetage · '+(incident.complication.waiting||'en cours');if(e.kind==='VSAV'&&e.status==='scene'&&!e.patientAssigned&&incident?.patients?.some(p=>p.trapped))return 'Attend la mise en sécurité de la victime';if(e.kind==='VSAV'&&e.status==='scene'&&incident?.type==='INC'&&!incident?.victimCount&&!e.firstAid)return 'Soutien sanitaire';if(e.controlWaiting)return e.controlWaiting;if(e.reversing&&e.path)return 'Manœuvre · marche arrière';if(e.mutualAid&&e.status==='departing')return `Renfort mobilisé · départ dans ${Math.max(0,Math.ceil(e.departAt-state.minute))} min`;if(e.mutualAid&&e.status==='returning')return 'Retour au '+e.base;if(e.external&&e.status==='ready')return e.mutualAid?'Disponible · '+e.base:'Disponible';if(e.status==='awaitingEscortDeparture')return 'Attend le départ du VSAV médicalisé';if(e.status==='doctorTransit')return 'Au CH · médecin dans un VSAV';if(e.status==='scene'&&e.needsDoctor)return 'Victime grave · attend SMUR';if(e.trafficWaiting&&e.path)return `⚠ Voie occupée · ${Math.floor(e.blockedSeconds||0)} s`;if(e.kind==='VLCG'){if(e.status==='ready'&&e.atResidence)return 'Disponible à domicile · repos';if(e.status==='ready'&&e.model.userData.playerVehicle==='car')return 'Disponible · parking extérieur';if(e.commuteDestination&&e.status==='departing')return e.commuteDestination==='home'?'Prépare le retour à domicile':'Prépare le départ au CIS';if(e.status==='departing'&&e.wasAtHome)return 'Réveil et préparation · domicile';if(e.status==='returning'&&e.returnTo==='home')return 'Disponible sur route · retour domicile';}return{ready:e.external?'Disponible':'Disponible',departing:isSalleVehicle(e)?'Départ de la salle':e.external?'Mobilisation équipe SMUR':'Sélectif · préparation',enroute:'En route sur les lieux',scene:isSalleVehicle(e)?'Commandement sur place':e.support?'Premiers secours · attend VSAV':e.workActive?(access?.prevention||access?.surveillance?'Mission en cours':'Intervention en cours'):'Reconnaissance sur les lieux',returning:isSalleVehicle(e)?'Retour en salle':e.external?'Retour au CH':'Retour CIS',moving:'Déplacement sur route',positioning:'Mise en position · '+(e.tacticalPlacement||'sur site'),idle:'Disponible sur route',transport:'Transport CH',hospital:'Arrivé au CH',reconditioning:'Remise en condition sur site'}[e.status]||e.status;}
function victimSummary(c){const count=c.victimsKnown?c.victimCount:c.reportedVictimCount??c.victimCount;return count?`${count} victime${count>1?'s':''}${c.victimsKnown?'':count>1?' signalées':' signalée'}`:'';}
function closePlacement(){tacticalOpen=null;tacticalOptions=[];placementMarkers.update([]);}
function openPlacement(e){
 selectEngine(e);vehiclePanelOpen=true;incidentPanelOpen=false;
 const c=state.calls.find(c=>c.id===e.call),error=placementError(e,c);if(error){log(error,true);return;}
 if(tacticalOpen===e.id){closePlacement();renderUI();return;}
 tacticalOptions=tacticalChoices(e,c,engines,{hydrants:district.hydrants,obstacles:vehicleObstacles()});tacticalOpen=e.id;
 follow=false;$('follow').classList.remove('active');
 if(tacticalOptions.length){const center=tacticalOptions.reduce((p,o)=>[p[0]+o.target[0]/tacticalOptions.length,p[1]+o.target[1]/tacticalOptions.length],[0,0]);controls.target.set(center[0],0,center[1]);camera.position.copy(controls.target).add(new T.Vector3(38,62,65));}
 renderUI();
}
function beginManualPlacement(){
 const e=selected(),c=state.calls.find(c=>c.id===e.call),error=placementError(e,c);
 if(error){log(error,true);return false;}
 closePlacement();moveMode=!moveMode;follow=false;renderer.domElement.style.cursor=moveMode?'crosshair':'';
 log(moveMode?'Cliquez sur la carte près de la route pour placer '+e.id+'. Échap pour annuler.':'Placement annulé.',true);renderUI();return true;
}
function placeVehicleAt(e,point){
 const c=state.calls.find(c=>c.id===e.call),result=manualPlacement(e,c,point,engines,vehicleObstacles());
 if(result.error){log(result.error,true);return false;}
 e.parking=result.option;e.tacticalPlacement=result.option.label;
 if(e.status==='scene')setRoute(e,result.option.entry,'positioning');else if(e.status==='enroute')setRoute(e,result.option.entry,'enroute');
 moveMode=false;renderer.domElement.style.cursor='';radio(c,state.minute,e.id,'Rejoignons la position choisie sur la carte.',log);renderUI();return true;
}
function choosePlacement(e,index){
 const c=state.calls.find(c=>c.id===e.call),option=tacticalOptions[index],error=placementError(e,c);
 if(error||!option||tacticalOpen!==e.id){if(error)log(error,true);return false;}
 const current=tacticalChoices(e,c,engines,{hydrants:district.hydrants,obstacles:vehicleObstacles()});
 if(!current.some(p=>p.id===option.id&&Math.hypot(p.target[0]-option.target[0],p.target[1]-option.target[1])<.01)){log('Cet emplacement vient d’être occupé. Choisissez une autre position.',true);closePlacement();renderIncident();return false;}
 e.parking=option;e.tacticalPlacement=option.label;
 if(e.status==='scene')setRoute(e,option.entry,'positioning');else if(e.status==='enroute')setRoute(e,option.entry,'enroute');
 radio(c,state.minute,e.id,'Placement demandé : '+option.label+'.',log);closePlacement();renderUI();return true;
}
function placementChoices(e){
 if(tacticalOpen!==e.id)return '';
 return `<div class="placementChoices" aria-label="Positions pour ${e.id}">${tacticalOptions.length?tacticalOptions.map((p,i)=>`<button data-placement-choice="${i}" data-placement-unit="${e.id}" title="${p.distance} m du lieu d’action"><b>${i+1}</b><span>${p.label}</span></button>`).join(''):'<span>Aucun autre emplacement libre à proximité.</span>'}<button class="closePlacement" data-placement-close aria-label="Fermer les positions" title="Conserver le placement automatique">×</button></div>`;
}
const departureLabel=k=>DEPARTURE_LABELS[k]||k;
function departurePanel(c){if(c.status==='closed'||c.siteCompletedAt!=null||state.ended)return '';if(c.policeOnly)return '<section class="departurePanel"><div class="meansLabel">MOYENS POMPIERS</div><p class="missionDetail">Mission de police : aucun engin pompier à engager. Demandez les forces de l’ordre dans le bloc Forces de l’ordre.</p></section>';const plan=playerDeparture(c),engagedAny=engines.some(e=>e.call===c.id);
 return `<section class="departurePanel"><div class="meansLabel">DÉPART TYPE <span>${departureKinds(c).map(departureLabel).join(' · ')}</span></div><p class="missionDetail victimHint">${escapeHtml(victimHint(c))}</p>${!plan.kinds.length?'<p class="missionDetail">Départ type complet engagé.</p>':`${plan.ids.length?'':'<p class="missionDetail">Aucun moyen disponible pour ce départ.</p>'}<ul class="departureComposition" aria-label="Composition du départ type">${plan.assignments.map(a=>{const e=a.id&&engines.find(x=>x.id===a.id);return `<li class="${e?'':'missing'}"><b>${escapeHtml(departureLabel(a.kind))}</b>${e?'':'<span>Indisponible</span>'}</li>`;}).join('')}</ul>`}<div class="departureActions">${plan.ids.length?`<button data-departure-engage>${engagedAny?'Engager les manquants':'Engager le départ type'}</button>`:''}<button data-departure-edit>Modifier</button></div></section>`;}
// Ce que l'appel laisse penser sur les victimes, puis ce que la reconnaissance confirme.
function victimHint(c){if(c.victimsKnown)return c.victimCount?`Victimes confirmées : ${c.victimCount}`:'Aucune victime sur place';if(['SUAP','AVP'].includes(c.type))return 'Victime signalée à l’appel';if(c.type==='INC'&&['apartment','house'].includes(c.scene))return 'Suspicion de victime';return 'Pas de victime signalée';}
function openDepartureEditor(c){const motif=motifOf(c);if(!motif)return;const counts=Object.fromEntries(DEPARTURE_KINDS.map(k=>[k,0]));for(const k of departureKinds({...c,site:null,victimsKnown:false}))counts[k]++;
 const render=()=>{modal(`<span class="eyebrow">DÉPART TYPE</span><h2>${escapeHtml(c.name)}</h2><p>Moyens proposés à chaque appel de ce motif. Les renforts liés au bilan (victimes, hauteur) s’ajoutent automatiquement.</p><div class="departureEditor">${DEPARTURE_KINDS.map(k=>`<div><span>${departureLabel(k)}</span><button data-dep-minus="${k}" ${counts[k]?'':'disabled'} aria-label="Retirer ${departureLabel(k)}">−</button><b>${counts[k]}</b><button data-dep-plus="${k}" ${counts[k]>=3?'disabled':''} aria-label="Ajouter ${departureLabel(k)}">+</button></div>`).join('')}</div><div class="actions"><button id="depSave">Enregistrer</button><button id="depReset">Départ d’origine</button><button data-close>Fermer</button></div>`);
  const root=$('modalContent');root.querySelectorAll('[data-dep-plus]').forEach(b=>b.onclick=()=>{counts[b.dataset.depPlus]++;render();});root.querySelectorAll('[data-dep-minus]').forEach(b=>b.onclick=()=>{counts[b.dataset.depMinus]--;render();});
  $('depSave').onclick=()=>{const kinds=DEPARTURE_KINDS.flatMap(k=>Array(counts[k]).fill(k));saveDepartureOverride(motif,kinds.length?kinds:null);$('modal').close();log(`Départ type « ${c.name} » enregistré : ${kinds.map(departureLabel).join(' · ')||'origine'}.`);renderIncident();};
  $('depReset').onclick=()=>{saveDepartureOverride(motif,null);$('modal').close();log(`Départ type « ${c.name} » rétabli.`);renderIncident();};};
 render();}
// Chef de salle : se rendre sur place avec le VL CODIS, puis mener l'intervention une fois arrivé.
const salleCar=()=>engines.find(isSalleVehicle);
function sallePanel(c){
 const e=salleCar();if(state.role!=='salle'||!e||c.status==='closed'||c.siteCompletedAt!=null||c.policeOnly||!capability(e,c))return '';
 if(e.call===c.id)return `<p class="salleNote">${e.status==='scene'?'Vous êtes sur place : vous menez cette intervention.':`VL CODIS · ${escapeHtml(statusText(e))}. Les chefs d’agrès mènent l’intervention jusqu’à votre arrivée.`}</p>`;
 const error=engagementError([e],c,state.freeStaff,state.roster);
 return `<button class="salleGo" data-salle-go ${error?'disabled':''} title="${escapeHtml(error?statusText(e):'Partir avec le VL CODIS et mener cette intervention sur place')}">Me rendre sur place · ${SALLE_VEHICLE}${error?` · ${escapeHtml(statusText(e))}`:''}</button>`;
}
function renderIncident(){const c=callNow(),panel=$('incidentPanel');panel.classList.toggle('roleLocked',hasRole(state)&&!(c&&(playerAtCall(state,c,engines)||state.role==='salle'&&playerRuns(state,{call:c.id}))));panel.classList.toggle('hidden',garageView||!incidentPanelOpen||!c);if(tacticalOpen){const unit=engines.find(e=>e.id===tacticalOpen);if(!unit||placementError(unit,state.calls.find(x=>x.id===unit.call))||garageView||!vehiclePanelOpen||state.selected!==unit.id)closePlacement();}placementMarkers.update(tacticalOpen?tacticalOptions:[]);const mission=c?incidentState(c,engines):null;panel.dataset.state=mission?.key||'waiting';if(!c){panel.classList.add('hidden');panel.innerHTML='<span class="eyebrow">ENGAGEMENT DES MOYENS</span><h2>Aucune intervention sélectionnée</h2><p>Sélectionnez un appel pour voir les lieux et engager les moyens.</p>';return;}
 for(const id of pendingUnits){const e=engines.find(e=>e.id===id);if(!e||!canEngage(e)||!capability(e,c))pendingUnits.delete(id);}
 const engaged=engines.filter(e=>e.call===c.id),lawUnits=police.units.filter(v=>!v.retired&&v.call===c.id),groups=[['',engaged]],departureRoles=new Map(c.status==='closed'||c.siteCompletedAt!=null||state.ended?[]:playerDeparture(c).assignments.filter(a=>a.id).map(a=>[a.id,a.kind])),suggested=new Set(departureRoles.keys());
 setMarkup(panel,`<div class="incidentHeading"><div><h2 class="incidentTitle"><span class="incidentIdentifier">I${String(c.id).padStart(2,'0')}</span><span>${escapeHtml(displayName(c))}</span></h2><p class="incidentAddress">Adresse : ${escapeHtml((c.site?.kind==='building'?c.address?.split(' · ').at(-1):c.address)||'Non transmise')}</p>${(()=>{const sector=defenseSector(c.target||[0,0]);return `<p class="sectorLabel" style="--sector:${sector.color}"><small>Secteur de premier appel</small><b>${sector.name}</b></p>`;})()}${c.victimCount?`<p class="victimSummary">${victimSummary(c)}</p>`:''}${mission.key==='waiting'?'':incidentBadge(mission)}</div><div class="incidentHeaderActions"><button data-focus title="Voir les lieux" aria-label="Voir les lieux">⌖</button><button data-garage title="Vue de la remise" aria-label="Vue de la remise">▥</button>${c.status!=='closed'?abandonButton(c):''}<button data-close-incident aria-label="Fermer la fiche intervention" title="Fermer la fiche intervention">×</button></div></div>${patientHealthPanel(c)}${fireBar(c,engines)}${reinforcementPanel(c)}${commandPanel(c,engines)}${cleanupPanel(c)}${extraFeatures?.panel(c)||''}${surveillancePanel(c)}${specialistPanel(c)}${groupTransportPanel(c)}${orientationPanel(c)}${policePanel(c)}${engaged.length+lawUnits.length?`<div class="meansLabel">MOYENS ENGAGÉS <span>${engaged.length+lawUnits.length}</span></div>`:''}<div class="assignedMeans">${lawUnits.map(v=>`<div class="assignedRow isEngaged ${v.status==='scene'?'isOnSite':''}"><button data-police-row="${v.id}" title="${v.id}">${v.id}</button><span>${policeStatusText(v)}<small class="baseLabel">${escapeHtml(POLICE_FORCES[v.force]?.label||v.force)}</small></span></div>`).join('')}${groups.filter(([,units])=>units.length).map(([title,units])=>`<section class="engagedGroup">${units.sort((a,b)=>a.id.localeCompare(b.id,'fr',{numeric:true})).map(e=>`<div class="assignedRow isEngaged ${['transport','hospital'].includes(e.status)?'isTransport':e.status==='scene'?'isOnSite':''}"><button data-track="${e.id}" title="Suivre ${e.id}" aria-label="Suivre ${e.id}">${e.id}</button><span>${statusText(e)}<small class="baseLabel">${e.localVolunteer?'CIS Sud':e.kind==='SAMU'?'SAMU · CH':isSalleVehicle(e)?'CODIS':e.mutualAid?'Renfort extérieur':'CIS Centre'}</small>${e.path?`<small>Arrivée estimée · ${extraFeatures?.eta(e)||1} min</small>`:''}${e.tacticalPlacement&&e.status!=='positioning'?`<small class="placementLabel">⌖ ${e.tacticalPlacement}</small>`:''}</span>${e.kind!=='SAMU'&&['departing','enroute','scene','positioning'].includes(e.status)&&!aerialReturnError(e)?`<button class="recallButton" data-recall="${e.id}" title="Désengager ${e.id} · retour au CIS" aria-label="Désengager ${e.id} · retour au CIS">↩</button>`:''}</div>${incidentVehicleActions(e,{incident:c,engines,supply:e.capacity&&!e.hydrant?nearestSupply(e):null,lakeSupply:findLakeSupply(e,lakeIntake,engines)})}`).join('')}</section>`).join('')||''}</div>${sallePanel(c)}${departurePanel(c)}${c.siteCompletedAt!=null||c.policeOnly?'':`<div class="meansLabel">MOYENS À ENGAGER</div><div class="availableMeans">${[['',engines.filter(e=>e.kind!=='SAMU'&&!isSalleVehicle(e)&&capability(e,c)&&e.call!==c.id)]].filter(([,units])=>units.length).map(([title,units])=>`<section class="engagedGroup"><div class="unitChoices">${units.sort((a,b)=>a.kind.localeCompare(b.kind)||a.id.localeCompare(b.id,'fr',{numeric:true})).map(e=>{const role=capability(e,c),armError=engagementError([e],c,state.freeStaff,state.roster)||localShortage([e],engines,state.minute,state.citySeed),available=!state.ended&&!armError,reason=kitsStatus(e)&&armError?kitsStatus(e):e.localReturning?statusText(e):e.status==='ready'&&armError?'Non armé · effectif insuffisant':!role?(e.kind==='FPT'&&c.requires==='CCF'?'Feu de végétation : CCF requis':'Emploi non adapté'):!available?statusText(e):statusText(e);return`<button data-choose="${e.id}" class="unitChoice ${suggested.has(e.id)?'suggested':''} ${available&&e.status==='ready'?'isAvailable':''} ${e.status==='ready'&&!available?'isUnarmed':''} ${e.call===c.id?'isEngaged':''} ${pendingUnits.has(e.id)?'chosen':''}" ${!role||!available?'disabled':''}><b>${pendingUnits.has(e.id)?'✓ ':''}${e.id}</b>${suggested.has(e.id)?`<span class="departureBadge">Départ type · ${escapeHtml(departureLabel(departureRoles.get(e.id)))}</span>`:''}<span>${e.call===c.id?'✓ Engagé ici · ':''}${reason}${kitsStatus(e)&&!armError?' · '+kitsStatus(e):''}</span><span class="dispatchDistance">${distanceLabel(e,c)}</span></button>`;}).join('')}</div></section>`).join('')}</div>`}${smurNotificationPanel(c,smurDirect(),engines.filter(e=>e.kind==='SAMU'&&e.status==='ready'&&!e.doctorAway&&e.call==null).map(e=>e.id))}${radioPanel(c)}`);
}
function destinationText(e){if(e.outing&&e.outing.phase!=='back')return 'Stade municipal · sport';if(e.yardRoutine)return e.yardRoutine.parking?'CIS Centre · parking de cour':'CIS Centre · en remise';if(e.kind==='VLCG'&&e.status==='ready'&&!e.atResidence&&e.cisParked)return 'CIS Centre · parking de cour';if(e.kind==='VLCG'&&((e.status==='ready'&&e.atResidence)||(e.status==='returning'&&e.returnTo==='home')||e.commuteDestination==='home'))return PLAYER_HOME.address;if(e.commuteDestination==='cis')return 'CIS Centre';if(e.mutualAid&&['ready','returning'].includes(e.status))return e.base;if(isSalleVehicle(e)&&['ready','returning'].includes(e.status))return 'Salle opérationnelle · CODIS';if(e.external&&['ready','returning','doctorTransit'].includes(e.status))return 'Centre hospitalier · base SMUR';if(e.status==='ready')return e.model.userData.playerVehicle==='car'?'CIS Centre · parking extérieur':'CIS Centre · en remise';if(['transport','hospital'].includes(e.status))return 'Centre hospitalier · urgences';if(e.status==='returning')return 'CIS Centre';const c=state.calls.find(c=>c.id===e.call);if(c)return `Intervention n° ${c.id} · ${c.address}`;return e.status==='reconditioning'?'Sur site · remise en condition':'Aucune destination';}
function choosePlayerVehicle(variant){if(!Object.hasOwn(PLAYER_VEHICLES,variant))return;const result=applyPlayerProfile({...state.playerProfile,vehicle:variant});const e=engines.find(e=>e.kind==='VLCG');selectEngine(e);vehiclePanelOpen=true;if(result.pending)log(PLAYER_VEHICLES[variant]+' sélectionnée pour votre retour au CIS.');renderVehiclePanel();}
function navigationDistance(e){
 const position=[e.model.position.x,e.model.position.z];let path=e.path,segment=e.segment;
 if(!path&&e.status==='departing'){
  const target=e.parking?.entry||(e.commuteDestination==='home'?PLAYER_HOME.parking:e.basePoint||e.home),key=[e.alertAt,...position,...target].join(':');
  if(e.distancePlan?.key!==key){const planned=stationPath(e.commuteDestination?{...e,returnTo:e.commuteDestination}:e,position,target,e.commuteDestination?'returning':'enroute',streetRoute,{endYaw:e.parking?.yaw});if(e.parking)planned.push(e.parking.approach,e.parking.target);e.distancePlan={key,path:planned};}path=e.distancePlan.path;segment=1;
 }
 const meters=remainingRouteDistance(position,path,segment);if(meters==null)return '';
 const label=meters>=1000?(meters/1000).toFixed(1).replace('.',',')+' km':Math.max(0,Math.round(meters/5)*5)+' m';
 return `<span class="gpsDistance" aria-label="Distance restante : ${label}" title="Distance restante">↱ ${label}</span>`;
}
// Commandes de bord d'une patrouille : la salle, ou le joueur sur la sienne.
const drivesPolice=unit=>handles(state,'police')||playerRuns(state,unit);
function policeUnit(){return police.units.find(v=>v.id===selectedPolice&&!v.retired)||null;}
function openPoliceUnit(unit){releaseHeldSiren();selectedPolice=unit.id;vehiclePanelOpen=true;incidentPanelOpen=false;renderUI();}
function renderPolicePanel(p,unit){
 const c=state.calls.find(c=>c.id===unit.call);p.classList.toggle('roleLocked',!drivesPolice(unit));
 setMarkup(p,`<div class="incidentHeading"><div><span class="eyebrow">PANNEAU DE COMMANDE</span><h2>${escapeHtml(unit.id)}</h2></div><span class="vehicleHeadingActions">${vehicleRecoveryKey(unit)}<button data-panel-close aria-label="Fermer les commandes">×</button></span></div><p>${escapeHtml(POLICE_FORCES[unit.force]?.label||unit.force)} · ${policeStatusText(unit)}</p>${signalPanel({kind:'POLICE',beacons:policeBeacons(unit),siren:unit.siren,sirenHeld:unit.sirenHeld},{autoSiren:patrolSiren(unit),prefix:'data-police-signal data-unit-'})}`);
}
function policeSignal(ev,unit){
 if(ev.target.closest('[data-unit-siren-once]'))return;
 if(ev.target.closest('[data-unblock]')){repositionEngine(unit);renderVehiclePanel();return;}
 if(ev.target.closest('[data-unit-blue]')){unit.beacons=!policeBeacons(unit);if(!unit.beacons){unit.siren=false;unit.sirenHeld=false;}}
 else if(ev.target.closest('[data-unit-siren]'))toggleSiren(unit,patrolSiren(unit));
 renderVehiclePanel();
}
function holdPoliceSiren(){const unit=policeUnit();if(!unit||!drivesPolice(unit))return;unit.beacons=true;unit.sirenHeld=true;}
// Touches de placement et de retour, en tête du boîtier ; rien quand aucune n'est utile.
function renderVehiclePanel(){const p=$('vehiclePanel'),e=selected();p.classList.toggle('roleLocked',hasRole(state)&&!playerRuns(state,e));p.classList.toggle('salleSignals',state.role==='salle');p.classList.toggle('hidden',!vehiclePanelOpen);if(!vehiclePanelOpen)return;if(selectedPolice){const unit=policeUnit();if(unit){renderPolicePanel(p,unit);return;}selectedPolice=null;vehiclePanelOpen=false;p.classList.add('hidden');return;}if(e.kind==='SAMU'){setMarkup(p,`<div class="incidentHeading"><h2>${e.id}</h2><span class="vehicleHeadingActions">${vehicleRecoveryKey(e)}<button data-panel-close aria-label="Fermer le suivi SMUR">×</button></span></div><p>${statusText(e)}</p>${signalPanel(e,{autoSiren:autoSiren(e,roadVehicles(),sirenJunctions)})}${smurDirect()?(e.call!=null&&!['transport','hospital'].includes(e.status)?`<p>L’équipe reste sur l’intervention jusqu’à sa fin, sauf désengagement.</p><button class="notifySmur releaseSmur" data-smur-release="${e.id}">Désengager le SMUR</button>`:'<p>Engagement depuis la fiche de l’intervention.</p>'):'<p>Engagement et retour gérés par la régulation médicale.</p>'}`);return;}setMarkup(p,`<div class="incidentHeading"><div><h2>${e.id}</h2></div><span class="vehicleHeadingActions">${vehicleNavigation(e,e.kind==='VLCG'&&isHomeTime(state.minute)?'Retour au domicile':'Retour au CIS',state.calls.find(c=>c.id===e.call)||false,tacticalOpen===e.id)}${vehicleRecoveryKey(e)}<button data-panel-close aria-label="Fermer les commandes">×</button></span></div>${e.kind==='VLCG'?`<div class="playerConsole"><div><b>${escapeHtml(playerLabel(state.playerProfile))}</b><small>Vous · chef de centre · ${PLAYER_VEHICLES[e.model.userData.playerVehicle]||'Camionnette'}</small>${e.model.userData.playerVehicle!==state.playerProfile.vehicle?`<small class="profilePending">${PLAYER_VEHICLES[state.playerProfile.vehicle]} au retour au CIS</small>`:''}</div><button data-player-profile>✎ Mon profil</button></div>`:''}${placementChoices(e)}${vehicleConsole(e,{headlights:responseHeadlights(e,!!lastNight),lanceOrders:state.role!=='agres',supply:e.capacity&&!e.hydrant?nearestSupply(e):null,lakeSupply:findLakeSupply(e,lakeIntake,engines),incident:state.calls.find(c=>c.id===e.call),engines,boarding:boardingAtBase(e),autoSiren:autoSiren(e,roadVehicles(),sirenJunctions),lance:lancePopupAt?.id===e.id?lancePopupAt.index:null,returnLabel:e.kind==='VLCG'&&isHomeTime(state.minute)?'Retour au domicile':'Retour au CIS'})}${supportVehiclePanel(e,state.calls.find(c=>c.id===e.call),engines,district.hydrants)}${e.model.userData.routineCheck?`<p>Vérification de garde · ${e.model.userData.routineCheck}</p>`:''}${e.kind==='VLI'?'<p>Soins automatiques aux victimes graves accessibles. Le VSAV reste chargé du transport.</p>':''}`);}
function releaseHeldSiren(){engines.forEach(e=>e.sirenHeld=false);police.units.forEach(v=>v.sirenHeld=false);holdSiren(false);}
function applyPlayerProfile(value,persist=true){
 const profile=normalizeProfile(value),cg=engines.find(e=>e.kind==='VLCG');state.playerProfile=profile;
 cg.playerProfile=profile;cg.name=playerLabel(profile)+' · chef de centre';
 const player=state.roster.find(p=>p.role==='captain');if(player)Object.assign(player,{name:profile.name,grade:profile.grade,outfit:profile.outfit});
 syncPlayerVehicle(cg,profile);if(cg.officer)dressCaptain(cg.officer,profile);
 return {saved:!persist||saveProfile(profile),pending:cg.model.userData.playerVehicle!==profile.vehicle};
}
function showPlayerProfile(){
 const wasPaused=state.paused;state.paused=true;cameraKeys.clear();releaseHeldSiren();reinforcementsOpen=false;
 modal(profileForm(state.playerProfile,canChangePlayerVehicle(engines.find(e=>e.kind==='VLCG'))));
 $('modal').addEventListener('close',()=>{state.paused=wasPaused||state.ended;renderUI();},{once:true});
 $('playerName').focus();
 $('playerProfileForm').onsubmit=ev=>{
  ev.preventDefault();const fields=ev.currentTarget.elements,read=name=>fields.namedItem(name).value;
  const result=applyPlayerProfile({name:read('playerName'),grade:read('playerGrade'),outfit:read('playerOutfit'),vehicle:read('playerVehicle')});
  $('modal').close();renderUI();
  if(result.pending)log('Votre véhicule sera changé à votre retour en remise.');
  if(!result.saved)log('Profil appliqué à cette garde. Ce navigateur ne permet pas de conserver vos choix après fermeture.');
 };
 renderUI();
}
// Commande momentanée : relâchement, perte de focus ou annulation coupent le son.
const soundProjection=new T.Vector3();let soundOccluders=[],soundLayoutAt=-Infinity;
const vehicleSirenGain=e=>e.model.visible===false?0:pointGain(e.model.position);
const buildingPoint=new T.Vector3(),buildingGain=p=>pointGain(buildingPoint.set(p[0],3,p[1]));
function pointGain(position){
 if(document.hidden)return 0;
 const now=performance.now();if(now-soundLayoutAt>250){soundLayoutAt=now;soundOccluders=['header','.dispatch','#fleetSidebar','#incidentPanel','#vehiclePanel','.bottom','#modal'].map(selector=>document.querySelector(selector)).filter(el=>el&&!el.classList.contains('hidden')&&!(el.id==='modal'&&!el.open)).map(el=>el.getBoundingClientRect?.()).filter(r=>r?.width&&r?.height);}
 camera.updateMatrixWorld();soundProjection.copy(position);soundProjection.y+=1.4;soundProjection.project(camera);
 const x=(soundProjection.x+1)*innerWidth/2,y=(1-soundProjection.y)*innerHeight/2,covered=soundOccluders.some(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);
 return sirenViewGain(camera.position.distanceTo(position),soundProjection,covered);
}
const truckGain=e=>engineDistanceGain(camera.position.distanceTo(e.model.position))*vehicleSirenGain(e);
$('vehiclePanel').addEventListener('pointerdown',ev=>{if(ev.target.closest('[data-unit-siren-once]')){ev.preventDefault();holdPoliceSiren();}if(ev.target.closest('[data-siren-once]')){ev.preventDefault();selected().beacons=true;selected().sirenHeld=true;holdSiren(true,vehicleSirenGain(selected())*sirenScheduleScale(state.minute),selected().kind==='SAMU');}});
window.addEventListener('pointerup',()=>{releaseHeldSiren();down=null;});window.addEventListener('pointercancel',()=>releaseHeldSiren());window.addEventListener('blur',()=>releaseHeldSiren());
$('vehiclePanel').addEventListener('keydown',ev=>{if([' ','Enter'].includes(ev.key)&&ev.target.closest('[data-unit-siren-once]')){ev.preventDefault();holdPoliceSiren();}if([' ','Enter'].includes(ev.key)&&ev.target.closest('[data-siren-once]')){ev.preventDefault();selected().beacons=true;selected().sirenHeld=true;holdSiren(true,vehicleSirenGain(selected())*sirenScheduleScale(state.minute),selected().kind==='SAMU');}});
window.addEventListener('keyup',ev=>{if([' ','Enter'].includes(ev.key))releaseHeldSiren();});
window.addEventListener('keydown',ev=>{if(ev.code!=='KeyH'||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey||isTyping(ev.target)||$('modal').open||state.composingStation)return;if(selectedPolice){const u=policeUnit();if(u&&drivesPolice(u)){ev.preventDefault();u.beacons=true;u.sirenHeld=true;}return;}const e=selected();if(!e)return;ev.preventDefault();e.beacons=true;e.sirenHeld=true;holdSiren(true,vehicleSirenGain(e)*sirenScheduleScale(state.minute),e.kind==='SAMU');});
window.addEventListener('keyup',ev=>{if(ev.code==='KeyH')releaseHeldSiren();});
$('vehiclePanel').onchange=ev=>{if(ev.target.matches?.('[data-support-source]'))selected().longSupplyChoice=ev.target.value;};
$('vehiclePanel').onclick=ev=>{const release=ev.target.closest('[data-smur-release]');if(release){returnEngine(engines.find(x=>x.id===release.dataset.smurRelease));return;}const policeCar=policeUnit();if(policeCar&&!ev.target.closest('[data-panel-close]')){policeSignal(ev,policeCar);return;}{const place=ev.target.closest('[data-placement]'),option=ev.target.closest('[data-placement-choice]');if(place){const x=engines.find(x=>x.id===place.dataset.placement);if(x)openPlacement(x);return;}if(option){const x=engines.find(x=>x.id===option.dataset.placementUnit);if(x)choosePlacement(x,Number(option.dataset.placementChoice));return;}if(ev.target.closest('[data-placement-close]')){closePlacement();renderUI();return;}}const choice=ev.target.closest('[data-player-vehicle]');if(choice){choosePlayerVehicle(choice.dataset.playerVehicle);return;}if(ev.target.closest('[data-player-profile]')){showPlayerProfile();return;}if(ev.target.closest('[data-back-incident]')){if(selected().call)selectIncident(selected().call);return;}const e=selected();const support=ev.target.closest('[data-support-action]');if(support){const c=state.calls.find(c=>c.id===e.call),choice=$('vehiclePanel').querySelector('[data-support-source]')?.value||'',parts=choice.split('|'),result=supportAction(e,c,support.dataset.supportAction,{engine:support.dataset.supportEngine||parts[0],sector:support.dataset.supportSector,hydrant:parts[1],berce:support.dataset.supportBerce},engines,district.hydrants);if(result.error)log(result.error,true);else if(result.message){if(c)radio(c,state.minute,e.id,result.message,log);else log(`${e.id} — ${result.message}`);}renderUI();return;}if(ev.target.closest('[data-lake-supply]')){toggleLakeSupply(e);renderUI();return;}if(ev.target.closest('[data-foam]')){const c=state.calls.find(c=>c.id===e.call),error=toggleFoam(e,c);if(error)log(error,true);else radio(c,state.minute,e.id,e.foamOn?'Établissement mousse engagé.':'Mousse coupée, lance à l’eau.',log);renderUI();return;}if(ev.target.closest('[data-noria]')){const error=noria.toggle(e,state.calls.find(c=>c.id===e.call));if(error)log(error,true);renderUI();return;}const aerialButton=ev.target.closest('[data-aerial-action]');if(aerialButton){const c=state.calls.find(c=>c.id===e.call),error=requestAerial(e,c,aerialButton.dataset.aerialAction,engines,(sender,message)=>radio(c,state.minute,sender,message,log));if(error)log(error,true);else if(aerialButton.dataset.aerialAction==='rescue'){follow=false;const p=e.model.position,q=c.elevatedRescue.upper;controls.target.set((p.x+q[0])/2,q[1]/2,(p.z+q[2])/2);camera.position.copy(controls.target).add(new T.Vector3(28,22,32));}renderUI();return;}if(ev.target.closest('[data-unblock]')){repositionEngine(e);renderUI();return;}if(ev.target.closest('[data-panel-close]')){releaseHeldSiren();vehiclePanelOpen=false;}else if(ev.target.closest('[data-zone-light]')&&e.zoneLightRig&&e.status==='scene'){e.zoneLighting=!e.zoneLighting;}else if(ev.target.closest('[data-ladder]')&&e.kind==='EPA'&&e.status==='scene'&&(!aerialBusy(e)||e.aerial?.mode==='position')){const c=state.calls.find(c=>c.id===e.call);if(c?.elevatedRescue&&!c.elevatedRescue.done){const error=requestAerial(e,c,'rescue',engines,(sender,message)=>radio(c,state.minute,sender,message,log));if(error)log(error,true);}else {const error=requestAerial(e,c,'position',engines);if(error)log(error,true);}}else if(ev.target.closest('[data-extricate]')){const c=state.calls.find(c=>c.id===e.call);if(c?.extrication&&!c.extrication.done&&e.status==='scene'&&rescueTruck(e)){c.extrication.ordered=true;c.extrication.waiting=false;}}else if(ev.target.closest('[data-blue]')){e.beacons=!e.beacons;if(!e.beacons){e.siren=false;releaseHeldSiren();}}else if(ev.target.closest('[data-headlights]')){e.headlightsOn=!responseHeadlights(e,!!lastNight);}else if(ev.target.closest('[data-hazards]')){e.hazards=!e.hazards;}else if(ev.target.closest('[data-engine-key]')){if(!e.path&&!pumpInUse(e,engines))e.engineManual=!engineRunning(e);}else if(ev.target.closest('[data-amber-mode]')){const mode=ev.target.closest('[data-amber-mode]').dataset.amberMode;if(mode==='off')e.amber=false;else if(AMBER_PATTERNS.some(([id])=>id===mode)){e.amberPattern=mode;e.amber=true;}}else if(ev.target.closest('[data-siren-once]')){}else if(ev.target.closest('[data-siren]'))toggleSiren(e,autoSiren(e,roadVehicles(),sirenJunctions));else if(ev.target.closest('[data-cis]'))orderReturnToCis(e);else if(ev.target.closest('[data-hydrant]')){toggleHydrant(e);}else if(ev.target.closest('[data-lance-select]')){openLancePopup(e,Number(ev.target.closest('[data-lance-select]').dataset.lanceSelect));}else{const b=ev.target.closest('[data-nozzle]');if(b){const before=e.nozzles?.lance||0;if(setNozzle(e,b.dataset.nozzle,Number(b.dataset.number))){const after=e.nozzles?.lance||0;if(lanceMove?.id===e.id&&lanceMove.index>=after)cancelLanceMove();renderLancePopup();}}}renderVehiclePanel();};
// Déplacement manuel d'un binôme : clic sur Déplacer, puis clic sur la carte.
function startLanceMove(e,index){if(lanceMove?.id===e.id&&lanceMove.index===index){cancelLanceMove();return;}const error=lanceMoveError(e,index,[e.model.position.x,e.model.position.z]);if(error){log(error,true);return;}moveMode=false;closePlacement();lanceMove={id:e.id,index};renderLancePopup();renderer.domElement.style.cursor='crosshair';/* Pas de message parlé : la popup affiche déjà la consigne. */}
function cancelLanceMove(){if(!lanceMove)return;lanceMove=null;renderer.domElement.style.cursor='';renderVehiclePanel();renderLancePopup();}
// Popup des réglages d'un binôme, affichée à côté de lui sur la carte (hors du panneau de l'engin).
function openLancePopup(e,index){if(!lanceAt(e,index))return;if(lanceMove&&(lanceMove.id!==e.id||lanceMove.index!==index))cancelLanceMove();lancePopupAt={id:e.id,index};renderLancePopup();renderVehiclePanel();}
function closeLancePopup(){if(!lancePopupAt)return;if(lanceMove)cancelLanceMove();lancePopupAt=null;lancePopupHtml='';const box=$('lancePopup');box.hidden=true;box.innerHTML='';renderVehiclePanel();}
function renderLancePopup(){const box=$('lancePopup');if(!lancePopupAt){box.hidden=true;return;}const e=engines.find(v=>v.id===lancePopupAt.id),html=e&&e.status==='scene'?lancePopup(e,state.calls.find(c=>c.id===e.call),lancePopupAt.index,lanceMove?.id===e.id?lanceMove.index:null):'';if(!html){closeLancePopup();return;}box.hidden=false;if(html!==lancePopupHtml){lancePopupHtml=html;box.innerHTML=html;}}
const popupAnchor=new T.Vector3();
function positionLancePopup(){if(!lancePopupAt)return;const box=$('lancePopup'),e=engines.find(v=>v.id===lancePopupAt.id);if(!e||box.hidden)return;const person=(e.hoseVisuals||[]).flatMap(l=>[l.p]).find(p=>p?.visible&&p.userData.lanceIndex===lancePopupAt.index);(person||e.model).getWorldPosition(popupAnchor);popupAnchor.y+=2;popupAnchor.project(camera);const x=(popupAnchor.x+1)/2*innerWidth,y=(1-popupAnchor.y)/2*innerHeight,w=box.offsetWidth||230,h=box.offsetHeight||200;box.style.left=Math.round(Math.max(8,Math.min(innerWidth-w-8,x+24)))+'px';box.style.top=Math.round(Math.max(8,Math.min(innerHeight-h-8,y-h/2)))+'px';}
$('lancePopup').onclick=ev=>{const e=engines.find(v=>v.id===lancePopupAt?.id);if(!e)return;if(ev.target.closest('[data-lance-close]')){closeLancePopup();return;}if(ev.target.closest('[data-foam]')){const c=state.calls.find(c=>c.id===e.call),error=toggleFoam(e,c);if(error)log(error,true);else radio(c,state.minute,e.id,e.foamOn?'Établissement mousse engagé.':'Mousse coupée, lance à l’eau.',log);renderLancePopup();renderUI();return;}const flow=ev.target.closest('[data-lance-flow]'),jet=ev.target.closest('[data-lance-jet]'),open=ev.target.closest('[data-lance-open]'),move=ev.target.closest('[data-lance-move]');if(flow)setLanceFlow(e,Number(flow.dataset.lance),Number(flow.dataset.lanceFlow));else if(jet)setLanceJet(e,Number(jet.dataset.lance),jet.dataset.lanceJet);else if(open){const index=Number(open.dataset.lanceOpen),h=lanceAt(e,index);if(h)setLanceOpen(e,index,h.open===false);}else if(move)startLanceMove(e,Number(move.dataset.lanceMove));renderLancePopup();renderVehiclePanel();};
function lanceHit(){for(const e of engines){for(const line of e.hoseVisuals||[]){for(const person of[line.p,line.partner]){if(!person?.visible||person.userData.lanceIndex==null)continue;const hit=raycaster.intersectObject(person,true)[0];if(hit)return{e,index:person.userData.lanceIndex,distance:hit.distance};}}}return null;}
const supplyChoices=new WeakMap();
function nearestSupply(e){
 const key=[e.status,...e.model.position.toArray(),e.model.rotation.y,e.supplyProgress>0,district.hydrants.map(h=>[h.id,h.visible,!!h.parent,...h.position.toArray()].join(':')).join('/'),engines.map(v=>[v.hydrant?.id,v.supplyProgress>0?v.supplyHydrant?.id:null].join(':')).join('/')].join('|');
 const cached=supplyChoices.get(e);if(cached?.key===key)return cached.value;
 const value=findHydrantSupply(e,district.hydrants,engines);supplyChoices.set(e,{key,value});return value;
}
function toggleLakeSupply(e){
 if(e.hydrant?.userData?.supplyKind==='lake'){e.hydrant=null;log(`${e.id} — rangement des tuyaux d’aspiration.`);return true;}
 if(!connectSupply(e,findLakeSupply(e,lakeIntake,engines))){log(`${e.id} — rejoindre le point d’aspiration du lac, puis replier l’alimentation précédente.`,true);return false;}
 log(`${e.id} — installation des aspiraux et de la crépine au lac.`);return true;
}
function toggleHydrant(e){
 if(e.refillRun||canRoadRefill(e))return roadRefill.toggle(e);
 if(e.status!=='scene'||!e.capacity)return false;
 if(e.hydrant){e.hydrant=null;log(`${e.id} — rangement de l’alimentation.`,true);return true;}
 if(e.supplyProgress>0){log(`${e.id} — terminez le rangement de l’alimentation.`,true);return false;}
 const supply=findHydrantSupply(e,district.hydrants,engines);
 if(!connectSupply(e,supply)){log(`${e.id} — aucun poteau accessible avec ${SUPPLY_REACH} m de tuyaux. Utilisation de la citerne.`,true);return false;}
 log(`${e.id} — alimentation sur poteau : ${Math.round(supply.distance)} m de tuyaux à établir.`,true);return true;
}
// Réponse à un geste du joueur : affichée tout de suite, devant les messages en attente.
const BANNER_SHOWN=5000;
function bannerNow(message){activeBanner={message,started:Date.now()};renderRadioBanner();}
export const bannerText=()=>activeBanner?.message||'';
function renderRadioBanner(){renderCaptainPager();if(activeBanner&&Date.now()-activeBanner.started>=BANNER_SHOWN)activeBanner=null;const banner=$('radioBanner');banner.hidden=!activeBanner;setMarkup(banner,activeBanner?`<div class="radioTicker" role="status">${escapeHtml(activeBanner.message)}</div>`:'');}

export function pageCaptain(kind,title,detail,callId=null,priority=false){const key=[kind,title,detail,callId].join('|');if(activeCaptainPage?.key===key||captainPagerQueue.some(p=>p.key===key))return false;const page={kind,title,detail,callId,at:state.minute,key};if(priority){if(activeCaptainPage)captainPagerQueue.unshift(activeCaptainPage);activeCaptainPage=null;captainPagerQueue.unshift(page);}else captainPagerQueue.push(page);sound('captain');renderCaptainPager();return true;}
export function clearCaptainPager(){stopCaptainPager();activeCaptainPage=null;captainPagerQueue.length=0;kit.pages.length=0;endAlert();renderCaptainPager();}
function renderCaptainPager(){staffAlerts.tick();const now=Date.now();if(activeCaptainPage&&now-activeCaptainPage.started>=16000)activeCaptainPage=null;if(!activeCaptainPage&&captainPagerQueue.length)activeCaptainPage={...captainPagerQueue.shift(),started:now};const pager=$('captainPager');pager.hidden=!activeCaptainPage;if(!activeCaptainPage){setMarkup(pager,'');return;}const p=activeCaptainPage;setMarkup(pager,`<div class="pagerTop"><i aria-hidden="true"></i><b>BIRDY 41 · COMMANDEMENT</b><button data-pager-close aria-label="Acquitter le message">×</button></div><div class="pagerScreen"><small>${escapeHtml(p.kind)} · ${time(p.at)}</small><strong>${escapeHtml(p.title)}</strong><p>${escapeHtml(p.detail)}</p></div><div class="pagerControls" aria-hidden="true"><i></i><div><b>⌃</b><b>‹</b><b>›</b><b>⌄</b></div><i></i></div><div class="pagerBottom"><span>VALMONT 41 · ${state.role==='salle'?'CHEF DE SALLE':'CHEF DE CENTRE'}</span><button data-pager-close>Acquitter</button></div>`);}

$('captainPager').onclick=ev=>{if(ev.target.closest('[data-pager-close]')){stopCaptainPager();activeCaptainPage=null;renderCaptainPager();}};
// Tableau CODIS : rafraîchi chaque seconde tant qu'il est ouvert, sans interrompre la garde.
let codisTimer=null;
function openCodis(){
 let filter='all';
 const body=()=>{const el=document.getElementById('codisBody');if(el)el.innerHTML=codisBoard(state,engines,{statusText,filter});};
 modal(`<span class="eyebrow">CODIS · SALLE OPÉRATIONNELLE</span><h2>Tableau CODIS</h2><label class="codisFilter">Main courante <select id="codisFilter">${codisFilterOptions(state)}</select></label><div id="codisBody" class="codisBoard"></div><div class="actions"><button data-close>Fermer</button></div>`);
 $('modalContent').classList.add('codisModal');body();
 const select=document.getElementById('codisFilter');if(select)select.onchange=ev=>{filter=ev.target.value;body();};
 const board=document.getElementById('codisBody');if(board)board.onclick=ev=>{const row=ev.target.closest?.('[data-codis-call]');if(row){selectIncident(Number(row.dataset.codisCall));$('modal').close();}};
 clearInterval(codisTimer);codisTimer=setInterval(body,1000);codisTimer.unref?.();
 $('modal').addEventListener('close',()=>{clearInterval(codisTimer);codisTimer=null;$('modalContent').classList.remove('codisModal');},{once:true});
}
// Forces de l'ordre : patrouille PN automatique en ville, brigade de gendarmerie hors ville ; concours selon la zone (PM, PN, BAC en ville, GN hors ville).
function policePanel(c){
 if(c.prevention||c.siteCompletedAt!=null||c.status==='closed'||state.ended)return '';
 const forces=c.policeForces||{};
 return `<div class="policePanel"><div class="meansLabel">FORCES DE L’ORDRE${policeArea(c)==='rural'?' <span>Zone gendarmerie · hors ville</span>':''}${c.policeStatus?` <span>Patrouille PN · ${escapeHtml(c.policeStatus)}</span>`:''}</div>${accidentPoliceStatus(c)?`<p class="securityStatus" role="status">${escapeHtml(accidentPoliceStatus(c))}</p>`:''}${c.security?`<p class="securityStatus ${c.security.secured?'secured':''}" role="status">${escapeHtml(securityStatus(c))}</p>`:''}<div class="policeButtons">${Object.entries(POLICE_FORCES).filter(([key])=>areaForces(c).includes(key)).map(([key,f])=>{const delay=concoursDelay(key,state.minute);return `<button data-police="${key}" title="${escapeHtml(f.label)} · ${escapeHtml(f.role)}"${forces[key]||delay==null?' disabled':''}><b>${key}</b><span>${escapeHtml(forces[key]||(delay==null?'Indisponible la nuit':`Demander · ~${delay} min`))}</span></button>`;}).join('')}</div></div>`;
}
// Choix du centre : grouper deux victimes légères pour économiser un VSAV.
function groupTransportPanel(c){return canGroupTransport(c)?`<div class="policePanel"><button data-group-transport aria-pressed="${!!c.groupTransport}">${c.groupTransport?'✓ Transport groupé décidé':'Grouper deux victimes légères dans un VSAV'}</button></div>`:'';}
function surveillancePanel(c){return c.surveillance?`<div class="policePanel"><div class="meansLabel">DISPOSITIF DE SURVEILLANCE</div><p class="securityStatus" role="status">${escapeHtml(surveillanceStatus(c,state.minute))}</p></div>`:'';}
function specialistPanel(c){
 if(!c.specialty||c.status==='closed')return '';
 const t=TEAMS[c.specialty.team],asked=c.specialty.done||!!c.specialty.state;
 return `<div class="policePanel"><div class="meansLabel">ÉQUIPE SPÉCIALISÉE</div><p class="securityStatus ${c.specialty.done?'secured':''}" role="status">${escapeHtml(specialtyStatus(c))}</p><div class="policeButtons"><button data-specialist title="${escapeHtml(t.role)}"${asked?' disabled':''}><b>${t.short}</b><span>${asked?'Demandée':`Demander · ~${t.delay} min`}</span></button></div></div>`;
}
function renderCall(c){
 const mission=incidentState(c,engines),engaged=engines.filter(e=>e.call===c.id);
 return `<button class="call ${c.id===selectedCall?'selected':''}" data-state="${mission.key}" data-call="${c.id}" ${state.role==='agres'&&(engaged.some(e=>e.id===state.playerEngine)||myEngine()?.call===c.id)?'data-mine':''} aria-pressed="${c.id===selectedCall}"><div class="meta"><span class="incidentIdentifier">I${String(c.id).padStart(2,'0')}</span><span class="type">${c.type}</span><time class="callTime">${time(c.at)}</time></div>${incidentBadge(mission)}<h3>${escapeHtml(displayName(c))}</h3><p>${c.address}</p>${c.status!=='closed'&&victimHint(c)!=='Pas de victime signalée'?`<p class="victimLine">${victimHint(c)}</p>`:''}${engaged.length?`<div class="callUnits" aria-label="Secours engagés">${engaged.sort((a,b)=>a.id.localeCompare(b.id,'fr',{numeric:true})).map(e=>`<span class="${['scene','transport','hospital'].includes(e.status)?'onScene':''}" title="${e.id} · ${statusText(e)}">${e.id}</span>`).join('')}</div>`:''}<div class="missionAlerts">${c.accessClosed&&c.reconComplete?'<span class="accessBanner">⚠ Accès fermé · concours nécessaire</span>':''}${c.evolutionState?`<span class="pendingReinforcement">⚠ ${escapeHtml(c.evolutionState)}</span>`:''}${c.reinforcementAlerts?.length?'<span class="pendingReinforcement">⚠ Renfort demandé</span>':''}${c.playerReinforced?'<span class="reinforceBadge" title="Renfort demandé">R</span>':''}${c.complication?.status==='decision'?'<span class="pendingReinforcement">⚠ Décision de sauvetage attendue</span>':''}</div>${c.victimCount?`<p>${victimSummary(c)}</p>`:''}${patientHealthPanel(c,{compact:true})}${mission.detail?`<p class="missionDetail">${mission.detail}</p>`:''}${c.type==='INC'?fireBar(c,engines,true):c.progress?`<div class="progress"><i style="width:${c.progress*100}%"></i></div>`:''}</button>`;
}
function renderUI(){syncSalle(state,engines);renderRolePanel();renderRadioBanner();const e=selected(),c=callNow(),cg=engines.find(x=>x.kind==='VLCG'),agres=state.role==='agres',unit=agres?myEngine():state.role==='salle'?(salleCar()?.status==='ready'?null:salleCar()):cg,playerName=agres?agresLabel(state,unit):hasRole(state)?roleLabel(state):playerLabel(state.playerProfile);$('captainName').textContent=playerName;$('captainCard').title=playerName+(agres?(unit?` · vous · suivre ${unit.id}`:' · vous · en attente de déclenchement'):state.role==='salle'?(unit?' · suivre le VL CODIS':' · salle opérationnelle · voir le bâtiment'):' · vous · suivre le VLCG');$('captainCard').ariaLabel=$('captainCard').title;$('captainStatus').textContent=state.role==='salle'&&!unit?'En salle':unit?statusText(unit):'En attente de déclenchement';$('captainCard').classList.toggle('trafficBlocked',!!unit?.trafficWaiting&&!!unit?.path);$('clock').textContent=time(state.minute);{const pace=paceOf(state);for(const b of $('speed').querySelectorAll('[data-pace]'))b.setAttribute('aria-pressed',String(Number(b.dataset.pace)===pace));}$('shiftProgress').style.width=Math.min(100,(state.minute-state.shiftStart)/SHIFT.duration*100)+'%';setMarkup($('daySummary'),daySummary(state));$('received').textContent=state.calls.filter(c=>c.at>=state.shiftStart).length;$('completed').textContent=state.calls.filter(c=>!c.abandoned&&c.closedAt>=state.shiftStart).length;const open=state.calls.filter(c=>c.status!=='closed');$('count').textContent=String(open.length).padStart(2,'0');setMarkup($('callList'),state.incoming.map(c=>`<div class="incomingCall"><b>☎ Appel entrant n° ${c.phoneId}</b><p>${c.qualifiedBy?'Qualifié · création de l’intervention…':'Opérateur en ligne…'}</p><span>Qualification par les opérateurs de la salle</span></div>`).join('')+open.map(renderCall).join('')||'<div class="empty">Aucun appel en attente.<br>Le centre reste disponible.</div>');
 const atCis=state.roster.filter(p=>personAtCis(p,engines));setMarkup($('staff'),staffBadge(standbyStaff())+`<span class="staffDetail">${atCis.filter(p=>p.kind==='SPP').length} SPP · ${atCis.filter(p=>p.kind==='SPV').length} SPV au CIS${state.roster.some(p=>p.outing)?' · '+state.roster.filter(p=>p.outing).length+' au sport':''}<br>${GRADES[state.playerProfile.grade]} ${atCis.some(p=>p.role==='captain')?'au CIS':cg.atResidence?'à domicile':cg.call?'engagé':'en trajet'}</span>`);const standby=standbyStaff(),level=staffLevel(standby),reachedTwo=standby===2&&(state.staffWarningCount==null||state.staffWarningCount>2);if(level>(state.staffWarningLevel||0)||reachedTwo)log(`${GRADES[state.playerProfile.grade]} — ${standby<=2?'effectif critique':'effectif réduit'} : ${standby} équipiers disponibles. Pensez au rappel SPV.`,true);state.staffWarningLevel=level;state.staffWarningCount=standby;$('dismissSpv').disabled=!state.roster.some(p=>p.present&&p.kind==='SPV');const fleetUnits=kinds=>engines.filter(x=>kinds.includes(x.kind)&&!x.localVolunteer&&(!x.mutualAid||x.status!=='ready')&&onFleetBase(fleetBase||'centre',x));$('fleetTitle').textContent=FLEET_BASES[fleetBase]?.title||'Tous les moyens';$('fleetSidebar').classList.toggle('foreignBase',!!fleetBase&&fleetBase!=='centre');$('fleetSidebar').classList.toggle('baseShown',!!fleetBase);$('fleetSidebar').classList.toggle('policeBase',fleetBase==='police');// Vue d'ensemble : tous les moyens de tous les sites, engagés d'abord, puis disponibles par site, puis en retour.
const baseOf=x=>x.localVolunteer?'CIS Sud':x.external&&x.kind==='SAMU'?'SAMU · CH':isSalleVehicle(x)?'CODIS':x.external?'Renfort extérieur':'CIS Centre';
// Engin du CIS Sud armable : assez de volontaires joignables pour son équipage.
const volunteersReady=x=>x.status==='ready'&&localVolunteersFree(engines,state.minute,state.citySeed)>=x.size;
const overviewCard=x=>{const engaged=x.call!=null||['transport','hospital'].includes(x.status),available=x.localVolunteer?volunteersReady(x):canEngage(x)&&(x.external||x.crew||(x.dedicated?state.roster.some(p=>p.present&&!p.engine&&p.role===(x.kind==='VLI'?'nurse':'captain')):state.freeStaff>=x.size));const raw=statusText(x),status=x.localVolunteer?(/insuffisant/.test(raw)?'SPV à rappeler':raw):x.status==='ready'&&!available?'Non armé — effectif insuffisant':raw;const tone=engaged?(['transport','hospital'].includes(x.status)?'isTransport':'isEngaged'):available?(x.status==='ready'||x.outing?'isAvailable':'isReturning'):(x.status==='ready'?'isUnarmed':'isUnavailable');return `<button data-engine="${x.id}" title="${x.id} · ${status} · ${baseOf(x)}" class="fleetCard ${tone} ${x.trafficWaiting&&x.path?'trafficBlocked':''}"><span class="mini">${x.id.replace('Jardins','Sud')}</span><span class="fleetInfo">${status}<span class="crew">${baseOf(x)}</span></span></button>`;};
const policeOverviewCard=v=>{const engaged=v.call!=null,tone=engaged?'isEngaged':v.status==='returning'?'isReturning':'isAvailable',status=policeStatusText(v);return `<button data-police-unit="${v.id}" title="${v.id} · ${status}" class="fleetCard ${tone}"><span class="mini">${v.id}</span><span class="fleetInfo">${status}<span class="crew">${escapeHtml(POLICE_FORCES[v.force]?.label||v.force)}</span></span></button>`;};
const overviewFleet=()=>{const all=engines.filter(x=>isSalleVehicle(x)?state.role==='salle':x.localVolunteer||!(x.mutualAid&&x.status==='ready')),cop=police.units.filter(v=>!v.retired),isEngaged=x=>x.call!=null||['transport','hospital'].includes(x.status),sortUnits=(a,b)=>a.id.localeCompare(b.id,'fr',{numeric:true}),group=(title,cards,n)=>n?`<section class="fleetGroup" style="--rows:${Math.max(1,Math.ceil(n/2))}"><h3>${title} <span>${n}</span></h3><div class="fleetGroupCards">${cards}</div></section>`:'';const engaged=all.filter(isEngaged).sort(sortUnits),copEngaged=cop.filter(v=>v.call!=null);const sites=['CODIS','CIS Centre','CIS Sud','SAMU · CH','Renfort extérieur'].map(site=>{const list=all.filter(x=>!isEngaged(x)&&(x.status==='ready'||x.outing&&!x.outing.short)&&baseOf(x)===site).sort(sortUnits);return group(`Disponibles · ${site}`,list.map(overviewCard).join(''),list.length);}).join('');const copFree=cop.filter(v=>v.call==null&&v.status!=='returning'&&!v.parked),copPosts=policeWaiting(cop,POLICE_FORCES),back=all.filter(x=>!isEngaged(x)&&x.status!=='ready'&&!(x.outing&&!x.outing.short)).sort(sortUnits),copBack=cop.filter(v=>v.call==null&&v.status==='returning');return group('Engagés',engaged.map(overviewCard).join('')+copEngaged.map(policeOverviewCard).join(''),engaged.length+copEngaged.length)+sites+group('Disponibles · Police',copFree.map(policeOverviewCard).join('')+copPosts.join(''),copFree.length+copPosts.length)+group('En retour ou indisponibles',back.map(overviewCard).join('')+copBack.map(policeOverviewCard).join(''),back.length+copBack.length);};
setMarkup($('fleet'),!fleetBase?overviewFleet():fleetBase==='police'?policeFleet(police.units,POLICE_FORCES,policeReserve()):[['Secours à personne',['VSAV','SAMU']],['Incendie · secours routier',['FPT','VSR','CCF']],['Appui',['EPA','VTU','VPL','PC']]].filter(([,kinds])=>fleetUnits(kinds).length).map(([title,kinds])=>`<section class="fleetGroup" style="--rows:${Math.max(1,Math.ceil(fleetUnits(kinds).length/2))}"><h3>${title}</h3><div class="fleetGroupCards">${fleetUnits(kinds).sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind)||a.id.localeCompare(b.id,'fr',{numeric:true})).map(x=>{const available=canEngage(x)&&(x.external||x.crew||(x.dedicated?state.roster.some(p=>p.present&&!p.engine&&p.role===(x.kind==='VLI'?'nurse':'captain')):state.freeStaff>=x.size));const status=x.status==='ready'&&!available?'Non armé — effectif insuffisant':statusText(x);return`<button data-engine="${x.id}" title="${x.id} · ${status}" class="fleetCard ${['transport','hospital'].includes(x.status)?'isTransport':''} ${x.call&&x.call===selectedCall?'isEngaged':''} ${x.trafficWaiting&&x.path?'trafficBlocked':''} ${available?(x.status==='ready'||x.outing?'isAvailable':'isReturning'):(x.status==='ready'?'isUnarmed':'isUnavailable')}"><span class="mini">${x.id}</span><span class="fleetInfo">${status}<span class="crew">${x.dedicated?(x.kind==='VLI'?'1 INFIRMIER':'CHEF DE CENTRE'):x.size+' PERSONNELS'}</span></span></button>`;}).join('')}</div></section>`).join('')+(fleetBase!=='sud'?'':`<section class="fleetGroup" style="--rows:2"><h3>CIS Sud · SPV</h3><div class="fleetGroupCards">${engines.filter(x=>x.localVolunteer).map(x=>`<button data-engine="${x.id}" class="fleetCard ${x.status==='ready'?(volunteersReady(x)?'isAvailable':'isUnarmed'):x.status==='returning'?'isReturning':['transport','hospital'].includes(x.status)?'isTransport':'isUnavailable'}"><span class="mini">${x.id.replace('Jardins','Sud')}</span><span class="fleetInfo">${statusText(x)}<span class="crew">${x.size} SPV</span></span></button>`).join('')}</div></section>`));$('vehicleIcon').textContent=e.id;$('selectedName').textContent=e.name;$('selectedStatus').textContent=statusText(e);$('crewSize').textContent=e.dedicated?(e.kind==='VLI'?'1 INFIRMIER':'CHEF DE CENTRE'):e.size+' PERS.';$('return').textContent=e.kind==='VLCG'&&isHomeTime(state.minute)?'Retour au domicile':'Retour au CIS';$('return').disabled=e.kind==='SAMU'||['refilling','maintenance','ready','hospital','transport','reconditioning','doctorTransit','awaitingEscortDeparture'].includes(e.status);$('move').disabled=e.kind==='SAMU'||!canEngage(e)||state.ended;$('extinguish').style.display='none';$('commandHint').textContent=moveMode?'Cliquez sur une rue pour y déplacer l’engin.':'Les moyens s’engagent depuis le panneau de l’intervention.';$('pauseBanner').hidden=!state.paused||state.ended;$('pause').setAttribute('aria-pressed',String(state.paused&&!state.ended));$('pause').textContent=state.ended?'▤':state.paused?'▶':'Ⅱ';$('pause').ariaLabel=state.ended?'Afficher le bilan de garde':state.paused?'Reprendre la garde':'Mettre en pause';$('pause').title=$('pause').ariaLabel;$('logCount').textContent=state.logs.length;const arriving=(state.recallRequests||[]).filter(r=>r.status==='enroute');$('volunteerArrivals').hidden=!arriving.length;$('volunteerArrivals').textContent=arriving.length?`${arriving.length} SPV en approche · ${arriving.filter(r=>['walking','changing'].includes(r.phase)).length} au parking / vestiaires`:'';for(const [id,level] of [['recallDuty',1],['recallAll',2]]){const b=$(id),r=recallButtonState(state,level);b.disabled=r.disabled;b.title=r.label;b.ariaLabel=r.label;const label=b.querySelector?.('i');if(label)label.textContent=r.label;b.classList.toggle('recallActive',r.active);}$('recall').disabled=state.ended;const reinforcementCount=(state.recallRequests||[]).filter(r=>r.status==='enroute').length;$('recall').title=reinforcementCount?`${reinforcementCount} SPV en route`:'Voir les renforts SPV';$('recall').ariaLabel=$('recall').title;{const agres=state.role==='agres',block=agres?agresSkipBlocked():nextCallBlock(),label=agres?'Avancer jusqu’au prochain déclenchement de votre engin':'Avancer le temps jusqu’au prochain appel prévu';$('nextCall').disabled=!!block;$('nextCall').title=block||label;$('nextCall').ariaLabel=block||label;}const el=$('logList');if(!el._lastEntry||el._lastEntry!==state.logs.at(-1)){const bottom=el.scrollHeight-el.scrollTop-el.clientHeight<40;el.innerHTML=state.logs.slice(-60).map(l=>`<div class="log"><time>${time(l.at)}</time>${escapeHtml(l.message)}</div>`).join('');el._lastEntry=state.logs.at(-1);if(bottom)el.scrollTop=el.scrollHeight;}renderIncident();renderVehiclePanel();if(reinforcementsOpen&&$('modal').open){setMarkup($('recallStatus'),volunteerStatus(state));if($('localVolunteerStatus'))setMarkup($('localVolunteerStatus'),localStationPanel(engines,state.minute,state.citySeed));}}
$('incidentPanel').addEventListener('toggle',ev=>{if(ev.target.matches?.('.radioDetails')){const c=callNow();if(c)c.radioExpanded=ev.target.open;}},true);
$('incidentPanel').onchange=ev=>{if(ev.target.matches?.('[data-priority]')){const c=callNow();if(c?.reconComplete&&PRIORITIES[ev.target.value]){c.priority=ev.target.value;radio(c,state.minute,'Vous · capitaine','Ordre : '+PRIORITIES[c.priority],log);renderUI();}}};
$('incidentPanel').onclick=ev=>{{const o=ev.target.closest('[data-orientation]');if(o){const c=callNow();if(c&&HOSPITALS[o.dataset.orientation]){c.orientation=o.dataset.orientation;log(`Intervention n°${c.id} : victime grave orientée vers le ${HOSPITALS[c.orientation].label}.`);renderIncident();}return;}}if(ev.target.closest('[data-specialist]')){const result=specialists.request(state,callNow());log(result.error||result.message,!!result.error);renderUI();return;}if(ev.target.closest('[data-group-transport]')){const c=callNow();c.groupTransport=!c.groupTransport;log(c.groupTransport?'Transport groupé décidé : deux victimes légères par VSAV.':'Transport groupé annulé.');renderUI();return;}const policeButton=ev.target.closest('[data-police]');if(policeButton){const result=police.request(state,callNow(),policeButton.dataset.police);log(result.error||result.message,!!result.error);renderUI();return;}{const b=ev.target.closest('[data-notify-smur]');if(b){notifySmur(callNow(),b.dataset.smurId||null);return;}}if(ev.target.closest('[data-abandon-incident]')){const c=callNow();if(c&&abandonArmed?.id===c.id&&performance.now()<abandonArmed.until){abandonArmed=null;abandonIncident(c);}else if(c){abandonArmed={id:c.id,until:performance.now()+4000};log('Abandon de l’intervention n°'+c.id+' : cliquez encore sur la corbeille pour confirmer.',true);renderIncident();setTimeout(()=>{if(abandonArmed?.id===c.id&&performance.now()>=abandonArmed.until){abandonArmed=null;renderIncident();}},4100);}return;}const place=ev.target.closest('[data-placement]'),choice=ev.target.closest('[data-placement-choice]');if(place){const e=engines.find(e=>e.id===place.dataset.placement);if(e)openPlacement(e);return;}if(choice){const e=engines.find(e=>e.id===choice.dataset.placementUnit);if(e)choosePlacement(e,Number(choice.dataset.placementChoice));return;}if(ev.target.closest('[data-placement-close]')){closePlacement();renderIncident();return;}if(ev.target.closest('[data-garage]')){setGarage(true);return;}const rescue=ev.target.closest('[data-rescue]');if(rescue){const c=callNow();const error=chooseRescue(c,rescue.dataset.rescue,engines,state.minute,(sender,msg,urgent)=>radio(c,state.minute,sender,msg,log,urgent));if(error)log(error,true);renderUI();return;}if(ev.target.closest('[data-ack-radio]')){const c=callNow();if(c){c.radioAlert=null;c.reinforcementAlerts=[];}renderUI();return;}if(ev.target.closest('[data-captain-go]')){engageUnits(['VLCG']);return;}if(ev.target.closest('[data-salle-go]')){engageUnits([SALLE_VEHICLE]);return;}if(ev.target.closest('[data-radio-report]')){const c=callNow();if(c&&state.minute>=(c.nextReportAt||0)){c.nextReportAt=state.minute+3;const unit=engines.find(e=>e.call===c.id&&e.status==='scene'),report=unit?situationWithMeans(c,engines):null;if(report)c.meansReport=report.key;radio(c,state.minute,unit?.id||'Centre',report?.message||'Aucun moyen encore sur les lieux.',log);renderUI();}return;}if(ev.target.closest('[data-close-incident]')){incidentPanelOpen=false;renderIncident();return;}if(ev.target.closest('[data-recall]')){const e=engines.find(e=>e.id===ev.target.closest('[data-recall]').dataset.recall);if(e)orderReturnToCis(e);renderUI();return;}if(ev.target.closest('[data-departure-engage]')){const c=callNow();const plan=c&&playerDeparture(c);if(plan?.ids.length)engageUnits(plan.ids);else log('Aucun moyen disponible pour ce départ type.',true);return;}if(ev.target.closest('[data-departure-edit]')){const c=callNow();if(c)openDepartureEditor(c);return;}const choose=ev.target.closest('[data-choose]'),track=ev.target.closest('[data-track]'),work=ev.target.closest('[data-work]');if(choose){const id=choose.dataset.choose;engageUnits([id]);}else if(track){selectEngine(engines.find(e=>e.id===track.dataset.track));setGarage(false);follow=true;$('follow').classList.add('active');}else if(work){const e=engines.find(e=>e.id===work.dataset.work);if(e&&e.status==='scene'&&e.call===selectedCall){state.selected=e.id;vehiclePanelOpen=true;incidentPanelOpen=false;renderIncident();renderVehiclePanel();const command=work.dataset.command;if(command){const control=$('vehiclePanel').querySelector('[data-'+command+(work.dataset.commandValue?'="'+work.dataset.commandValue+'"':'')+']');control?.focus();control?.scrollIntoView({block:'nearest'});}}}else if(ev.target.closest('[data-confirm]'))engageUnits();else if(ev.target.closest('[data-focus]'))selectIncident(selectedCall);};
$('captainCard').onclick=()=>{if(state.role==='salle'&&salleCar()?.status==='ready'){setGarage(false);follow=false;$('follow').classList.remove('active');vehiclePanelOpen=false;incidentPanelOpen=false;renderIncident();renderVehiclePanel();controls.target.set(salleRoom.target[0],0,salleRoom.target[1]);camera.position.set(...salleRoom.eye);renderUI();return;}const unit=state.role==='agres'?myEngine():state.role==='salle'?salleCar():engines.find(e=>e.kind==='VLCG');if(unit){selectEngine(unit);vehiclePanelOpen=true;incidentPanelOpen=false;}renderUI();};
const focusPost=key=>{const view=policeView(key),base=fleetBase;follow=false;$('follow').classList.remove('active');vehiclePanelOpen=false;incidentPanelOpen=false;renderIncident();renderVehiclePanel();setGarage(false);controls.target.set(...view[0]);camera.position.set(...view[1]);showFleetBase(base);renderUI();};
$('fleet').onclick=ev=>{const post=ev.target.closest('[data-post-focus]');if(post){focusPost(post.dataset.postFocus);return;}const reserve=ev.target.closest('[data-police-force]');if(reserve){const result=police.request(state,callNow(),reserve.dataset.policeForce);log(result.error||result.message,!!result.error);renderUI();return;}const unit=police.units.find(v=>v.id===ev.target.closest('[data-police-unit]')?.dataset.policeUnit);if(unit){if(unit.model.visible!==false){follow=false;$('follow').classList.remove('active');controls.target.copy(unit.model.position);camera.position.copy(unit.model.position).add(new T.Vector3(22,27,32));}openPoliceUnit(unit);return;}const b=ev.target.closest('[data-engine]');if(!b)return;const e=engines.find(e=>e.id===b.dataset.engine),base=fleetBase;selectEngine(e);setGarage(false);showFleetBase(base);follow=true;vehiclePanelOpen=true;incidentPanelOpen=false;controls.target.copy(e.model.position);camera.position.copy(e.model.position).add(new T.Vector3(22,27,32));renderUI();};
$('callList').onclick=ev=>{const b=ev.target.closest('[data-call]');if(b){selectIncident(Number(b.dataset.call));}};$('respond').onclick=respond;$('return').onclick=()=>{orderReturnToCis(selected());renderUI();};$('move').onclick=beginManualPlacement;$('extinguish').onclick=()=>{selected().workActive=true;log('FPT — lance établie. Extinction en cours.',true);renderUI();};$('resumeGame').onclick=()=>{if(state.ended||$('modal').open)return;state.paused=false;renderUI();};$('pause').onclick=()=>{if(state.ended){endShift();return;}state.paused=!state.paused;renderUI();};$('speed').onclick=ev=>{const pace=Number(ev.target.closest('[data-pace]')?.dataset.pace);if(!pace)return;state.speedMode='auto';state.pace=pace;renderUI();};
$('follow').onclick=()=>{setGarage(false);follow=!follow;$('follow').classList.toggle('active',follow);};$('night').onclick=()=>{nightOverride=!lastNight;};renderer.domElement.addEventListener('pointermove',ev=>{if(down&&down.button===0&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>6){follow=false;$('follow').classList.remove('active');}});$('collapseCalls').onclick=()=>{document.querySelector('.dispatch').classList.toggle('collapsed');$('collapseCalls').textContent=document.querySelector('.dispatch').classList.contains('collapsed')?'+':'−';};$('codisToggle').onclick=()=>openCodis();$('journalToggle').onclick=()=>$('journal').classList.toggle('hidden');$('closeJournal').onclick=()=>$('journal').classList.add('hidden');
function quickRecall(level){const n=requestVolunteers(state,level);if(n)sound('selective');log(`${level===1?'Astreinte':'Rappel général'} : ${n} SPV en route.`,true);renderUI();}
$('recallDuty').onclick=()=>quickRecall(1);$('recallAll').onclick=()=>quickRecall(2);
let reinforcementsOpen=false;function showReinforcements(){reinforcementsOpen=true;modal(volunteerPanel(state)+'<div id="localVolunteerStatus">'+localStationPanel(engines,state.minute,state.citySeed)+'</div><div class="actions"><button id="viewMainCis">Voir le CIS</button><button id="viewCisInterior">Espaces de vie</button><button id="viewVolunteerCis">Voir le CIS Sud</button></div>');$('viewMainCis').onclick=()=>{life.setInterior(false);$('modal').close();setGarage(true);};$('viewCisInterior').onclick=()=>{life.setInterior(true);$('modal').close();follow=false;controls.target.set(-70,0,32);camera.position.set(-35,50,80);};$('viewVolunteerCis').onclick=()=>{$('modal').close();follow=false;controls.target.set(240,0,220);camera.position.set(280,45,175);};$('modalContent').querySelectorAll('[data-recall-level]').forEach(b=>b.onclick=()=>{const level=Number(b.dataset.recallLevel),n=requestVolunteers(state,level);sound('selective');log(`${level===1?'Rappel astreinte':'Appel général'} : ${n} SPV en route.`,true);showReinforcements();});$('recallStatus').onclick=ev=>{const team=ev.target.closest('[data-release-team]');if(team){releaseVolunteerTeam(state,team.dataset.releaseTeam);volunteerTravel.sync();log('Équipe SPV libérée : retour au domicile des disponibles, après mission pour les engagés.');showReinforcements();return;}const b=ev.target.closest('[data-cancel-recall]');if(b){cancelVolunteer(state,Number(b.dataset.cancelRecall));showReinforcements();}};}
function modal(html){$('modalContent').innerHTML=html;$('modal').showModal();$('modalContent').querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{reinforcementsOpen=false;$('modal').close();});}
function openComposer(onBack=null,local=false){return openStationMenu(state,local?volunteerFleet:fleet,rows=>{if(local)pendingSouthRows=rows;else pendingStationRows=rows;return refreshStation();},onBack,configureServiceSignals,{switchStation:()=>openComposer(onBack,!local)});}
function showShiftBrief(){
 const wasPaused=state.paused;state.paused=true;cameraKeys.clear();releaseHeldSiren();
 const remembered=loadRole(),picking=!state.roleChosen&&state.minute-state.shiftStart<15;
 modal(shiftBriefHtml(state,picking?rolePicker(remembered?remembered.role:'salle',engines,remembered?.engine||ANY_ENGINE,!!remembered?.scene):''));const dialog=$('modal');
 // La croix et Échap prennent aussi le poste affiché : sinon le joueur se retrouve sans personnage, avec les flèches sur la carte.
 const take=(strict=false)=>{if(!picking||state.roleChosen)return true;const root=$('modalContent');if(!strict&&!root.querySelector('[name=playerRole]'))return true;const role=root.querySelector('[name=playerRole]:checked')?.value||null,picked=pickedPosts(root);if(strict&&role==='agres'&&!picked.length){root.querySelector('.rolePostsError').hidden=false;return false;}const engine=picked.length?picked:ANY_ENGINE;chooseRole(state,role,engine);state.salleScene=role==='salle'&&!!$('roleScene')?.checked;if(role)saveRole(role,engine,undefined,state.salleScene);state.roleChosen=true;applyRoleView(true);return true;};
 dialog.addEventListener('close',()=>{take();state.paused=wasPaused||state.ended;renderUI();},{once:true});
 if(picking)wirePosts($('modalContent'));
 $('modalContent').querySelector('[data-brief-start]').onclick=()=>{if(!take(true))return;if(!state.dayPlan&&!state.calls.length)prepareDay(state,{seed:Math.floor(Math.random()*4294967296),weather:state.conditions.key,profile:'balanced',mode:'guard'});dialog.close();};$('modalContent').querySelector('[data-brief-start]').focus?.({preventScroll:true});renderUI();
}
// Chaque poste garde ses vues : salle sur la ville, caserne sur sa remise, chef d'agrès derrière son personnage.
const viewShift={at:null,to:null,moving:false};
const agresWalk=createWalk();let agresSpeed=0,agresStride=0;
let agresAvatar=null,agresFollowed=null,agresIndoors=false,agresWalkTo=null,agresWalkMode=false,agresBoarding=false,agresPlaced=false,agresSpawn=null,agresDrive=null;
// Chef d'agrès : l'engin attend que le joueur soit monté avant de partir ou de quitter les lieux.
const agresAboard=e=>!!e&&state.agresAboard===e.id;
function agresHolds(e){return state.role==='agres'&&!!e&&e.id===state.playerEngine&&!e.onRound&&!agresAboard(e);}
// Tournée des poteaux : le chef d'agrès part avec son équipage, sans alerte, et reste ainsi disponible en route.
function agresRides(e){state.agresAboard=e.id;if(agresAvatar)agresAvatar.visible=false;agresBoarding=false;agresWalkTo=null;agresWalkMode=false;}
function agresDoorDistance(e){if(!e||!agresAvatar)return null;const d=cabDoor(e);return Math.hypot(d[0]-agresAvatar.position.x,d[1]-agresAvatar.position.z);}
// À bord, le panneau de commande de l'engin s'ouvre de lui-même ; la fiche du joueur, en haut, le rouvre.
// Véhicule du joueur sélectionné : les patrouilles ont leur propre panneau.
function agresSelect(e){if(e.kind==='POLICE'){selectedPolice=e.id;return;}state.selected=e.id;selectedPolice=null;}
function agresBoard(e){state.agresAboard=e.id;agresSelect(e);vehiclePanelOpen=true;incidentPanelOpen=false;if(agresAvatar)agresAvatar.visible=false;agresBoarding=false;agresWalkTo=null;agresWalkMode=false;renderer.domElement.style.cursor='';log(`${e.id} — ${serviceWords(e).chief} à bord.`);}
// Le joueur gare son engin aux flèches ; la place retenue devient celle d'où il repartira.
let planted=null;
function parkObstacles(e){planted??=[...plantedObstacles(world),...streetFurniture];return [...vehicleObstacles().filter(m=>m!==e.model),...planted.filter(o=>Math.hypot(o.position.x-e.model.position.x,o.position.z-e.model.position.z)<30)];}
function startParking(e,c){const error=parkError(e,c);if(error){log(error,true);return;}agresWalk.clear();agresDrive={id:e.id,speed:0,steer:0,warned:0};follow=true;$('follow').classList.add('active');}
function endParking(){
 const e=agresDrive&&agresDrive.id===myEngine()?.id?myEngine():null;agresDrive=null;agresWalk.clear();if(!e||e.status!=='scene'||e.path)return;
 e.parking={...parkedAt(e.model,vehicleObstacles().filter(m=>m!==e.model)),chosen:true};e.tacticalPlacement=null;if(e.kind!=='POLICE')e.sceneParking=e.parking;
}
function tickParking(e,c,dt,keys){
 if(!agresDrive)return;
 if(agresDrive.id!==e?.id||!agresAboard(e)||parkError(e,c)){endParking();renderUI();return;}
 const reason=driveStep(e.model,agresDrive,keys,dt,{others:parkObstacles(e),center:c.actionPoint||c.target});
 if(reason&&Date.now()-agresDrive.warned>2500){agresDrive.warned=Date.now();log(reason);}
}
function agresAlight(e){if(!agresAboard(e)||!engineStopped(e))return false;endParking();state.agresAboard=null;const d=cabDoor(e);if(agresAvatar){agresAvatar.position.set(d[0],0,d[1]);agresAvatar.visible=true;agresPlaced=true;}else{agresSpawn=d;agresPlaced=false;}log(`${e.id} — le ${serviceWords(e).chief} descend de l’engin.`);return true;}
// Flèches : à pied le personnage marche ; à bord d'un engin arrêté, quel que soit son état, il descend puis marche ; s'il roule, le jeu dit pourquoi il ne bouge pas.
let arrowTold=-Infinity;
function agresArrow(key,repeat=false){
 if(agresAvatar?.visible||agresDrive){agresWalk.press(key);return;}
 const e=myEngine();if(repeat||!agresAboard(e))return;
 if(agresAlight(e)){agresWalk.press(key);renderUI();return;}
 if(performance.now()-arrowTold<4000)return;arrowTold=performance.now();
 bannerNow(`Vous êtes à bord de ${e.id}, qui roule : vous pourrez marcher dès qu’il sera arrêté.`);
}
function applyRoleView(starting=false){
 if(document.body?.dataset)document.body.dataset.role=state.role||'';
 if(!hasRole(state))return;
 log(`Prise de poste : ${state.role==='agres'?serviceWords(myEngine()).post:roleLabel(state)}${manyPosts(state)?` · ${state.agresPosts.join(', ')}`:''}. Ce que votre poste ne gère pas est confié à l’IA.`);
 if(starting&&state.role==='caserne')setGarage(true);
 // Police : la garde commence à bord, en patrouille.
 if(starting&&state.role==='agres'&&serviceOf(myEngine())==='police'){agresRides(myEngine());selectEngine(myEngine());}
 else if(starting&&state.role==='agres'&&(!myEngine()||serviceOf(myEngine())==='pompiers')){const e=myEngine(),at=agresPlaced&&agresAvatar?[agresAvatar.position.x,agresAvatar.position.z]:agresSpawn||(e?[e.model.position.x+3,e.model.position.z+3]:agresPose(null,null,0).point);setGarage(false);follow=true;$('follow').classList.add('active');controls.target.set(at[0],1,at[1]);camera.position.set(at[0]+7,19,at[1]+21);}
 else if(starting&&state.role==='agres'){const at=myEngine().model.position;setGarage(false);controls.target.set(at.x,1,at.z);camera.position.set(at.x+13,15,at.z-24);}
 renderUI();
}
function playerDeparture(c){return planDeparture(c,engines,state,missingKinds(c,engines));}
function policeReserve(){
 const c=callNow(),open=c&&c.status!=='closed'&&c.siteCompletedAt==null;
 return ['BAC','GN'].filter(force=>!open||areaForces(c).includes(force)).map(force=>({force,delay:concoursDelay(force,state.minute,police.units.filter(v=>!v.retired&&v.force===force&&v.call).length),target:open?c.id:null,engaged:open&&police.units.some(v=>!v.retired&&!v.opj&&v.call===c.id&&v.force===force),locked:!handles(state,'police')}));
}
function myEngine(){
 if(state.role==='agres'&&serviceOfId(state.playerEngine)==='police'){const id=state.playerEngine,unit=police.units.find(v=>v.id===id&&!v.retired)||police.standing(forceOfId(id));if(unit.id!==id){if(state.agresAboard===id)state.agresAboard=unit.id;state.playerEngine=unit.id;}return unit;}
 return engines.find(e=>e.id===state.playerEngine)||null;
}
// Moyens d'une intervention, patrouilles comprises pour un poste de police.
const agresUnits=()=>[...engines,...police.units.filter(v=>!v.retired)];
function agresAction(action){
 const e=myEngine(),c=state.calls.find(c=>c.id===e?.call);
 if(action==='radio'||action.startsWith('radio:')){const own=myEngine(),m=own?.pendingRadio?.splice(Number(action.slice(6))||0,1)[0];if(m){const call=state.calls.find(x=>x.id===m.callId);if(call)playerRadio(call,own.id,m.message,m.urgent);renderUI();}return;}
 if(action==='status'){const own=myEngine(),p=own?.pendingStatus;if(p){own.pendingStatus=null;const call=state.calls.find(x=>x.id===p.callId);state.statusSending=true;try{if(call)radio(call,state.minute,own.id,p.text,log);else log(`${own.id} — ${p.text}`,true);}finally{state.statusSending=false;}renderUI();}return;}
 if(action.startsWith('vsav:')){const own=myEngine(),key=action.slice(5);if(own?.vsavAwait===key){(own.vsavSteps??={})[key]=true;own.vsavAwait=null;renderUI();}return;}
 if(action.startsWith('police:')){policeAction(e,c,action.slice(7));renderUI();return;}
 if(action.startsWith('smur:')){smurAction(e,c,action.slice(5));renderUI();return;}
 if(action==='park'){if(agresDrive)endParking();else if(e&&agresAboard(e))startParking(e,c);renderUI();return;}
 if(action==='refill'){if(e)roadRefill.toggle(e);renderUI();return;}
 if(action==='next'){if(!agresSkipBlocked())skipToDeparture();renderUI();return;}
 if(action==='call'){if(c)selectIncident(c.id);return;}
 if(action==='reinforce'){if(c&&vlcgLeads(e,c)){log('Le VLCG dirige l’intervention : c’est lui qui demande les renforts.',true);return;}if(c){selectedCall=c.id;openReinforcementRequest();}return;}
 if(action==='walk'){if(agresAboard(e)){log('Descendez d’abord de l’engin.',true);return;}agresWalkMode=!agresWalkMode;renderer.domElement.style.cursor=agresWalkMode?'crosshair':'';if(agresWalkMode)log('Cliquez sur la carte pour déplacer votre personnage, autant de fois que voulu. Échap pour arrêter.');renderUI();return;}
 if(action==='board'){if(!e||agresAboard(e))return;if(!engineStopped(e)){log('L’engin roule : attendez son arrêt pour monter.',true);return;}const d=agresDoorDistance(e);if(d!=null&&d<=BOARD_RANGE)agresBoard(e);else{agresBoarding=true;agresWalkTo=cabDoor(e);}renderUI();return;}
 if(action==='alight'){if(e&&!agresAlight(e))log('L’engin roule : attendez son arrêt pour descendre.',true);renderUI();return;}
 if(!e||!c||e.status!=='scene')return;
 // Dispositif quitté avant la fin : la salle envoie un autre engin s'il en reste un, jamais le même.
 if(action==='leave'){if(!c.surveillance)return;(c.leftBy??=[]).push(e.id);returnEngine(e);}
 else if(action==='recon'){c.reconLaunched=true;if(!agresAboard(e)&&agresAvatar){const p=e.model.position,dx=c.target[0]-p.x,dz=c.target[1]-p.z,d=Math.hypot(dx,dz)||1,walk=Math.max(0,Math.min(d-1,14));agresWalkTo=[p.x+dx/d*walk,p.z+dz/d*walk];agresBoarding=false;}}
 else if(action==='bilan'&&!c.prevention){if(airBusy()){log('Ondes occupées : attendez la fin du message en cours.');return;}const report=givesBilan(e,c)?codisBilan(e,c,engines):situationWithMeans(c,engines);c.bilanSent=true;c.meansReport=report.key;playerRadio(c,e.id,report.message);}
 else if(action==='samu'){if(airBusy()){log('Ondes occupées : attendez la fin du message en cours.');return;}const text=c.reconComplete&&givesBilan(e,c)&&samuBilan(e,c);if(text){e.samuBilan=c.id;playerRadio(c,e.id,text);}}
 else if(action==='lance+'||action==='lance-')setNozzle(e,'lance',(e.nozzles?.lance||0)+(action==='lance+'?1:-1));
 else if(action==='hydrant')toggleHydrant(e);
 else if(action==='extricate'){if(c.reconComplete&&c.extrication&&!c.extrication.done&&!c.extrication.ordered&&rescueTruck(e)){c.extrication.ordered=true;c.extrication.waiting=false;}}
 else if(action==='protect'){if(setFireProtection(e,c,!nozzleCount(e)))log(`${e.id} — ${nozzleCount(e)?'protection incendie : une lance en attente':'lance de protection incendie repliée'}.`);}
 else if(action==='access'){if(c.reconComplete&&c.accessClosed&&!c.accessTask){const opener=accessOpener(e,c,engines);if(opener){c.accessTask={unit:opener.id,at:state.minute};log(`${opener.id} — ouverture de l’accès en cours.`);}else log('Porte fermée : demandez un VTU, un FPT ou un VSR dans l’onglet Radio.',true);}}

 renderUI();
}
// Décisions du chef de bord : gestes sur les lieux, concours, compte rendu au 17, retour en patrouille.
function policeAction(e,c,key){
 if(serviceOf(e)!=='police'||!c||e.status!=='scene')return;
 if(key==='bac'){const result=police.request(state,c,'BAC');if(result.error)log(result.error,true);else{playerRadio(c,e.id,BAC_CALL);log(result.message);}return;}
 if(key==='quit'){police.leave(e,c);log(`${e.id} — reprise de la patrouille.`);return;}
 if(key==='report'&&airBusy()){log('Ondes occupées : attendez la fin du message en cours.');return;}
 if(policeOrder(e,c,key,state.minute)&&['report','opj'].includes(key))playerRadio(c,e.id,key==='opj'?OPJ_CALL:policeReport(c));
}
// Décisions du médecin SMUR : examen, soins, bilan au Centre 15, puis transport avec ou sans lui.
function smurAction(e,c,key){
 if(serviceOf(e)!=='samu'||!c||e.status!=='scene')return;
 const p=smurFocus(e,c,engines);
 if(key==='quit'){log(`${e.id} — aucune victime grave à prendre en charge.`);smurRegulation.leave(e);return;}
 if(!p)return;
 p.smur??={};
 if(key==='exam'){p.smur.exam=true;p.medicalUnit=e.id;}
 else if(key==='care')p.smur.care=true;
 else if(key==='report'){if(airBusy()){log('Ondes occupées : attendez la fin du message en cours.');return;}p.smur.report=true;playerRadio(c,e.id,smurReport(c,p));}
 else if(key==='escort'){p.smur.choice='escort';log(`${e.id} — escorte du VSAV prévue dès son départ.`);}
 else if(key==='carry')p.smur.choice='carry';
 else if(key==='leave'){
  p.smur.choice='leave';if(p.assignedTo===e.id){p.assignedTo=null;e.patientAssigned=false;e.patientProgress=0;}
  playerRadio(c,e.id,'Victime laissée au VSAV, transport non médicalisé.');
  if(!c.patients.some(q=>q.severe&&!q.medicalComplete&&!q.evacuated&&!q.deceased&&(!q.medicalUnit||q.medicalUnit===e.id)))smurRegulation.leave(e);
 }
}
// Fiche compacte de l'intervention du chef d'agrès : motif, adresse, victimes, renfort demandé et engins engagés.
function agresCallCard(c){
 const engaged=agresUnits().filter(x=>x.call===c.id&&!['returning','ready'].includes(x.status)).sort((a,b)=>a.id.localeCompare(b.id,'fr',{numeric:true})),hint=victimHint(c);
 return `<section class="agresCall"><div class="agresCallTitle"><span class="incidentIdentifier">I${String(c.id).padStart(2,'0')}</span><b>${escapeHtml(displayName(c))}</b>${c.playerReinforced?'<span class="reinforceBadge" title="Renfort demandé">R</span>':''}</div>${c.surveillance?`<p>${escapeHtml(surveillanceStatus(c,state.minute))}</p>`:''}${hint!=='Pas de victime signalée'?`<p class="victimLine">${hint}</p>`:''}${c.type==='INC'?fireBar(c,engines,true):''}${c.reinforcementAlerts?.length?'<p class="pendingReinforcement">⚠ Renfort demandé</p>':''}${engaged.length?`<div class="callUnits">${engaged.map(x=>`<span class="${['scene','transport','hospital'].includes(x.status)?'onScene':''}${x.id===state.playerEngine?' mine':''}" title="${escapeHtml(x.id+' · '+statusText(x))}">${escapeHtml(x.id)}</span>`).join('')}</div>`:''}<button class="agresOpenCall" data-agres="call">Ouvrir la fiche ›</button></section>`;
}
let agresTab='actions';
// Onglets de la tablette : ticket de départ, fiche bilan des victimes, moyens engagés.
function agresTabs(c,e){
 const t=m=>m==null?'—':time(m),engaged=agresUnits().filter(x=>x.call===c.id&&!['ready'].includes(x.status)).sort((a,b)=>a.id.localeCompare(b.id,'fr',{numeric:true}));
 const row=(k,v)=>`<div class="tabletRow"><span>${k}</span><b>${v}</b></div>`;
 const ticket=`<section class="tabletSheet"><h3>Ticket de départ</h3>${row('Intervention',`I${String(c.id).padStart(2,'0')}`)}${row('Motif',escapeHtml(displayName(c)))}${row('Appel',t(c.at))}${row('Départ',t(e?.alertAt))}${row('Arrivée',e?.sceneSince!=null?t(e.sceneSince):'En route')}${c.surveillance?row('Fin du dispositif',surveillanceEnd(c)):''}${row(serviceOf(e)==='pompiers'?'Piquet':'Équipe',e?.size?`${e.size} ${serviceWords(e).team}`:'—')}${row('Victimes',c.victimsKnown?String(c.victimCount||0):c.victimCount?'À confirmer':'Aucune signalée')}</section>`;
 const medical=givesBilan(e,c),seen=medical&&c.reconComplete?bilanPatient(e,c):null,signs=seen?vitals(c,seen):null;
 const lead=(signs?row('Conscience',signs.awareness)+row('Pouls',String(signs.pulse))+row('Tension',signs.pressure)+row('Saturation',signs.oxygen+' %')+row('Respiration',String(signs.breaths)):'')+(medical&&samuSent(e,c)?'<p class="tabletOk">✓ Bilan transmis au SAMU</p>':'')+(c.bilanSent?`<p class="tabletOk">✓ Bilan transmis ${medical?'au CODIS':'à la salle'}</p>`:'');
 const bilan=`<section class="tabletSheet"><h3>Fiche bilan</h3>${c.victimCount?(patientHealthPanel(c)||'<p>Victimes en cours de reconnaissance.</p>'):'<p>Aucune victime signalée.</p>'}${lead}</section>`;
 const moyens=`<section class="tabletSheet"><h3>Moyens engagés</h3>${engaged.map(x=>row(escapeHtml(x.id)+(x.id===state.playerEngine?' · vous':''),escapeHtml(statusText(x)))).join('')||'<p>Aucun moyen.</p>'}${c.playerRequests?.length?row('Renfort en attente',escapeHtml(c.playerRequests.join(', '))):''}</section>`;
 return {ticket,bilan,moyens};
}
// Tenue, bip et radio du personnage. outfit et vest restent vides tant que le joueur garde la tenue d'office.
const kit={tab:'',outfit:null,vest:null,service:'pompiers',pages:[],pick:0,air:null,alert:null};
const kitOutfit=e=>kit.outfit||agresOutfit(e),kitVest=e=>kit.vest??(kitOutfit(e)==='road'||!!e&&e.status!=='ready'&&state.calls.some(c=>c.id===e.call&&c.type==='AVP'));
export const agresKitState=()=>{const e=myEngine();return {tab:kit.tab,outfit:kitOutfit(e),vest:kitVest(e),worn:agresAvatar?.userData.look??null,pages:kit.pages};};
const agresPerson=e=>({aboard:agresAboard(e),distance:e&&agresAvatar?agresDoorDistance(e):null,walking:agresWalkMode,boarding:agresBoarding,engineWaiting:!!e&&agresHolds(e)&&(e.status==='departing'||!!e.controlWaiting?.includes('à bord')),callWaiting:agresAboard(e)&&e.status==='scene',parking:!!agresDrive,canPark:agresAboard(e)&&parkPhase(e,state.calls.find(c=>c.id===e.call)),parkError:agresAboard(e)?parkError(e,state.calls.find(c=>c.id===e.call)):null});
const vsavOrders=e=>e?.kind==='VSAV'&&e.patientAssigned&&e.patientTransportRequired!==false&&!e.patientWalking?VSAV_GATES.map(([,key,title,button])=>({key,title,button,done:!!e.vsavSteps?.[key],await:e.vsavAwait===key})):null;
// Tout ce que le personnage a à dire : statut, bilans et demandes, messages de son équipage.
function kitQueue(){const e=myEngine(),c=state.calls.find(c=>c.id===e?.call&&c.status!=='closed'&&!c.hydrantRound);return radioQueue({status:e?.pendingStatus,radio:e?.pendingRadio,reports:c?sceneOrders(e,c,engines).reports:[]});}
function renderAgresKit(){
 const panel=$('agresKit');panel.hidden=state.role!=='agres';if(panel.hidden)return;
 tickAlert(myEngine());tickPager(myEngine());
 const e=myEngine(),c=state.calls.find(c=>c.id===e?.call&&c.status!=='closed'&&!c.hydrantRound);setMarkup(panel,agresKit({alert:kit.alert,pick:kit.pick,air:kit.air,busy:airBusy(),orders:c?sceneOrders(e,c,engines,vsavOrders(e)):refillOrder(e),tab:kit.tab,engine:e,person:agresPerson(e),outfit:kitOutfit(e),vest:kitVest(e),pages:kit.pages,status:e?.pendingStatus,radio:e?.pendingRadio,reinforce:!!c&&c.siteCompletedAt==null&&!vlcgLeads(e,c),clock:time}));
}
// Au départ : la tenue de l'engin revient d'office et le bip affiche le message.
// Au départ, le joueur garde la tenue qu'il porte (le gilet reste réservé aux accidents) ; seul un changement de service (SAMU, police) impose l'uniforme.
function agresPaged(e,c){const service=serviceOf(e);kit.vest=null;if(kit.service!==service){kit.outfit=null;kit.service=service;}kit.pages.unshift({at:state.minute,engine:e.id,detail:displayName(c)+(c.address?', '+c.address:'')});kit.pages.length=Math.min(kit.pages.length,5);}
// Message que le joueur ne veut pas passer : retiré de l'écran, rien n'est transmis.
function agresDrop(index){
 const e=myEngine(),message=kitQueue()[index];
 if(!message||message.kept)return;
 if(message.key==='status')e.pendingStatus=null;else e.pendingRadio.splice(Number(message.key.slice(6)),1);
 if(index<kit.pick)kit.pick--;
}
// Une seule voix à la fois sur les ondes : tant qu'un autre parle, le joueur attend. Sans radio parlée, chaque message occupe les ondes le temps de le dire.
let airUntil=0;
function airBusy(){return radioVoice.speaking()||Date.now()<airUntil;}
// Émission : le message choisi part tout de suite (l'envoi joue déjà le bip radio), l'écran montre la voix puis l'accusé de réception du CODIS.
function agresTalk(){
 const queue=kitQueue(),message=queue[Math.min(kit.pick,queue.length-1)];
 if(kit.air||!message||airBusy())return;
 const show=air=>{kit.air=air;renderAgresKit();};
 kit.pick=0;kit.air={phase:'tx',text:message.text};agresAction(message.key);
 setTimeout(()=>{sound('radio');show({phase:'rx'});setTimeout(()=>show(null),1100);},1700);
}
// Déclenchement : le bip sonne et son onglet s'ouvre, jusqu'à « Acquitter » ou la montée à bord. L'onglet d'avant revient ensuite.
const ALERT_SHOWN=14000;
function openAlert(e){kit.alert={engine:e.id,aboard:agresAboard(e),opened:Date.now(),back:kit.tab==='pager'?'':kit.alert?.back??kit.tab};kit.tab='pager';sound('captain');}
function endAlert(){if(!kit.alert)return;if(kit.tab==='pager')kit.tab=kit.alert.back;kit.alert=null;stopCaptainPager();}
// Engin de nouveau disponible : le départ terminé quitte l'écran du bip.
function tickPager(e){if(kit.pages.length&&(!e||e.call==null||e.status==='returning'))kit.pages.length=0;}
function tickAlert(e){const a=kit.alert;if(a&&(e?.id!==a.engine||e.call==null||(a.aboard?Date.now()-a.opened>=ALERT_SHOWN:agresAboard(e))))endAlert();}
export function agresKitAction(name,value){
 if(name==='tab')kit.tab=kit.tab===value?'':value;
 if(name==='go'&&kit.alert){const walk=!kit.alert.aboard;endAlert();if(walk&&!agresBoarding)agresAction('board');}
 if(name==='outfit'||name==='vest')kit.service=serviceOf(myEngine());
 if(name==='outfit')kit.outfit=value;
 if(name==='vest')kit.vest=!kitVest(myEngine());
 if(name==='pick')kit.pick=value;
 if(name==='talk')agresTalk();
 if(name==='drop')agresDrop(value);
 renderAgresKit();
}
$('agresKit').onclick=ev=>{const d=ev.target.closest('button')?.dataset;if(!d)return;if(d.kitTab)agresKitAction('tab',d.kitTab);else if(d.agresLance!=null){const e=myEngine();if(e)openLancePopup(e,Number(d.agresLance));}else if(d.agres)agresAction(d.agres);else if(d.kitOutfit)agresKitAction('outfit',d.kitOutfit);else if(d.kitPick!=null)agresKitAction('pick',Number(d.kitPick));else if('kitGo' in d)agresKitAction('go');else if(d.kitDrop!=null)agresKitAction('drop',Number(d.kitDrop));else if('kitTalk' in d)agresKitAction('talk');else if('kitVest' in d)agresKitAction('vest');else if('kitReinforce' in d)agresAction('reinforce');};
// Croix tactile de manœuvre : même effet que les flèches tant que le doigt reste posé.
$('agresKit').addEventListener('pointerdown',ev=>{const key=ev.target.closest('[data-drive]')?.dataset.drive;if(key&&agresDrive){ev.preventDefault();agresWalk.press(key);}});
for(const name of['pointerup','pointercancel'])window.addEventListener(name,()=>{if(agresDrive)agresWalk.releaseAll();});
// Le boîtier du personnage se pose juste au-dessus du panneau de commande, quelle que soit sa hauteur.
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{const p=$('vehiclePanel'),h=p.classList.contains('hidden')?0:p.offsetHeight;document.body.style.setProperty('--console-height',h?h+8+'px':'0px');}).observe($('vehiclePanel'));
const dressAgres=look=>dressedResponder(world,look,state.playerProfile);
function renderRolePanel(){
 renderAgresKit();
 const panel=$('rolePanel');panel.hidden=state.role!=='agres';if(panel.hidden)return;
 const e=myEngine(),c=state.calls.find(c=>c.id===e?.call&&c.status!=='closed'&&!c.hydrantRound)||null;panel.classList.add('tablet');setMarkup(panel,agresPanel(state,e,c,engines,{next:{blocked:agresSkipBlocked()},callCard:c?agresCallCard(c):'',tab:agresTab,tabs:c?agresTabs(c,e):null,clock:time(state.minute),vsav:vsavOrders(e)}));
}
// Le personnage est visible à pied et disparaît dans la cabine ; la caméra le suit, puis suit l'engin.
function updateAgresAvatar(dt){
 if(state.role!=='agres')return;
 const e=myEngine(),c=state.calls.find(c=>c.id===e?.call)||null;
 const look=kitOutfit(e),vest=kitVest(e);
 let keep=null;if(agresAvatar&&agresAvatar.userData.look!==look){keep={position:agresAvatar.position.clone(),yaw:agresAvatar.rotation.y};disposeObject(agresAvatar);agresAvatar=null;}
 if(!agresAvatar){agresAvatar=dressAgres(look);agresAvatar.userData.look=look;agresAvatar.userData.personId=undefined;const marker=new T.Mesh(new T.ConeGeometry(.5,.9,4),new T.MeshBasicMaterial({color:'#ffd23f'}));marker.position.y=2.9;marker.rotation.x=Math.PI;agresAvatar.add(marker);if(keep){agresAvatar.position.copy(keep.position);agresAvatar.rotation.y=keep.yaw;}}
 if(agresAvatar.userData.vestWorn!==vest){agresAvatar.userData.vestWorn=vest;setHighVisibility(agresAvatar,vest,'yellow');}
 const chief=e&&crewLeader(e,state);if((chief?.id??null)!==agresAvatar.userData.personId){applyPersonInsignia(agresAvatar,chief);if(!chief)agresAvatar.userData.personId=null;}
 // Changement d'engin (« prochain engin déclenché ») : le joueur descend de l'ancien.
 if(state.agresAboard&&state.agresAboard!==e?.id){const old=[...engines,...police.units].find(x=>x.id===state.agresAboard);state.agresAboard=null;if(old){const d=cabDoor(old);agresAvatar.position.set(d[0],0,d[1]);agresPlaced=true;}}
 if(!agresPlaced){const at=agresSpawn||(e?[e.model.position.x+3,e.model.position.z+(e.external?-4:3)]:agresPose(null,null,0).point);agresSpawn=null;agresAvatar.position.set(at[0],0,at[1]);agresPlaced=true;}
 const keys=agresWalk.pressed(dt);agresSpeed=0;tickParking(e,c,dt,keys);const aboard=agresAboard(e);agresAvatar.visible=!aboard;
 if(aboard){if(!agresDrive)agresWalk.clear();agresWalkTo=null;agresBoarding=false;if(agresWalkMode){agresWalkMode=false;renderer.domElement.style.cursor='';}const d=cabDoor(e);agresAvatar.position.set(d[0],0,d[1]);}
 else{
  // Flèches, ou point à rejoindre : une direction, puis une seule règle de marche (walk.js).
  let x=0,z=0;const push=(keys.has('ArrowUp')?1:0)-(keys.has('ArrowDown')?1:0),side=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);
  if(push||side){const f=camera.getWorldDirection(new T.Vector3()),l=Math.hypot(f.x,f.z)||1,n=Math.hypot(push,side);x=(f.x*push-f.z*side)/l/n;z=(f.z*push+f.x*side)/l/n;agresWalkTo=null;agresBoarding=false;if(!follow){follow=true;$('follow').classList.add('active');}}
  // « Monter dans l'engin » : le personnage rejoint la portière, puis monte.
  if(agresBoarding&&e){if(!engineStopped(e))agresBoarding=false;else{agresWalkTo=cabDoor(e);if(agresDoorDistance(e)<=1.2){agresBoard(e);agresAvatar.visible=false;renderUI();}}}
  if(agresWalkTo){const wx=agresWalkTo[0]-agresAvatar.position.x,wz=agresWalkTo[1]-agresAvatar.position.z,wd=Math.hypot(wx,wz),pace=Math.min(1,wd);if(wd>.15){x=wx/wd*pace;z=wz/wd*pace;}else agresWalkTo=null;}
  agresSpeed=agresWalk.step(agresAvatar.position,x,z,dt);
  if(x||z)agresAvatar.rotation.y=turnTo(agresAvatar.rotation.y,Math.atan2(x,z),1-Math.exp(-12*dt));
  // Les jambes et les bras suivent la distance parcourue.
  agresStride+=agresSpeed*dt*1.8;const step=Math.sin(agresStride)*Math.min(.62,.1*agresSpeed);agresAvatar.children[1].rotation.x=step;agresAvatar.children[2].rotation.x=-step;agresAvatar.children[3].rotation.x=-step*.6;agresAvatar.children[4].rotation.x=step*.6;
 }
 if(e&&agresFollowed!==e.id&&agresPhase(e,c)!=='attente'){agresFollowed=e.id;selectEngine(e);setGarage(false);follow=true;$('follow').classList.add('active');vehiclePanelOpen=agresAboard(e);incidentPanelOpen=false;const at=e.model.position;controls.target.set(at.x,1,at.z);const inside=e.wasAtStation&&e.status==='departing';if(!atSmurBase(e))camera.position.set(at.x+(inside?11:15),inside?27:23,at.z+(inside?17:21));}
 // Escorte : le VSAV attend l'équipe médicale, le médecin finit par rejoindre sa voiture.
 if(e?.escortVehicle&&e.status==='transport'&&!aboard){e.boardWait=(e.boardWait||0)+dt;if(e.boardWait>=SMUR_WAIT){e.boardWait=0;agresBoard(e);renderUI();}}else if(e)e.boardWait=0;
 if(!e)agresFollowed=null;
 // Dans la cabine (montée faite, route, transport, retour) la caméra suit toujours l'engin du joueur.
 if(e&&aboard&&e.path){if(e.kind==='POLICE'?selectedPolice!==e.id:state.selected!==e.id)agresSelect(e);if(!follow){follow=true;$('follow').classList.add('active');}}
 // Toits retirés quand le personnage marche dans la caserne.
 // Ils restent retirés jusqu'au départ, pour voir l'équipage rejoindre l'engin.
 const boardingHere=!!e?.wasAtStation&&e.status==='departing'&&inStation(e.model.position.x,e.model.position.z),indoors=boardingHere||agresAvatar.visible&&inStation(agresAvatar.position.x,agresAvatar.position.z,2);if(indoors!==agresIndoors){agresIndoors=indoors;showStationRoofs();}
}
const roleGate=unit=>ev=>{const refused=roleRefusal(state,ev.target,unit());if(refused){ev.stopPropagation();ev.preventDefault();log(refused,true);}};
for(const id of['move','extinguish','return'])$(id).addEventListener('click',roleGate(()=>selected()),true);
$('vehiclePanel').addEventListener('click',roleGate(()=>policeUnit()||selected()),true);$('incidentPanel').addEventListener('click',roleGate(()=>state.role==='salle'?{call:callNow()?.id}:myEngine()),true);$('callList').addEventListener('click',roleGate(()=>null),true);$('fleet').addEventListener('click',roleGate(()=>null),true);
$('rolePanel').onclick=ev=>{const tabButton=ev.target.closest('[data-agres-tab]');if(tabButton){agresTab=tabButton.dataset.agresTab;renderRolePanel();return;}const action=ev.target.closest('[data-agres]')?.dataset.agres;if(action)agresAction(action);};
function updateAudioButton(){const on=isSoundOn(),button=$('audio');button.classList.toggle('muted',!on);button.setAttribute('aria-pressed',String(!on));button.setAttribute('aria-label',on?'Mettre en sourdine':'Réactiver le son');button.title=button.getAttribute('aria-label');button.querySelector('span').textContent=on?'🔊':'🔇';}
$('audio').onclick=async()=>{await toggleSound();updateAudioButton();};
function showSoundSettings(){modal(`<span class="eyebrow">CONFIGURATION</span><h2>Sons et radio</h2><p>Réglez ici le volume et les essais sonores.</p><label for="volume">Volume sonore</label><input id="volume" type="range" min="0" max="1" step=".05" value="${getVolume()}"><div class="soundTests"><button id="testPager">Tester le rappel SPV</button><button id="testCaptainPager">Tester le bipeur commandant</button><button id="testTwoTone">Tester le deux-tons</button><button id="radioVoice" ${radioVoice.supported?'':'disabled'}>${radioVoice.supported?(radioVoice.isMuted()?'Radio parlée coupée':'Radio parlée active'):'Radio parlée indisponible'}</button><button id="testRadio" ${radioVoice.supported?'':'disabled'}>Tester la radio</button></div><div class="actions"><button data-close>Fermer</button></div>`);$('volume').oninput=e=>setVolume(Number(e.target.value));$('testPager').onclick=async()=>{await testPager();updateAudioButton();};$('testCaptainPager').onclick=async()=>{await testCaptainPager();updateAudioButton();};$('testTwoTone').onclick=async()=>{await testTwoTone();updateAudioButton();};$('radioVoice').onclick=()=>{radioVoice.setMuted(!radioVoice.isMuted());radioVoice.activate();$('radioVoice').textContent=radioVoice.isMuted()?'Radio parlée coupée':'Radio parlée active';};$('testRadio').onclick=async()=>{if(!isSoundOn())await toggleSound();radioVoice.setMuted(false);radioVoice.activate();radioVoice.enqueue('Radio · CIS : Essai radio. Centre de secours de Valmont, reçu cinq sur cinq.',true,true);$('radioVoice').textContent='Radio parlée active';updateAudioButton();};};
function showHelp(){modal(`<span class="eyebrow">UNE GARDE AU CSP</span><h2>Jouer dans le quartier</h2><p>La garde dure 24 heures, de 08 h à 08 h, avec 5 à 20 interventions. L’horloge ralentit pendant les interventions et accélère au calme. Quatre vitesses : Normal, ×3, ×5 et ×10, qui accélèrent tout le jeu. Le curseur règle la densité de 5 à 20 interventions par garde.</p><ol><li>Sélectionnez une intervention : la caméra se centre sur les lieux.</li><li>Cliquez sur chaque moyen disponible dans son panneau pour le déclencher immédiatement.</li><li>Suivez les moyens engagés et établissez une lance à leur arrivée sur un feu. Le bouton ⌖ propose des positions facultatives, numérotées sur la carte. Repliez le matériel avant de déplacer un engin déjà installé.</li><li>Un engin disponible sur route peut être réengagé immédiatement. La remise en condition se fait sur site ou au CH.</li><li>Le CCF assure les feux urbains, les feux de végétation et les opérations diverses. Le FPT ne traite pas les feux de végétation.</li><li>Le FPTL est un fourgon compact de 2 000 L pour les feux urbains. Pour la végétation, engagez les CCF.</li><li>Un VTU peut assurer les premiers secours en attendant un VSAV. Il ne remplace pas le transport sanitaire.</li></ol><p>Après un accident, le dépannage et le nettoyage de la chaussée sont automatiques ; les secours peuvent rentrer pendant que la voirie termine.</p><p>Les automobilistes se rangent pour les secours lorsqu’un bas-côté est libre, puis reprennent leur voie après le convoi.</p><p>A/E font tourner la caméra. Q/Z/S/D, les flèches du clavier ou le glissement déplacent la vue. En chef d’agrès, les flèches font marcher votre personnage et la barre Espace ou la touche Majuscule le fait courir. Clic droit et glissement font pivoter la caméra. La molette zoome. La croix ferme la fiche sans annuler les engagements. Cliquez sur une intervention pour la rouvrir.</p><p>Ville fictive : centre-ville, centre commercial, forêt et lac, immeubles, stade et voie rapide. Le son est actif dès votre premier clic. Les soins et les opérations diverses démarrent automatiquement après reconnaissance. Sur un feu, choisissez vos lances et l’alimentation dans la commande de l’engin. Le SMUR basé au CH décide de son engagement et de son retour. « Engager le SMUR » (chef de salle ou « tout gérer ») envoie une équipe libre sans attendre ; aux autres postes, « Notifier SMUR » transmet l’intervention à sa régulation médicale ; les plongeurs du VPL rejoignent à la nage une victime dans l’eau et la ramènent à la berge. Dans le panneau de l’EPA, l’icône lance déclenche une attaque en hauteur, alimentée par un fourgon proche depuis sa citerne ou par un poteau. L’icône brancard lance l’évacuation par nacelle lorsqu’un bilan signale un escalier trop étroit. Le VSAV prend le relais au sol. Attendez la remise de la victime et le repli avant de repartir.</p><p>Le chef de centre rentre dormir à son domicile vers 22 h avec sa VLCG et rejoint le CIS vers 7 h. Une intervention en cours passe en priorité. Il reste engageable depuis sa maison, après réveil et préparation.</p><div class="actions"><button data-close>Reprendre la garde</button></div>`);}
$('dismissSpv').title='Gérer et libérer les équipes SPV';$('dismissSpv').ariaLabel='Gérer et libérer les équipes SPV';$('dismissSpv').onclick=()=>showReinforcements();$('recall').onclick=()=>showReinforcements();// « Prochain appel » saute le temps mort : les missions de routine (prévention, surveillance, rondes) échues pendant le saut sont abandonnées, seul l'appel attendu arrive.
function agresMine(){if(manyPosts(state))return postUnits();const own=myEngine();return state.agresChoice===ANY_SMUR?engines.filter(e=>e.kind==='SAMU'):state.playerEngine?own?[own]:[]:agresChoices(engines);}
// « Prochain départ » : engins du joueur prêts à partir, puis premier appel de la journée qui leur convient.
const agresReady=()=>(sportOuting.keepHome(),agresMine()).filter(e=>e.kind==='POLICE'?e.call==null&&e.status==='patrol'&&e.model.visible!==false:(roundFree(e)||e.call==null&&e.status==='ready')&&canEngage(e)&&(e.kind==='SAMU'?!e.doctorAway:e.crew||e.size<=state.freeStaff));
function agresSkipBlocked(){
 if(state.ended||state.minute>=state.shiftEnd)return 'Garde terminée';
 if(timeLapse?.active())return 'Le temps passe';
 const own=myEngine();if(own&&own.call!=null&&!roundFree(own))return 'Votre engin est encore en intervention';
 if([...state.incoming,...state.calls].some(c=>c.forAgres&&c.status!=='closed'))return 'Un appel arrive pour votre engin';
 if(manyPosts(state)&&!playerFree()||!agresReady().length)return own&&own.status!=='ready'&&own.kind!=='POLICE'?serviceWords(own).back:'Équipage incomplet pour le moment';
 return '';
}
// Appels de la patrouille : accidents de sa zone, ou mission de sécurité à la portée de sa force.
const policeSuits=v=>c=>c.security?FORCE_RANK[v.force]>=FORCE_RANK[c.security.force]?v:undefined:v.force!=='BAC'&&c.type==='AVP'&&(c.setting==='express')===(v.force==='GN')?v:undefined;
// Une fois sur deux en ville, et toujours pour la BAC, c'est une mission de sécurité.
function policeCall(v){
 if(v.force==='GN'||v.force==='PN'&&(state.policeTurn=!state.policeTurn))return null;
 const list=POLICE_MISSIONS.filter(m=>FORCE_RANK[v.force]>=FORCE_RANK[m.force]);return policeMissionCall(list[Math.floor(Math.random()*list.length)],state.minute);
}
function agresSuits(){const ready=manyPosts(state)?nextPosts(state,agresReady()):agresReady(),patrol=ready.find(e=>e.kind==='POLICE');if(patrol)return policeSuits(patrol);return c=>{
 const smur=ready.find(e=>e.kind==='SAMU');if(smur)return c.type==='SUAP'&&c.requires==='VSAV'&&c.id!=='sap-relevage'&&c.catalogId!=='sap-relevage'?smur:undefined;
 const call={...c,status:'waiting'},kinds=missingKinds(call,engines);return ready.find(e=>kinds.some(kind=>matchesKind(e,kind))&&!engagementError([e],call,state.freeStaff,state.roster));};}
function bringAgresCall(){
 // Médecin SMUR : l'appelant décrit une détresse vitale, le Centre 15 engage l'équipe dès la qualification.
 const picked=manyPosts(state)?nextPosts(state,agresReady())[0]:myEngine();
 const vital=picked?.kind==='SAMU'?{severity:1,vitalDistressConfirmed:true}:{};
 const suits=agresSuits(),c=bringCallForward(state,suits,{roleWait:2,...vital},picked?.kind==='POLICE'?policeCall(picked):null);if(!c)return false;
 c.forAgres=suits(c).id;if(manyPosts(state))c.forPost=c.forAgres;return true;
}
// Ellipse jusqu'au départ : l'heure défile, la ville passe en accéléré, puis le bip sonne.
// VSAV 1 et 2 encore à leur remise partent d'abord sur leurs propres appels : le VSAV 3 du joueur est alors le suivant.
const agresPicked=()=>manyPosts(state)?nextPosts(state,agresReady())[0]:myEngine();
const vsavBefore=()=>{const own=agresPicked();if(own?.kind!=='VSAV')return [];let staff=state.freeStaff-(own.crew?0:own.size);
 return earlierUnits(own,engines).filter(e=>canEngage(e)&&(e.crew||(staff-=e.size)>=0));};
function sendVsavBefore(){
 for(const [i,e]of vsavBefore().entries()){
  const c=bringCallForward(state,c=>c.type==='SUAP'&&c.requires==='VSAV'&&!/relevage/.test(c.catalogId||c.id||'')&&String(missingKinds({...c,status:'waiting'},engines))==='VSAV',{forUnit:e.id,roleWait:2,severity:.2});
  if(c)c.answerAt+=i*1.5;
 }
}
function skipToDeparture(){const to=lapseTarget(state,agresSuits());timeLapse.start(vsavBefore().length?Math.max(to,Math.min(state.minute+LAPSE.before,state.shiftEnd-6)):to);}
// Autres postes : l'heure défile jusqu'à la sonnerie du prochain appel prévu.
const nextCallBlock=()=>timeLapse?.active()?'Le temps passe':nextCallBlocked(state);
timeLapse=createTimeLapse({state,bring:()=>state.role==='agres'?bringAgresCall():true,before:()=>{if(state.role==='agres')sendVsavBefore();},show:lapseView($('timeLapse'),document.body,()=>state.minute),
 calm:()=>!!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches,
 departed:()=>state.role==='agres'?(manyPosts(state)?[myEngine()].filter(Boolean):agresMine()).some(e=>e.call!=null&&!roundFree(e)):!!nextCallBlocked(state),
 step:()=>{state.skipRoutine=true;try{advanceSimulation(.25);}finally{state.skipRoutine=false;}}});
$('nextCall').onclick=()=>{if(state.role==='agres'){if(!agresSkipBlocked())skipToDeparture();renderUI();return;}if(!nextCallBlock())timeLapse.start(nextCallTime(state),undefined,true);renderUI();};
let down=null;renderer.domElement.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY,button:e.button});renderer.domElement.addEventListener('pointerup',ev=>{if(!down||down.button!==0||Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>6)return;pointer.set(ev.clientX/innerWidth*2-1,-ev.clientY/innerHeight*2+1);raycaster.setFromCamera(pointer,camera);if(lanceMove){const e=engines.find(v=>v.id===lanceMove.id),p=new T.Vector3();if(e&&raycaster.ray.intersectPlane(ground,p)){const point=[p.x,p.z],error=lanceMoveError(e,lanceMove.index,point);if(error)log(error,true);else{setLancePosition(e,lanceMove.index,point);}}lanceMove=null;renderer.domElement.style.cursor='';renderVehiclePanel();renderLancePopup();return;}if(agresWalkMode){const p=new T.Vector3();if(raycaster.ray.intersectPlane(ground,p)){agresWalkTo=[p.x,p.z];agresBoarding=false;}return;}if(moveMode){const p=new T.Vector3();if(raycaster.ray.intersectPlane(ground,p))placeVehicleAt(selected(),[p.x,p.z]);return;}if(tacticalOpen){const hit=raycaster.intersectObjects(placementMarkers.root.children.filter(m=>m.visible),true)[0];if(hit){let node=hit.object;while(node&&node.userData.placementIndex==null)node=node.parent;const e=engines.find(e=>e.id===tacticalOpen);if(node&&e)choosePlacement(e,node.userData.placementIndex);return;}}const crewHit=lanceHit();if(crewHit){openLancePopup(crewHit.e,crewHit.index);return;}const hit=raycaster.intersectObjects([...engines.map(e=>e.model),...police.units.filter(v=>!v.retired&&v.model.visible!==false).map(v=>v.model),...parkedPlayerVehicles(engines.find(e=>e.kind==='VLCG')).map(v=>v.model)],true)[0];if(hit){const policeCar=police.units.find(v=>{let n=hit.object;while(n){if(n===v.model)return true;n=n.parent;}return false;});if(policeCar){openPoliceUnit(policeCar);return;}const cg=engines.find(e=>e.kind==='VLCG'),spare=parkedPlayerVehicles(cg).find(v=>{let n=hit.object;while(n){if(n===v.model)return true;n=n.parent;}return false;});if(spare){incidentPanelOpen=false;choosePlayerVehicle(spare.model.userData.playerVehicle);renderIncident();return;}const e=engines.find(e=>{let n=hit.object;while(n){if(n===e.model)return true;n=n.parent;}return false;});if(e){selectEngine(e);vehiclePanelOpen=true;incidentPanelOpen=false;renderIncident();renderVehiclePanel();return;}}});
function showFleetBase(base){fleetBase=base;for(const [id,{button}]of Object.entries(FLEET_BASES))$(button).classList.toggle('active',id===base);$('fleetShow').classList.toggle('active',!base);}
// Onglets des casernes au bord droit : un clic ouvre le panneau de la base choisie ; « › » le referme. Le choix est gardé d'une partie à l'autre.
function setFleetHidden(hidden){document.body?.classList?.toggle('fleetHidden',hidden);try{localStorage.setItem('valmont.fleetHidden',hidden?'1':'0');}catch{}}
function showStationRoofs(){const inside=state.role==='agres'&&agresIndoors;district.roofs.forEach(r=>r.visible=!garageView&&!inside);life.setInside(inside);}
function setGarage(v){showFleetBase(null);if(v)closePlacement();garageView=v;showStationRoofs();$('garage').classList.toggle('active',v);$('garageLabels').classList.add('hidden');$('incidentPanel').classList.toggle('hidden',v||!incidentPanelOpen||!callNow());if(v){follow=false;$('follow').classList.remove('active');controls.target.set(-70,1,79);camera.position.set(-66,67,170);}}
const showDebug=installDebug({state,engines,camera,controls,modal});
// Bouton 💡 : ce que le récap lit de la garde. Le nom du joueur n'est donné que pour être masqué.
installIdeas({report:()=>debugReport(state,engines,camera,controls,pageErrors),read:()=>{
 const own=state.role==='agres'?state.playerEngine:null;
 return {state,name:state.playerProfile?.name,place:(roleLabel(state)||'Tous les postes')+(own?' '+own:''),
  selected:selectedPolice||state.selected,
  calls:state.calls.filter(c=>c.status!=='closed').map(c=>{const now=incidentState(c,engines);return `I${String(c.id).padStart(2,'0')} ${displayName(c)}, ${now.label.toLowerCase()}${now.detail?` (${now.detail})`:''}`;}),
  units:[...engines.map(e=>({id:e.id,status:statusText(e),call:e.call,idle:['ready','idle'].includes(e.status)})),...police.units.map(v=>({id:v.id,status:policeStatusText(v),call:v.call,idle:!v.call}))]};
}});
const performanceOverlay=createPerformanceOverlay();
installSettings({state,modal,actions:{briefShift:showShiftBrief,composeStation:()=>{$('modal').close();openComposer();},editPlayerProfile:showPlayerProfile,help:showHelp,debug:showDebug},performances:performanceOverlay,sectorsVisible:()=>defenseOverlay.visible,toggleSectors:()=>{defenseOverlay.visible=!defenseOverlay.visible;},
 // Les commandes de partie viennent de guard-features, créé plus tard : lecture paresseuse.
 guard:new Proxy({},{get:(_,key)=>extraFeatures?.settings?.[key]}),
 sound:{volume:getVolume,setVolume,voiceSupported:radioVoice.supported,voiceMuted:()=>radioVoice.isMuted(),setVoiceMuted:muted=>{radioVoice.setMuted(muted);radioVoice.activate();},
  testPager:async()=>{await testPager();updateAudioButton();},testCaptainPager:async()=>{await testCaptainPager();updateAudioButton();},testTwoTone:async()=>{await testTwoTone();updateAudioButton();},
  testRadio:async()=>{if(!isSoundOn())await toggleSound();radioVoice.setMuted(false);radioVoice.activate();radioVoice.enqueue('Radio · CIS : Essai radio. Centre de secours de Valmont, reçu cinq sur cinq.',true,true);updateAudioButton();$('radioVoice')?.setAttribute('aria-checked','true');}}});
// Vues des bases : CIS Sud, commissariat (avenue des Commerces) et base SAMU au sud du centre hospitalier.
// Un onglet déroule seulement la liste de la caserne ; la vue ne bouge qu'avec l'icône à côté de son nom.
for(const [base,{button}]of Object.entries(FLEET_BASES))$(button).onclick=()=>{setFleetHidden(false);showFleetBase(base);renderUI();};
const BASE_VIEWS={sud:[[240,0,220],[280,45,175]],police:policeView('PN'),samu:[[390,0,-138],[402,40,-188]]};
$('fleetFocus').onclick=()=>{
 const base=fleetBase,view=BASE_VIEWS[base];if(!base)return;
 vehiclePanelOpen=false;incidentPanelOpen=false;renderIncident();renderVehiclePanel();setGarage(!view);
 if(view){follow=false;$('follow').classList.remove('active');controls.target.set(...view[0]);camera.position.set(...view[1]);}
 showFleetBase(base);renderUI();
};
$('fleetHide').onclick=()=>setFleetHidden(true);
$('fleetShow').onclick=()=>{setFleetHidden(false);showFleetBase(null);renderUI();};
window.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&lanceMove){cancelLanceMove();return;}if(ev.key==='Escape'&&lancePopupAt){closeLancePopup();return;}if(ev.key==='Escape'&&agresDrive){endParking();renderUI();return;}if(ev.key==='Escape'&&agresWalkMode){agresWalkMode=false;renderer.domElement.style.cursor='';renderUI();return;}if(ev.key==='Escape'&&moveMode){moveMode=false;renderer.domElement.style.cursor='';renderUI();return;}if(state.role==='agres'&&ev.key.startsWith('Arrow')&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&(!isTyping(ev.target)||document.activeElement!==ev.target)&&!$('modal').open){ev.preventDefault();if(['SELECT','BUTTON'].includes(ev.target?.tagName))ev.target.blur();agresArrow(ev.key,ev.repeat);return;}if((ev.key==='Shift'||ev.key===' '&&ev.target?.tagName!=='BUTTON')&&agresAvatar?.visible&&state.role==='agres'&&!isTyping(ev.target)&&!$('modal').open){ev.preventDefault();agresWalk.running=true;return;}if(!['q','z','s','d','a','e','arrowleft','arrowup','arrowdown','arrowright'].includes(ev.key.toLowerCase())||ev.ctrlKey||ev.metaKey||ev.altKey||isTyping(ev.target)||$('modal').open||state.composingStation)return;ev.preventDefault();cameraKeys.add(ev.key.toLowerCase());if(['q','z','s','d','arrowleft','arrowup','arrowdown','arrowright'].includes(ev.key.toLowerCase())){follow=false;$('follow').classList.remove('active');}});
window.addEventListener('keyup',ev=>{cameraKeys.delete(ev.key.toLowerCase());if(ev.key===' '||ev.key==='Shift')agresWalk.running=false;else agresWalk.release(ev.key);});window.addEventListener('blur',()=>{cameraKeys.clear();agresWalk.releaseAll();});
function panKeyboard(dt){if(!cameraKeys.size)return;const turn=(cameraKeys.has('a')?1:0)-(cameraKeys.has('e')?1:0);if(turn){const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new T.Vector3(0,1,0),turn*dt);camera.position.copy(controls.target).add(offset);}const direction=camera.getWorldDirection(new T.Vector3());direction.y=0;direction.normalize();const right=new T.Vector3().crossVectors(direction,new T.Vector3(0,1,0)),movement=new T.Vector3();if(cameraKeys.has('z')||cameraKeys.has('arrowup'))movement.add(direction);if(cameraKeys.has('s')||cameraKeys.has('arrowdown'))movement.sub(direction);if(cameraKeys.has('d')||cameraKeys.has('arrowright'))movement.add(right);if(cameraKeys.has('q')||cameraKeys.has('arrowleft'))movement.sub(right);movement.normalize().multiplyScalar(dt*Math.max(16,camera.position.distanceTo(controls.target)*.55));controls.target.add(movement);camera.position.add(movement);}
if(typeof ResizeObserver!=='undefined'){
 const header=document.querySelector('header'),footer=document.querySelector('.bottom'),dispatch=document.querySelector('.dispatch'),fleet=$('fleetSidebar'),panels=[$('incidentPanel'),$('vehiclePanel')];
 const layout=new ResizeObserver(()=>{
  const head=header.getBoundingClientRect(),dock=footer.getBoundingClientRect(),style=document.documentElement.style;
  const setSize=(key,value)=>{if(style.getPropertyValue(key)!==value)style.setProperty(key,value);};
  setSize('--hud-top',(head.bottom+16)+'px');setSize('--dock-height',dock.height+'px');
  // Frame the unobstructed map; on smaller screens the detail sheet opens on the left.
  let left=12,right=(fleet.offsetParent?fleet:document.querySelector('.stationViews')).getBoundingClientRect().left-12,top=head.bottom+16;
  for(const node of [dispatch,...panels]){
   if(node.classList.contains('hidden')||getComputedStyle(node).visibility==='hidden')continue;
   const rect=node.getBoundingClientRect();if(!rect.width||!rect.height)continue;
   if(rect.left<innerWidth*.1)left=Math.max(left,rect.right+12);else right=Math.min(right,rect.left-12);
  }
  const radio=$('radioBanner');if(!radio.hidden)top=Math.max(top,radio.getBoundingClientRect().bottom+12);
  const bottom=dock.top-12;
  if(right-left>80&&bottom-top>80){viewShift.to=[innerWidth/2-(left+right)/2,innerHeight/2-(top+bottom)/2];viewShift.moving=true;}
  else{viewShift.to=viewShift.at=null;viewShift.moving=false;camera.clearViewOffset();}
 });
 for(const node of [header,footer,dispatch,fleet,...panels,$('radioBanner')])layout.observe(node);
 let fleetHiddenSaved=false;try{fleetHiddenSaved=localStorage.getItem('valmont.fleetHidden')==='1';}catch{}
 if(fleetHiddenSaved)setFleetHidden(true);
}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
function endShift(){extraFeatures?.rememberResult();state.paused=true;radioVoice.stop();stopPager();stopCaptainPager();stopSiren();releaseHeldSiren();const calls=state.calls.filter(c=>c.at>=state.shiftStart&&c.at<state.shiftEnd),closed=state.calls.filter(c=>!c.abandoned&&c.closedAt>=state.shiftStart&&c.closedAt<=state.shiftEnd),openAll=state.calls.filter(c=>c.status!=='closed'),delays=calls.filter(c=>c.firstDeparture).map(c=>c.firstDeparture-c.at),average=delays.length?(delays.reduce((a,b)=>a+b,0)/delays.length).toFixed(1)+' min':'—';if(!state.logs.at(-1)?.message.includes('Fin de garde'))log('Fin de garde : bilan disponible.');modal(`<span class="eyebrow">08:00 · BILAN DE GARDE</span><h2>24 heures au CSP</h2><div class="recapStats"><p><b>${calls.length}</b> interventions reçues</p><p><b>${closed.length}</b> terminées</p><p><b>${openAll.length}</b> encore en cours</p><p><b>${average}</b> délai moyen appel → départ</p></div><p>${['SUAP','INC','AVP','OD'].map(type=>`${type} : ${calls.filter(c=>c.type===type).length}`).join(' · ')}</p><p>${calls.filter(c=>c.abandoned).length} intervention(s) abandonnée(s). ${state.shiftNoDispatch} appel(s) sans départ. ${state.incoming.length} appel(s) encore en qualification. Les interventions et équipages sont conservés si vous continuez.</p><div class="actions"><button id="continueShift">Continuer la garde</button><button id="stopShift">Arrêter ici</button><button id="newShift">Recommencer une garde</button></div>`);$('continueShift').onclick=()=>{continueShift(state);$('modal').close();log('Prolongation de 24 heures. Moyens et interventions en cours conservés.');renderUI();setTimeout(showShiftBrief,0);};$('stopShift').onclick=()=>{$('modal').close();state.paused=true;renderUI();};$('newShift').onclick=()=>location.reload();}
function updatePatientHealth(minutes){
 for(const c of state.calls){
  tickPatientHealth(c,engines,minutes,state.minute,(p,message)=>radio(c,state.minute,'Bilan victime',message,log,true),extraFeatures?.patientRisk?.()||1);
  if(!c.deceasedCount||c.status==='closed')continue;
  for(const e of engines.filter(e=>e.call===c.id&&e.patientAssigned&&!c.patients.some(p=>p.assignedTo===e.id&&!p.deceased))){e.patientAssigned=false;e.patientProgress=0;e.needsDoctor=false;}
  if(c.patients.some(p=>p.deceased&&p.fromComplication)&&c.complication){c.complication.status='resolved';c.complication.waiting=null;c.complication.deceased=true;}
  if(c.extrication&&c.patients[c.extrication.patient]?.deceased){c.extrication.done=true;for(const e of engines)if(e.extricationTask===c.id)e.extricationTask=null;}
  if(c.elevatedRescue&&c.patients.filter(p=>p.aerialRescue).every(p=>p.deceased)){c.elevatedRescue.done=true;for(const e of engines)if(e.call===c.id&&e.aerial?.mode==='rescue')stopAerial(e);}
  if(c.nautical&&c.patients.every(p=>p.deceased))c.nautical.done=true;
  if(c.reconComplete&&resolvedVictims(c)>=c.victimCount)finishCall(c,{id:'Centre',kind:'VLCG'});
 }
}
function advanceSimulation(seconds,adaptive=false){while(seconds>0&&!state.paused&&!state.ended){const dt=Math.min(.25,seconds);seconds-=dt;if(adaptive)adaptSimulationSpeed(state,dt);elapsed+=dt;withSimulationRandom(state,'dispatch',()=>tickShift(state,dt,onCall,()=>{if(state.role!=='agres')sound('call');renderUI();},()=>log('Appel traité : renseignements ou absence de besoin de secours. Aucun départ.',true)));for(const p of state.skipRoutine?(duePrevention(state),[]):duePrevention(state)){Object.assign(p,{id:++state.received,status:'waiting',progress:0,engine:null});state.calls.push(p);onCall(p);log(`Prévention n°${p.id} : ${p.name}, ${p.address}. Mission sans urgence, sans gyrophares, interruptible par un départ.`);}for(const p of duePoliceMissions(state)){Object.assign(p,{id:++state.received,status:'waiting',progress:0,engine:null});state.calls.push(p);onCall(p);log(p.policeOnly?`Mission police n°${p.id} : ${p.name}, ${p.address}. Demandez la force adaptée depuis la fiche.`:`Interconnexion 17 · secours sous protection n°${p.id} : attendre la sécurisation avant les soins.`,true);}for(const p of state.skipRoutine?(dueSurveillance(state),dueHydrantRounds(state),dueSpecialist(state),[]):[...dueSurveillance(state),...dueHydrantRounds(state),...dueSpecialist(state)]){Object.assign(p,{id:++state.received,status:'waiting',progress:0,engine:null});state.calls.push(p);onCall(p);if(p.specialty)holdVictims(p);log(p.surveillance?mayorRequest(p):p.specialty?`Intervention n°${p.id} : ${p.name}. ${specialtyStatus(p)}.`:`Prévention n°${p.id} : ${p.name}. Mission sans urgence, interruptible par un départ.`,!p.prevention);}for(const c of [...state.calls]){if(c.surveillance){const s=tickSurveillance(c,engines,state.minute,dt*state.speed/60,state.calls.some(x=>x.fromSurveillance===c.id&&x.status!=='closed'));for(const m of s.messages)radio(c,state.minute,'Dispositif',m.text,log,!!m.urgent);for(const p of s.incidents){Object.assign(p,{id:++state.received,status:'waiting',progress:0,engine:null});state.calls.push(p);onCall(p);log(`Intervention n°${p.id} sur le dispositif : ${p.name}.`,true);}if(s.finished)finishCall(c,{id:'Centre',kind:'VLCG'});}if(c.specialty){const m=specialists.tick(c,engines,dt*state.speed/60);if(m){radio(c,state.minute,TEAMS[c.specialty.team].short,m.text,log,true);if(m.finished)finishCall(c,{id:'Centre',kind:'VLCG'});}}{const patrol=police.units.find(v=>!v.retired&&v.call===c.id&&v.id===(c.policePost?.unit??(state.role==='agres'?state.playerEngine:null)));if(patrol)tickPolicePost(patrol,c,state.minute,dt);}if(c.security)for(const m of tickSecurity(c,police.units,state.minute,(force,options)=>police.request(state,c,force,options)))radio(c,state.minute,'Police',m.text,log,!!m.urgent);const accident=tickAccidentPolice(c,police.units,engines,state.minute);for(const m of accident.messages)radio(c,state.minute,'Police',m.text,log,!!m.urgent);if(accident.falseAlarm){c.policeFalseAlarm=true;c.victimCount=0;c.patients=[];c.deceasedCount=0;finishCall(c,{id:'Police',kind:'VLCG'});}const reveal=revealQualification(c);if(reveal)log(reveal,true);const settled=settlePrevention(c,engines,state.minute);if(settled)log(settled);}syncSalle(state,engines);roleAI.tick(dt);tickEngines(dt);updatePatientHealth(dt*state.speed/60);tickVolunteers(state,m=>log(m,true),volunteerTravel.ready);if(state.recallAt!==null&&state.minute>=state.recallAt){recallCrew(state,state.recallCount);state.recallAt=null;log(`${state.recallCount} SPV arrivés au CIS et disponibles.`,true);}if(state.ended)endShift();}}
const guardClock=simulationClock({pace:()=>paceOf(state),paused:()=>state.paused||state.ended||timeLapse.running(),advance:seconds=>advanceSimulation(seconds,true)});
if(window.setInterval)window.setInterval(()=>{guardClock.tick();if(document.hidden)timeLapse.tick();},250);
// Focus only releases held controls. The clock keeps running between windows.
document.addEventListener?.('visibilitychange',()=>{guardClock.tick();if(!document.hidden)renderUI();});
// Optimisation du rendu : 4 s après le premier affichage, les pièces fixes restées immobiles
// sont fusionnées par parent et par matériau ; les objets plats ne projettent plus d'ombre.
const lightBudget=createLightBudget(world,renderer,camera);
const memoryGuard=createMemoryGuard({world,info:renderer.info,trimPeople:trimBaked,trimTraces(){const n=aftermath.records.size;aftermath.trim(Math.floor(n/2));return aftermath.records.size<n;}});
// Carte graphique à court de mémoire : le jeu se met en pause, puis reprend seul quand l'image revient.
let pausedByLoss=false;renderer.domElement.addEventListener('webglcontextlost',()=>{if(!state.paused){state.paused=true;pausedByLoss=true;}log('Affichage interrompu par l’ordinateur : pause automatique.',true);});
renderer.domElement.addEventListener('webglcontextrestored',()=>{if(pausedByLoss)state.paused=false;pausedByLoss=false;renderer.shadowMap.needsUpdate=true;log('Affichage rétabli.',true);});
// Le décor fixe est regroupé derrière l'écran de chargement : pendant la partie, cela ferait sauter des images.
// Entre la photo et le regroupement, le jeu tourne un peu : ce qui bouge se trahit et reste vivant.
let staticPass=null;const staticBatching=!(typeof location!=='undefined'&&/[?&]nobatch/.test(location.search||'')),SETTLE=[1000,30];
const liveParts=()=>referencedObjects(world,[district,engines,police.units,specialists.units,state,markers,victims,hazards]);
function groupScenery(){
 const refs=liveParts(),shadows=pruneShadowCasters(world,refs);staticPass={done:true,...batchFixedParts(world,refs,staticPass.shots),shadows};renderer.shadowMap.needsUpdate=true;
}
// Un bandeau qui s'ouvre ou se ferme recentre la vue en douceur, sans saut d'image.
// Vue suivie : quand le véhicule tourne, la caméra pivote d'autant autour de lui, en douceur, et garde l'angle choisi par le joueur.
const viewTurn={of:null,yaw:0,left:0};
function turnView(v,dt){
 const yaw=v?.model.rotation.y??0;if(!v||viewTurn.of!==v){Object.assign(viewTurn,{of:v,yaw,left:0});return;}
 viewTurn.left+=Math.atan2(Math.sin(yaw-viewTurn.yaw),Math.cos(yaw-viewTurn.yaw));viewTurn.yaw=yaw;
 const step=viewTurn.left*(1-Math.exp(-2.5*dt));if(Math.abs(step)<1e-5)return;viewTurn.left-=step;
 const x=camera.position.x-controls.target.x,z=camera.position.z-controls.target.z,s=Math.sin(step),c=Math.cos(step);camera.position.x=controls.target.x+x*c+z*s;camera.position.z=controls.target.z+z*c-x*s;
}
function easeView(dt){
 if(!viewShift.moving)return;const {to}=viewShift,k=1-Math.exp(-6*dt),at=viewShift.at||=to.slice();
 for(const i of[0,1])at[i]=Math.abs(to[i]-at[i])<.2?to[i]:at[i]+(to[i]-at[i])*k;
 camera.setViewOffset(innerWidth,innerHeight,at[0],at[1],innerWidth,innerHeight);viewShift.moving=at[0]!==to[0]||at[1]!==to[1];
}
function animate(now){if(staticPass)staticPass.frames++;updateSalleOfficer(world,state,engines);const cg=engines.find(e=>e.kind==='VLCG');if(cg){cg.officer??=captain(world,0,0,state.playerProfile);dressCaptain(cg.officer,state.playerProfile);setHighVisibility(cg.officer,cg.status==='scene'&&state.calls.some(c=>c.id===cg.call&&c.status!=='closed'),'white');setInterventionHelmet(cg.officer,cg.status==='scene'&&state.playerProfile.outfit==='station');cg.officer.rotation.set(0,0,0);cg.officer.children[1].rotation.x=0;cg.officer.children[2].rotation.x=0;cg.officer.visible=cg.status==='scene';cg.officer.position.set(cg.model.position.x+3,.3,cg.model.position.z+2);}requestAnimationFrame(animate);const wallDt=Math.max(0,(now-last)/1000),dt=Math.min(.06,wallDt);last=now;guardClock.tick(now);timeLapse.tick();
 if(document.hidden){radioVoice.sync(true);syncSiren(false,0,0);syncPoliceSiren(false);syncBuildingAlarm(0);syncAmbience({},true);syncTruckSounds({},true);return;}

 updateGarageWarnings(district.doors,now);updateGarageWarnings(localStation.doors,now);
 const hour=state.minute/60%24,night=(hour>=20||hour<7);if(night!==lastNight){lastNight=night;world.background.set(night?'#15272e':'#acbfbc');world.fog.color.copy(world.background);hemi.intensity=night?.5:2;sun.intensity=night?.3:3.2;sun.color.set(night?'#9bbdda':'#fff0d3');district.lamps.forEach(l=>l.material.emissiveIntensity=night?3:.15);$('night').textContent=night?'☀ Éclairage de jour':'☾ Éclairage de nuit';}
 radioVoice.sync(state.paused||state.ended||document.hidden);const soundingEngines=engines.filter(e=>e.siren||autoSiren(e,roadVehicles(),sirenJunctions)),fireSirenEngines=soundingEngines.filter(e=>e.kind!=='SAMU'),smurSirenEngines=soundingEngines.filter(e=>e.kind==='SAMU'),gainFor=list=>Math.max(0,...list.map(e=>vehicleSirenGain(e)*sirenScheduleScale(state.minute))),sirenEnabled=!document.hidden&&!state.paused&&!state.ended&&!timeLapse.running();sun.position.x=-65-90*timeLapse.sweep();syncSiren(sirenEnabled&&fireSirenEngines.length>0,gainFor(fireSirenEngines),vehicleSirenGain(selected())*sirenScheduleScale(state.minute),sirenEnabled&&smurSirenEngines.length>0,gainFor(smurSirenEngines));const lawSirens=police.units.filter(v=>!v.retired&&policeSiren(v)),gendarmerieSirens=lawSirens.filter(v=>v.force==='GN'),policeSirens=lawSirens.filter(v=>v.force!=='GN');syncPoliceSiren(sirenEnabled&&policeSirens.length>0,gainFor(policeSirens),sirenEnabled&&gendarmerieSirens.length>0,gainFor(gendarmerieSirens));syncBuildingAlarm(sirenEnabled?buildingAlarmGain(state.calls,buildingGain):0);extraFeatures?.visuals(elapsed,night);forestFire.visuals(state,elapsed);syncAmbience(extraFeatures?.ambient()||{},state.paused||state.ended);if(trackIgnition(engines,state.minute,now).some(e=>truckGain(e)>.05))startIgnition();syncTruckSounds(vehicleSoundLevels(engines,state.calls,truckGain,now),state.paused||state.ended);district.beach.update(elapsed,state.minute);volunteerTravel.lights(night);noria.visuals();for(const e of engines){updateStationRefillVisual(e);animateContainer(e);}life.update(elapsed,state,engines);localStation.update(engines,state.minute);police.lights(elapsed,night,camera.position);police.detail(camera.position);specialists.lights(elapsed,night,camera.position);homeLife.update(state,engines.find(e=>e.kind==='VLCG'));responseFx.update(elapsed,state);incidentLife.update(state,engines,elapsed);cityActivity.update(state.minute,elapsed,(p,pad)=>perimeters.blockedPoint(p,pad),state.campaign?state.conditions:null);foamVisuals.update(state.calls);extricationVisuals.update(state.calls,engines,hazards,victims,elapsed);updateSupplyCrew(elapsed);updateElevatorVictims();updateRescueVictims();updateNauticalVisuals(elapsed);for(const [id,record]of victims){const c=state.calls.find(x=>x.id===id);if(c&&!c.nautical&&!c.complication)record.model.visible=!!c.patients?.some(p=>!p.evacuated&&!p.deceased&&(!p.assignedTo||!(p.transportRequired!==false&&engines.find(e=>e.id===p.assignedTo)?.patientProgress>.5)));else if(c?.patients?.every(p=>p.evacuated||p.assignedTo&&engines.find(e=>e.id===p.assignedTo)?.patientProgress>.5))record.model.visible=false;}aerialVisuals.update(state,elapsed,victims);for(const [id,effect]of fireEffects){const c=state.calls.find(c=>c.id===id);effect.setActive(!c?.forestFire&&c?.status!=='closed'&&c?.progress<1&&(!c.inspection||c.fireConfirmed===true));const waterOnFire=engines.reduce((sum,e)=>sum+(e.call===id&&e.status==='scene'?(e.flow||0)+(e.externalFlow||0):0),0);effect.update(elapsed,(1-(c?.progress||0))*(1+(c?.spread||0)*.5),c?.spread||0,c?.fireFront,Math.min(1,waterOnFire/500));}for(const e of engines){e.model.visible=e.localVolunteer||!e.mutualAid||!['ready','departing'].includes(e.status);{const lamps=responseHeadlights(e,night);e.model.userData.headlights.forEach(l=>l.material.emissiveIntensity=lamps?4:0);updateTailLights(e.model,lamps,night);}updateHazardLamps(e.model,!!e.hazards,now);const pulse=Math.sin(now*.018+(e.home[0]))>0;updateBlueLedEffects(e.model,e.beacons||e.model.userData.routineTesting,now,night);updatePenetrationLights(e.model,e.beacons,pulse);updateAmberEffects(e.model,e.model.userData.routineAmber||amberDefault(e),e.model.userData.routineAmber?e.amberPattern||'alternate':amberPatternFor(e),now,night,camera.position);const rotating=updateRotaryBeacons(e.model,e.beacons||e.model.userData.routineTesting,elapsed,camera.position);updateMastBeacon(e,e.beacons||e.model.userData.routineTesting,elapsed,camera.position);e.model.userData.light.visible=!rotating&&e.beacons&&e.model.userData.beacons.length>0;e.model.userData.light.intensity=e.model.userData.light.visible&&(pulse||e.model.userData.blueLedEffects?.domes?.length)?(night?8:3):0;e.model.userData.ring.visible=false;}for(const v of district.citizens){if(v.model.visible===false)continue;const r=v.road,phase=((state.minute-state.shiftStart)*.022+v.phase)%2,t=phase<1?phase:2-phase,dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz);perimeters.movePedestrian(v,[r.a[0]+dx*t+dz/len*5.7,r.a[1]+dz*t-dx/len*5.7],state.paused||document.hidden?0:dt);v.model.children[1].rotation.x=v.waitingForPerimeter?0:Math.sin(elapsed*6+v.phase)*.4;v.model.children[2].rotation.x=-v.model.children[1].rotation.x;}for(const v of district.traffic)v.model.userData.headlights.forEach(l=>l.material.emissiveIntensity=night?3:0);for(const [id,h]of hazards){const c=state.calls.find(c=>c.id===id);if(c?.requires==='CCF')h.children.forEach((f,i)=>{f.scale.y=(.8+Math.sin(elapsed*8+i)*.3)*(1-c.progress);});}for(const [id,m]of markers){m.scale.setScalar(1+Math.sin(elapsed*3+id)*.15);}
 easeView(dt);panKeyboard(dt);updateAgresAvatar(dt);updateWalkers(wallDt);updateCrowd(camera);if(follow){const onFoot=state.role==='agres'&&agresAvatar?.visible,target=(onFoot?agresAvatar.position:followed().model.position).clone();target.y=1;
  // À pied, la caméra avance exactement avec le personnage : en retard, elle le laissait glisser à l'écran puis s'y figer.
  if(onFoot){const v=agresWalk.velocity,step=new T.Vector3(v.x*dt,0,v.z*dt);controls.target.add(step);camera.position.add(step);}
  const delta=target.sub(controls.target).multiplyScalar(onFoot?1-Math.exp(-5*dt):Math.min(1,dt*3));controls.target.add(delta);camera.position.add(delta);turnView(onFoot?null:followed(),dt);}else turnView(null);controls.update();if(++shadowFrame%(agresSpeed?2:3)===0&&(agresSpeed||now-lastShadow>100)){renderer.shadowMap.needsUpdate=true;lastShadow=now;}positionLancePopup();memoryGuard.tick(now);lightBudget.apply(controls.target,now);renderer.render(world,camera);performanceOverlay.frame(now,renderer.info);lightBudget.release();if(now-lastUI>600){renderUI();renderLancePopup();lastUI=now;}}
document.querySelector('.sceneCaption').innerHTML=`<span class="eyebrow">${block.name}</span><span>Centre-ville · commerces · forêt & lac · stade · rocade</span>`;state.selected='VLCG';setGarage(true);extraFeatures=installGuardFeatures({state,engines,world,district,camera,controls,renderer,modal,renderUI,selectIncident,selectEngine,engageUnits,returnEngine,onCall,log,callNow,navigationDistance,arrive});
if(resumeGuard){try{restoreGuard(resumeGuard,state,engines,district.hydrants,camera,controls,c=>onCall(c,true));}catch(error){state.paused=true;log('Reprise impossible : '+error.message,true);}}if(document.body?.dataset)document.body.dataset.role=state.role||'';
log(resumeGuard?`Garde reprise à ${time(state.minute)} · simulation en pause.`:`Prise de garde à 08:00. ${playerLabel(state.playerProfile)}, vous dirigez le centre et pouvez vous rendre sur place avec votre VLCG.`);tickShift(state,0,onCall);renderUI();
// L'écran de chargement reste lisible : la version y est vérifiée avant le brief, qui s'afficherait par-dessus.
export const groundHeight=createGroundHeight(world,(x,z)=>{const d=nearestRoad([x,z]).distance;return d<4.5?.225:d<6.3?.105:0;});setGround(groundHeight);
// Le décor et les éclairages (gyrophares, phares) sont préparés ici, derrière l'écran de chargement.
const inBrowser=/Chrome|Safari|Firefox|Edg/i.test(globalThis.navigator?.userAgent||'');
function finishLoading(){
 if(staticPass&&(performance.now()-staticPass.at<SETTLE[0]||staticPass.frames<SETTLE[1])){setTimeout(finishLoading,50);return;}
 if(staticPass)groupScenery();lightBudget.warm();$('loading').remove();if(!resumeGuard&&inBrowser)showShiftBrief();
}
if(inBrowser&&staticBatching)staticPass={at:performance.now(),frames:0,shots:snapshotStatic(world,liveParts())};
const loadingLeft=LOADING_MIN_MS-performance.now();if(loadingLeft>0)setTimeout(finishLoading,loadingLeft);else finishLoading();requestAnimationFrame(animate);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});

export {extricationVisuals,aerialVisuals,requestAerial,state,engines,homeLife,statusText,destinationText,applyPlayerProfile,showPlayerProfile,respond,engageUnits,tickEngines,selectEngine,selectIncident,returnEngine,controls,capability,cameraKeys,panKeyboard,camera,onCall,advanceSimulation,endShift,updatePatientHealth,placeVehicleAt};

export {applyRoleView,cityActivity,incidentLife,noria,police,specialists,perimeters,aftermath,openPlacement,choosePlacement,tacticalOptions,placementMarkers,reactiveTraffic,advanceTraffic,volunteerTravel,roadVehicles,hazards,fireEffects,updateNauticalVisuals,divingTeams,vehicleObstacles,trafficControl,timeLapse,district,setRoute,advanceVehicle,moveTraffic};

export {recoverNonPlayers,configureStation,refreshStation,lakeIntake,toggleLakeSupply,ventilation,buildingActions,roadClearance,finishCall,navigationDistance,vehicleSirenGain,repositionEngine,toggleHydrant};

export {standbyStaff,openCodis,setMarkup,showShiftBrief,notifySmur,smurRegulation,staffAlerts,cisActivity,agresAction,renderRolePanel};

export {extraFeatures,dispatchUnits,autoSiren};
export const staticBatchReport=()=>staticPass;
export const agresAvatarLook=()=>agresAvatar?{look:agresAvatar.userData.look}:null;
export const policeSiren=v=>!!(v.siren||v.sirenHeld||patrolSiren(v));
export const agresKey=(key,down=true,repeat=false)=>{if(key===' ')agresWalk.running=down;else if(down)agresArrow(key,repeat);else agresWalk.release(key);};
export const agresBody=()=>({aboard:state.agresAboard||null,visible:!!agresAvatar?.visible,position:agresAvatar?[agresAvatar.position.x,agresAvatar.position.z]:null,walking:agresWalkMode,boarding:agresBoarding,walkTo:agresWalkTo,leg:agresAvatar?.children[1].rotation.x||0,look:[controls.target.x,controls.target.z]});
export const agresClickGround=point=>{if(agresWalkMode){agresWalkTo=point.slice();agresBoarding=false;}};
// Mesure de diagnostic : temps moyen d'une image (processeur + carte graphique) et nombre d'appels de dessin.
export function measureRender(n=20){const gl=renderer.getContext();lightBudget.apply(controls.target,performance.now());renderer.render(world,camera);gl.finish();const t=performance.now();for(let i=0;i<n;i++){renderer.shadowMap.needsUpdate=i%3===0;renderer.render(world,camera);}gl.finish();lightBudget.release();return {level:lightBudget.level,ms:+((performance.now()-t)/n).toFixed(2),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};}
export function renderStats(){return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,pixelRatio:renderer.getPixelRatio()};}
