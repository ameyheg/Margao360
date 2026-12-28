"use strict";

const $ = id => document.getElementById(id);
const named = (selector, dataKey) => Object.fromEntries(
  [...document.querySelectorAll(selector)].map(node => [node.dataset[dataKey], (node.querySelector("span") || node).textContent.trim()])
);
const festivals = named("[data-festival]", "festival");
const places = named("[data-place]", "place");
const tours = {day:"A Day in Margao", drone:"Drone tour", scooter:"Scooter tour", walk:"Walking tour", wander:"Free walk", ride:"Ride a scooter", free:"Free flight"};
const web = location.protocol === "https:" || location.protocol === "http:";
const targetOrigin = web ? location.origin : "*";
const assets = window.MargaoOfflineAssets || {};
let frame, ready = false, desired = {}, nativeState = {}, sceneTimer, noticeTimer, fallbackActive=false;
let requestNumber = 0;
let christmasPreviewAudio;
const requests = new Map();

function asset(path) { return assets[path] || path; }
function tell(text) {
  clearTimeout(noticeTimer);
  $("notice").textContent = text;
  $("notice").hidden = false;
  noticeTimer = setTimeout(() => { $("notice").hidden = true; }, 3500);
}
function toggleChoice(selector, key, value) {
  document.querySelectorAll(selector).forEach(node => node.setAttribute("aria-pressed", String(node.dataset[key] === value)));
}
const storyKeys = {day:"everyday"};
function showStory(intent) {
  const all = window.MargaoStories;
  const story = intent.place ? all.place[intent.place] : intent.tour ? all.tour[intent.tour] :
    all.festival[storyKeys[intent.moment] || intent.moment || intent.festival];
  $("story").hidden = !story || inLife;
  if (!story) return;
  $("story-title").textContent = story.title;
  $("story-text").textContent = story.text;
  $("story-hint").hidden = !story.hint;
  $("story-hint").textContent = story.hint || "";
  // The three big parades can be browsed one float at a time.
  const parade = intent.place || intent.tour || intent.moment ? null : all.floats?.[intent.festival];
  $("float-picker").hidden = !parade;
  if (parade) {
    const n = intent.float || 1;
    $("float-name").textContent = `Float ${n} of ${parade.length}: ${parade[n - 1]}`;
  }
}
function stepFloat(by) {
  const count = window.MargaoStories.floats[desired.festival].length;
  const {hour, pose, ...rest} = desired;
  activate({...rest, float:((desired.float || 1) - 1 + by + count) % count + 1}, "festivals");
}
$("float-back").onclick = () => stepFloat(-1);
$("float-next").onclick = () => stepFloat(1);
// On a phone the lists are longer than the screen. Return to the 3D view after a choice.
function bringSceneIntoView() {
  const box = $("viewport").getBoundingClientRect();
  if (box.top >= 0 && box.bottom <= innerHeight) return;
  if (innerWidth > 760 && box.top >= 0 && box.top < innerHeight * .4) return;
  $("viewport").scrollIntoView({block:"start", behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
}
function showTab(tab) {
  for (const id of ["tours", "festivals", "places", "life"]) $(id).hidden = tab !== id;
  toggleChoice("[data-tab]", "tab", tab);displayLife(tab);
}
function message(action, payload = {}) {
  if (ready) frame.contentWindow.postMessage({channel:"margao-app", action, ...payload}, targetOrigin);
}
function getState() {
  if (!ready) return Promise.resolve(nativeState);
  return new Promise(resolve => {
    const id = ++requestNumber;
    const timer = setTimeout(() => { requests.delete(id); resolve(nativeState); }, 400);
    requests.set(id, state => { clearTimeout(timer); resolve(state); });
    message("snapshot", {id});
  });
}
function displaySound(enabled) {
  $("sound").setAttribute("aria-pressed", String(enabled));
  $("sound").textContent = enabled ? "Sound on" : "Sound off";
}
function pauseChristmasPreviewAudio() {
  if (!christmasPreviewAudio) return;
  christmasPreviewAudio.pause();
  if (!ready) displaySound(false);
}
function sceneError() {
  clearTimeout(sceneTimer);
  fallbackActive=true;
  frame?.remove();
  frame=undefined;
  ready=false;
  $("waiting").hidden = true;
  $("scene-error").hidden = false;
  $("scene-label").textContent = desired.place==="santa" ? "Santa preview" : "3D scene preview";
  $("wave").disabled=false;
  if (desired.festival === "christmas") displaySound(false);
}
function loadFrame() {
  pauseChristmasPreviewAudio();
  stopPreview();
  frame?.remove();
  ready = false;
  fallbackActive=false;
  frame = document.createElement("iframe");
  frame.title = "Explore the interactive 3D reconstruction of Margao";
  frame.setAttribute("allow", "autoplay; fullscreen");
  frame.setAttribute("allowfullscreen", "");
  const current = frame;
  const mount = () => {
    if (frame !== current) return;
    if (assets.scene) current.srcdoc = assets.scene;
    else current.src = "scene/index.html?v=74";
    $("frame-mount").replaceChildren(current);
  };
  if (location.protocol === "file:" && !assets.scene) {
    const pack = document.createElement("script");
    pack.src = "scene/offline.js";
    pack.onload = () => { Object.assign(assets, window.MargaoOfflineAssets); mount(); };
    pack.onerror = sceneError;
    document.head.append(pack);
  } else mount();
  $("waiting").hidden = false;
  $("scene-error").hidden = true;
  clearTimeout(sceneTimer);
  sceneTimer = setTimeout(sceneError, 45000);
}
function showStudio() {
  if (!$("studio").hidden) return;
  $("hero").hidden = true;
  $("discover").hidden = true;
  $("people-home").hidden = true;
  $("places-gallery").hidden = true;
  $("studio").hidden = false;
  scrollTo(0, 0);
  loadFrame();
}
function validPose(value) {
  return Array.isArray(value) && value.length === 7 && value.every(n => Number.isFinite(n) && Math.abs(n) < 900);
}
function viewTitle(intent) {
  if (intent.moment) return intent.moment === "day" ? "Municipal Garden · afternoon" : "Shigmo · Grace Church road";
  if (intent.tour) return tours[intent.tour];
  if (intent.place) return places[intent.place];
  if (intent.festival) return festivals[intent.festival];
  return "Municipal Garden";
}
function queryFor(intent, state) {
  const query = new URLSearchParams();
  for (const key of ["moment", "tour", "place", "festival", "float"]) if (intent[key]) query.set(key, intent[key]);
  if (typeof state?.rain === "boolean" ? state.rain : intent.rain) query.set("rain", "1");
  if (state && !intent.moment && !intent.tour) {
    if (Number.isFinite(state.hour)) query.set("hour", state.hour.toFixed(2));
    if (validPose(state.pose)) query.set("pose", state.pose.map(n => n.toFixed(2)).join(","));
  }
  return query;
}
function intentFromURL() {
  const q = new URLSearchParams(location.search);
  const result = {};
  if (q.get("place")==="santa") result.festival="christmas";
  if (["day", "shigmo"].includes(q.get("moment"))) result.moment = q.get("moment");
  if (Object.hasOwn(tours, q.get("tour"))) result.tour = q.get("tour");
  if (Object.hasOwn(places, q.get("place"))) result.place = q.get("place");
  if (Object.hasOwn(festivals, q.get("festival"))) result.festival = q.get("festival");
  if (["carnival","shigmo","narkasur"].includes(result.festival) && (result.festival==="narkasur"?/^[1-7]$/:/^[1-9]$/).test(q.get("float"))) result.float=Number(q.get("float"));
  if (q.get("rain") === "1") result.rain = true;
  const hour = Number(q.get("hour"));
  if (q.has("hour") && Number.isFinite(hour) && hour >= 0 && hour <= 24) result.hour = hour;
  if (q.has("pose")) {
    const pose = q.get("pose").split(",").map(Number);
    if (validPose(pose)) result.pose = pose;
  }
  return result;
}
const landmarkStills = {south:"drone",north:"drone",grace:"walk",steps:"walk",sbi:"scooter",mandap:"ganesh",parade:"shigmo"};
const streetRenders = {sabina:"road-sabina",sbipilots:"road-sbipilots",sabinacorner:"road-sabinacorner",oldstand:"road-oldstand",busbays:"road-busbays",gomant:"road-gomant",gomantshops:"road-gomantshops",kandeel:"road-kandeel",lohia:"road-lohia",lohiastage:"road-lohiastage",petrolrow:"road-petrolrow",bharat:"road-bharat",clubhp:"road-clubhp",postpump:"road-postpump",behind:"road-behind",naikrow:"road-naikrow",residency:"road-residency",nova:"road-nova",saloon:"road-saloon",kamat:"road-kamat",kamatdoor:"road-kamatdoor",busstop:"road-busstop",comunidade:"road-comunidade",snows:"road-snows",rosgaddo:"road-rosgaddo",kamatroad:"road-kamatroad",collectorate:"road-collectorate",officegate:"road-officegate",mabaisteps:"road-mabaisteps",officecorner:"road-officecorner",avenue:"road-avenue",longuinhos:"road-longuinhos",penguim:"road-penguim",carocenter:"road-carocenter",bharne:"road-bharne",costapereira:"road-costapereira",pimenta:"road-pimenta",sbicorner:"sbi-corner",fatimagaddos:"fatima-gaddos",gaddos:"gaddos",sbiside:"sbi-side",gate:"garden-gate",street:"still-drone",mabaisouth:"mabai-south",federal:"federal",raikar:"raikar",southwalk:"southwalk",mabai:"mabai",mabaiwalk:"mabai-walk",choko:"choko",specto:"specto",klobby:"klobby",market:"poders",papers:"news-vendor",pilots:"pilot-stand",family:"family-walk",friends:"garden-friends",counter:"khadi-counter",school:"fatima-portico",fatimaside:"fatima-gate-2",fatimacourt:"fatima-court",fatimaassembly:"fatima-assembly",fatimafaces:"fatima-faces",fatimarows:"fatima-rows",fatimabalcony:"fatima-balcony",fatimaplay:"fatima-play",fatimainside:"fatima-inside",fatimaroof:"fatima-aerial",grace:"grace-court",sbi:"sbi-front",north:"aga-khan",south:"formal-garden",santa:"meet-santa",council:"street-detail",post:"post-arcade","grace-shops":"grace-estate-garden","lohia-shops":"grace-estate-lohia",steps:"grace-estate-steps"};
const festivalStills = new Set(["carnival","shigmo","narkasur","lanterns","ganesh","visarjan","christmas"]);
function setBackdrop(intent) {
  document.querySelector(".backdrop").style.objectFit=[...["avenue", "longuinhos", "penguim", "carocenter", "bharne", "costapereira", "pimenta", "collectorate", "officegate", "mabaisteps", "officecorner", "kamat", "kamatdoor", "busstop", "kamatroad", "comunidade", "snows", "rosgaddo", "petrolrow", "bharat", "clubhp", "postpump", "behind", "naikrow", "residency", "nova", "saloon", "sabina", "sbipilots", "sabinacorner", "oldstand", "busbays", "gomant", "gomantshops", "kandeel", "lohia", "lohiastage"],"mabaisouth","federal","raikar","southwalk","mabai","choko","specto","klobby","mabaiwalk"].includes(intent.place)?"contain":"";
  if (intent.tour) {
    const view = intent.tour === "scooter" ? "ride-scooter" : intent.tour === "drone" ? "still-drone" : "tour-" + intent.tour;
    document.querySelector(".backdrop").src = asset("media/" + view + ".webp?v=74");
    return;
  }
  if (intent.place === "benches") {
    const view = intent.rain ? "garden-benches-rain" : "garden-benches";
    document.querySelector(".backdrop").src = asset("media/" + view + ".webp?v=74");
    return;
  }
  if (streetRenders[intent.place]) {
    document.querySelector(".backdrop").src = asset("media/" + streetRenders[intent.place] + ".webp?v=74");
    return;
  }
  if (intent.festival==="shigmo" && [2,7,8].includes(intent.float) && !intent.place && !intent.tour && !intent.moment) {
    document.querySelector(".backdrop").src = asset("media/" + {2:"krishna",7:"durga",8:"narsimha"}[intent.float] + ".webp?v=74");
    return;
  }
  const still = intent.moment === "day" ? "drone" : intent.moment === "shigmo" ? "shigmo" :
    landmarkStills[intent.place] || (festivalStills.has(intent.festival) ? intent.festival : "");
  const name = still === "christmas" ? "christmas-santas" : still;
  const path = name ? "media/still-" + name + ".webp" : "media/city-cover.webp";
  document.querySelector(".backdrop").src = asset(path+(['carnival','shigmo','narkasur'].includes(name)?"?v=74":""));
}
function activate(intent, tab, updateURL = true) {
  // Jump to a clear morning for the assembly. Preserve a shared time or weather.
  if((intent.place==="fatimaassembly"||intent.place==="fatimarows"||intent.place==="fatimafaces")&&!Number.isFinite(intent.hour)){
    intent={...intent,hour:8,rain:false,festival:"everyday"};
  }
  // The gaddo is only there in the evening.
  if(intent.place==="rosgaddo"&&!(intent.hour>=17.2&&intent.hour<23.9))intent={...intent,hour:19.25};
  showStudio();
  $("photo-view").hidden = true;
  stopPreview();
  if(fallbackActive)$("scene-error").hidden=false;
  desired = {...intent};
  if(!ready)city.config({hour:intent.hour??({shigmo:18.6,ganesh:17.65,narkasur:20.2,christmas:19.4,lanterns:18.7}[intent.festival]??15.5),sky:intent.rain?'rain':'sun',event:intent.festival||'everyday'});
  const meeting=intent.place==="santa";
  $("viewport").classList.toggle("meeting-santa",meeting);
  $("wave").hidden=!meeting;
  $("wave").disabled=!ready&&!fallbackActive;
  $("rain").setAttribute("aria-pressed", String(!!intent.rain));
  setBackdrop(intent);
  const impliedFestival = intent.moment === "shigmo" ? "shigmo" : intent.moment === "day" ? "everyday" : intent.festival;
  if (impliedFestival !== "christmas") pauseChristmasPreviewAudio();
  $("scene-label").textContent = meeting&&fallbackActive?"Santa preview":viewTitle(intent);
  if (tab) showTab(tab);
  toggleChoice("[data-tour]", "tour", intent.tour);
  toggleChoice("[data-festival]", "festival", impliedFestival);
  toggleChoice(".moment-actions [data-moment]", "moment", intent.moment);
  toggleChoice("[data-place]", "place", intent.place);
  const photo = window.MargaoPhotos?.[intent.place];
  const pano=window.frontageViews?.[intent.place];
  $("comparison").hidden=!(pano||photo);
  $("panorama").hidden=!(pano||photo?.external);
  $("open-photo").hidden=!photo||!!photo.external;
  $("panorama").textContent=pano?"Compare in Street View":"See the real photo";
  if(photo?.external)$("panorama").href=photo.source;
  if(pano){$("panorama").href=pano;$("comparison-label").textContent="Padre Miranda Road · January 2026"}
  if (intent.place==="sbicorner"||["avenue", "longuinhos", "penguim", "carocenter", "bharne", "costapereira", "pimenta", "collectorate", "officegate", "mabaisteps", "officecorner"].includes(intent.place)) $("comparison-label").textContent="Abade Faria Road · January 2026";
  if (["collectorate", "officegate", "mabaisteps", "officecorner"].includes(intent.place)) $("comparison-label").textContent="Padre Miranda Road · January 2026";
  if (["petrolrow", "bharat", "clubhp", "postpump"].includes(intent.place)) $("comparison-label").textContent="SBI to Post Office · January 2026";
  if (["behind", "naikrow", "residency", "nova", "saloon"].includes(intent.place)) $("comparison-label").textContent="Opposite the Municipal Council · January 2026";
  if (["sabina", "sbipilots", "sabinacorner", "oldstand", "busbays", "gomant", "gomantshops"].includes(intent.place)) $("comparison-label").textContent="Old Bus Stand · January 2026";
  if (["kandeel", "lohia", "lohiastage"].includes(intent.place)) $("comparison-label").textContent="Kandeel and Lohia Maidan · January 2026";
  if (intent.place==="snows") $("comparison-label").textContent="Isidorio Baptista Road · January 2026";
  if (photo) $("comparison-label").textContent = photo.caption;
  if (['school','gaddos','sbiside','fatimagaddos'].includes(intent.place)) $("comparison-label").textContent = "M Menezes Road · January 2026";
  if (intent.place==='fatimacourt'||intent.place==='fatimaside') $("comparison-label").textContent = "Rua Miguel de Loyola Furtado · January 2026";
  if (web && updateURL) {
    const q = queryFor(intent);
    history.replaceState(null, "", q.size ? "?" + q.toString() : location.pathname);
  }
  message("activate", desired);
  onFoot = false;
  showStory(intent);
  if (!inLife) bringSceneIntoView();
}
let onFoot = false;
function updateState(state) {
  nativeState = state;city.paused=!state.moving;
  if(inLife)syncControls();
  if (Number.isFinite(state.hour)) {
    $("hour").value = state.hour;
    const minutes = Math.round(state.hour * 60);
    $("hour-value").value = String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
  }
  $("quality").value = state.quality ?? (innerWidth <= 680 ? 0 : 1);
  $("rain").setAttribute("aria-pressed", String(!!state.rain));
  if (desired.place === "benches" && Boolean(desired.rain) !== Boolean(state.rain)) {
    desired.rain = Boolean(state.rain);
    setBackdrop(desired);
  }
  displaySound(!!state.sound);
  $("motion").setAttribute("aria-pressed", String(!!state.moving));
  $("motion").textContent = state.moving ? "Pause motion" : "Play motion";
  // Leaving a walk, ride or flight returns to the view from above.
  if (state.tour || state.flight) onFoot = true;
  else if (onFoot) {
    onFoot = false;
    if (desired.tour || ["gate", "mabaiwalk", "southwalk"].includes(desired.place)) {
      desired = {place:"street", festival:state.festival, rain:state.rain};
      toggleChoice("[data-tour]", "tour", null);
      toggleChoice("[data-place]", "place", "street");
      $("scene-label").textContent = viewTitle(desired);
      showStory(desired);
    }
  }
}
window.addEventListener("message", event => {
  if (event.source !== frame?.contentWindow || (web && event.origin !== location.origin)) return;
  const data = event.data;
  if (data?.channel !== "margao-scene") return;
  if (data.type === "ready") {
    clearTimeout(sceneTimer);
    ready = true;
    $("wave").disabled = false;
    $("scene-label").textContent = viewTitle(desired);
    $("waiting").hidden = true;
    $("scene-error").hidden = true;
    message("activate", {...desired,hour:inLife?city.hour:desired.hour});
    if(inLife){message("city");if(!wantMap)message("resident",{id:city.selected})}
  } else if (data.type === "error") {
    if (data.fatal) sceneError();
    else tell(data.message || "That control is unavailable.");
  } else if (data.type === "state") {
    if (data.id && requests.has(data.id)) { requests.get(data.id)(data.state); requests.delete(data.id); }
    if (!data.id) updateState(data.state);
  } else if (data.type === "photo" && data.url) {
    const link = document.createElement("a");
    link.href = data.url;
    link.download = "Margao_Alive_View.png";
    link.click();
    tell("Photo ready to share.");
  }
});

async function copy(text) {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
  }
  const node = document.createElement("textarea");
  node.value = text;
  node.className = "offscreen";
  document.body.append(node);
  node.select();
  const ok = document.execCommand("copy");
  node.remove();
  return ok;
}
async function share() {
  if (!web) {
    if (ready) message("photo");
    else tell("Open the 3D view before saving a photo.");
    return;
  }
  const state = await getState();
  const intent = {...desired};
  if (!intent.moment && state.festival && state.festival !== "everyday") intent.festival = state.festival;
  const link = new URL(location.pathname, location.href);
  link.search = queryFor(intent, state).toString() || "explore=1";
  if(inLife){link.search='';link.searchParams.set('life',city.selected);link.searchParams.set('hour',city.hour.toFixed(2));link.searchParams.set('festival',city.event);if(city.weather==='rain')link.searchParams.set('rain','1')}
  if (navigator.share) {
    try { await navigator.share({title:"Margao Alive", text:viewTitle(intent), url:link.href}); return; }
    catch (error) { if (error.name === "AbortError") return; }
  }
  if (await copy(link.href)) tell("View link copied.");
  else window.prompt("Copy the link to this view", link.href);
}
let alternatePhoto = false;
function openPhoto(useAlternate = false, moveFocus = true) {
  const photo = window.MargaoPhotos?.[desired.place];
  if (!photo || photo.external) return;
  alternatePhoto = useAlternate && !!photo.alternate;
  const item = alternatePhoto ? photo.alternate : photo;
  const img = $("landmark-photo");
  const credit = $("photo-credit");
  const swap = $("alternate-photo");
  img.alt = item.alt;
  img.src = asset(!web && item.offline ? item.offline : item.path);
  swap.hidden = !photo.alternate;
  swap.textContent = alternatePhoto ? "Entrance photo" : "Aerial photo";
  const link = document.createElement("a");
  link.href = item.source;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = item.credit;
  credit.replaceChildren(document.createTextNode(!web && item.offline ? "Annotated aerial · " : item.note || ""), link);
  if (item.more) {
    const more = document.createElement("a");
    [more.href, more.textContent] = item.more;
    more.target = "_blank";
    more.rel = "noopener";
    credit.append(more);
  }
  if (item.license) {
    const license = document.createElement("a");
    license.href = item.license;
    license.target = "_blank";
    license.rel = "noopener";
    license.textContent = "Licence";
    credit.append(license);
  }
  $("photo-view").hidden = false;
  if (moveFocus) $("back-to-model").focus();
}
$("alternate-photo").onclick = () => openPhoto(!alternatePhoto, false);
$("landmark-photo").addEventListener("error", event => {
  const fallback = window.MargaoPhotos?.[desired.place]?.fallback;
  const img = event.currentTarget;
  if (fallback && img.getAttribute("src") !== asset(fallback)) {
    img.src = asset(fallback);
    img.alt = "Annotated aerial reference of " + viewTitle(desired);
    $("photo-credit").prepend(document.createTextNode("Aerial reference · "));
    return;
  }
  tell("The photo could not load. Open its credited source to view it.");
});
$("back-to-model").onclick = () => { $("photo-view").hidden = true; $("open-photo").focus(); };
$("open-photo").onclick = () => openPhoto();
$("start").onclick = () => { activate({place:"gate", festival:"everyday"}, "tours"); $("tab-tours").focus({preventScroll:true}); };
$("retry").onclick = loadFrame;
$("share").onclick = () => share().catch(() => tell("Sharing is unavailable on this device."));
$("sound").onclick = async () => {
  if (ready) { message("sound"); return; }
  if (!fallbackActive || desired.festival !== "christmas") {
    tell("Sound is available when the 3D scene opens.");
    return;
  }
  if (!christmasPreviewAudio) {
    christmasPreviewAudio = new Audio(asset("scene/assets/audio/christmas.mp3"));
    christmasPreviewAudio.loop = true;
  }
  if (!christmasPreviewAudio.paused) { pauseChristmasPreviewAudio(); return; }
  stopPreview();
  christmasPreviewAudio.volume = Number($("music").value);
  try {
    await christmasPreviewAudio.play();
    if (fallbackActive && !christmasPreviewAudio.paused) displaySound(true);
  } catch (error) {
    if (error.name !== "AbortError") tell("The Christmas music could not play on this device.");
  }
};
$("motion").onclick = () => {if(ready)message("motion");else {city.paused=!city.paused;syncControls()}};
$("snapshot").onclick = () => {if(onMap()){let a=document.createElement('a');a.download='Margao-Alive.png';a.href=atlas.toDataURL();a.click()}else message("photo")};
$("fullscreen").onclick = async () => {
  const node = $("viewport");
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (node.requestFullscreen) await node.requestFullscreen();
    else tell("Full screen is unavailable on this device.");
  } catch { tell("Full screen is unavailable on this device."); }
};
$("rain").onclick = () => {
  if(inLife){editCity({sky:city.weather==='rain'?'sun':'rain'});syncControls();return}
  if (fallbackActive && desired.place === "benches") {
    activate({...desired, rain:!desired.rain}, "places");
    return;
  }
  message("rain", {enabled:!nativeState.rain});
};
$("hour").oninput = event => editCity({hour:+event.target.value});
$("quality").onchange = event => message("quality", {value:Number(event.target.value)});
$("paint").onchange = event => message("paint", {value:event.target.value});
for (const id of ["music", "ambient"]) $(id).oninput = event => {
  const value = Number(event.target.value);
  if (id === "music" && christmasPreviewAudio) christmasPreviewAudio.volume = value;
  message("volume", {id, value});
};
$("download-model").onclick = () => message("download");
for (const node of document.querySelectorAll("[data-tab]")) node.onclick = () => { $("photo-view").hidden = true; showTab(node.dataset.tab); };
for (const node of document.querySelectorAll("[data-tour]")) node.onclick = () => activate({tour:node.dataset.tour, festival:["free","wander","ride"].includes(node.dataset.tour)?nativeState.festival || desired.festival || "everyday":"everyday"}, "tours");
for (const node of document.querySelectorAll("[data-festival]")) node.onclick = () => activate({festival:node.dataset.festival}, "festivals");
for (const node of document.querySelectorAll("[data-moment]")) node.onclick = () => activate({moment:node.dataset.moment}, "festivals");
for (const node of document.querySelectorAll("[data-place]")) {
  node.onclick = () => {
    const place=node.dataset.place;
    const sharedMorning=(place==='school'||place.startsWith('fatima'))&&place!=='fatimaassembly'&&place!=='fatimarows'&&place!=='fatimafaces'&&city.hour>=7.75&&city.hour<8.75;
    activate({place, festival:node.dataset.inFestival || nativeState.festival || "everyday", rain:nativeState.rain ?? desired.rain,...(sharedMorning?{hour:city.hour}:{})}, "places");
  };
}

const trailerVideo = $("trailer-video");
const recorded = $("recorded-view");
let previewRange;
const hello = $("santa-hello");
function endGreeting(){
  hello.pause();
  hello.hidden=true;
  if(desired.place==="santa"&&fallbackActive){
    $("wave").hidden=false;
    $("scene-error").hidden=false;
  }
}
hello.addEventListener("ended",endGreeting);
$("wave").onclick = async () => {
  if(ready){message("wave");return;}
  if(!fallbackActive||desired.place!=="santa")return;
  stopPreview();
  if(!hello.getAttribute("src"))hello.src=asset("media/santa-greeting.mp4");
  hello.currentTime=0;
  hello.hidden=false;
  $("wave").hidden=true;
  $("scene-error").hidden=true;
  try { await hello.play(); }
  catch(error) {
    endGreeting();
    if(error.name!=="AbortError")tell("Santa’s greeting could not play on this device.");
  }
};
function stopPreview() {
  if(!hello.hidden)endGreeting();
  recorded.pause();
  recorded.hidden=true;
  $("wave").hidden=desired.place!=="santa";
  previewRange=undefined;
}
function mainTrailerSource(){return asset("media/Margao_Alive_Trailer.mp4");}
// Short scene previews for devices without 3D are still cut from the first trailer.
function previewSource(){return asset("media/Margao_360_Compact_Trailer.mp4");}
function fallbackRange(intent) {
  const namedRanges={
    drone:[24,28],free:[24,28],scooter:[15,18],ride:[15,18],
    walk:[28,35],wander:[28,35],day:[28,35],everyday:[0,15],street:[24,28],plan:[24,28],
    carnival:[47,54],shigmo:[54,60],ganesh:[60,63],visarjan:[63,66],
    narkasur:[66,70],lanterns:[70,74],christmas:[74,81],santa:[74,78],
    gate:[0,4],council:[0,4],market:[4,9],papers:[9,12],pilots:[12,15],
    sbi:[18,20],school:[20,22],fatimaside:[20,22],fatimacourt:[20,22],fatimainside:[20,22],fatimaplay:[20,22],fatimabalcony:[20,22],fatimaroof:[20,22],post:[22,24],
    south:[28,35],north:[24,28],family:[31,33],benches:[33,35],friends:[33,35],
    "grace-shops":[38,40],"lohia-shops":[38,40],counter:[40,42],
    steps:[42,44],grace:[42,47],mandap:[60,63],parade:[47,60]
  };
  if(intent.rain)return [35,38];
  if(intent.moment)return intent.moment==="day"?namedRanges.everyday:namedRanges.shigmo;
  return namedRanges[intent.tour||intent.place||intent.festival] || namedRanges.everyday;
}
$("play-preview").onclick = () => {
  pauseChristmasPreviewAudio();
  previewRange = fallbackRange(desired);
  recorded.hidden = false;
  $("scene-error").hidden = true;
  if (!recorded.getAttribute("src")) recorded.src = previewSource();
  if (recorded.readyState > 0) recorded.currentTime = previewRange[0];
  recorded.play().catch(() => tell("Use the video controls to start playback."));
};
recorded.addEventListener("loadedmetadata",()=>{if(previewRange)recorded.currentTime=previewRange[0];});
recorded.addEventListener("timeupdate",()=>{
  if(previewRange&&recorded.currentTime>=previewRange[1]){recorded.pause();recorded.currentTime=previewRange[0];}
});
const chapters = [
  [0,{place:"market"}],[5,{place:"council"}],[8,{place:"market"}],[9.5,{place:"papers"}],
  [11,{place:"fatimaassembly"}],[13,{place:"benches"}],[17,{place:"gate"}],[18.5,{place:"friends"}],
  [20,{place:"school"}],[21.5,{place:"oldstand"}],[23,{place:"kandeel"}],[24.5,{place:"snows"}],
  [26,{place:"lohia"}],[27.5,{place:"pilots"}],[29.5,{place:"petrolrow"}],[31.5,{place:"collectorate"}],
  [33,{place:"market",rain:true},"Explore the monsoon"],[35.4,{place:"collectorate",rain:true}],
  [38,{place:"council"}],[40,{place:"rosgaddo"}],[49.2,{festival:"narkasur"}],
  [67,{festival:"carnival"}],[68.5,{moment:"shigmo"}],[70,{place:"mandap",festival:"ganesh"}],
  [71.5,{place:"santa",festival:"christmas"}],[73,{tour:"drone"},"Start the drone tour"],
  [77,{place:"fatimaassembly"}],[79.4,{place:"council"}],[83.2,{place:"benches"}],
  [86,{place:"street"},"Explore Margao in 3D"]
];
function trailerChapter() {
  return chapters.findLast(chapter => trailerVideo.currentTime >= chapter[0]) || chapters[0];
}
function trailerCueLabel() {
  const [,intent,override] = trailerChapter();
  $("trailer-scene").textContent = override || "Explore " + viewTitle(intent);
}
trailerVideo.addEventListener("timeupdate", trailerCueLabel);
$("trailer-scene").onclick = () => {
  const [,intent] = trailerChapter();
  $("trailer").close();
  activate({...intent, festival:intent.festival || (intent.place ? "everyday" : undefined)}, intent.place ? "places" : intent.tour ? "tours" : "festivals");
  $(intent.place ? "tab-places" : intent.tour ? "tab-tours" : "tab-festivals").focus({preventScroll:true});
};
$("trailer").addEventListener("close", () => trailerVideo.pause());
for (const button of document.querySelectorAll("[data-open]")) {
  button.addEventListener("click", () => {
    const id = button.dataset.open;
    if (id === "trailer") pauseChristmasPreviewAudio();
    if (id === "trailer" && !trailerVideo.getAttribute("src")) {
      trailerVideo.src = mainTrailerSource();
      $("trailer-download").href = trailerVideo.src;
    }
    $(id).showModal();
    if (id === "trailer") trailerCueLabel();
  });
}
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
const uniqueSources = new Map();
for (const item of Object.values(window.MargaoPhotos || {})) {
  uniqueSources.set(item.source, item.credit);
  if (item.more) uniqueSources.set(...item.more);
}
for (const [url,label] of [...uniqueSources, ...(window.MargaoSources || [])]) {
  const row = document.createElement("li");
  const link = document.createElement("a");
  link.href=url; link.textContent=label; link.target="_blank"; link.rel="noopener noreferrer";
  row.append(link); $("sources-list").append(row);
}
// The atlas reads the same simulation as the renderer, including while WebGL is unavailable.
const city=window.MargaoLife,atlas=$('atlas'),mapCtx=atlas.getContext('2d'),aerial=new Image();
let wantMap=false,detail=false,overview=false,inLife=false,pins=[],initiated=false,meetNearby=-1,prevTime=performance.now(),lastUI=0,lastMap=0,lastLog;
const resident=()=>city.people[city.selected],onMap=()=>inLife&&(wantMap||!ready);
function avatar(node,id){node.style.backgroundPosition=(id%6*20)+'% '+(Math.floor(id/6)*100/3)+'%'}
function paintAtlas(){
 if(!aerial.naturalWidth)return;
 const w=atlas.clientWidth,h=atlas.clientHeight;if(!w||!h)return;
 const k=Math.min(devicePixelRatio||1,1.7);
 if(atlas.width!==Math.round(w*k)||atlas.height!==Math.round(h*k)){atlas.width=Math.round(w*k);atlas.height=Math.round(h*k)}
 const c=mapCtx,p=resident(),sz=overview?Math.min(w/244,h/382):detail?Math.max(w/73,h/49):Math.max(w/195,h/126),bound=(v,a,b)=>Math.max(a,Math.min(b,v));
 const cx=overview?-12:bound(p.x,-140+w/(2*sz),110-w/(2*sz)),cz=overview?144:bound(p.z,-40+h/(2*sz),328-h/(2*sz));
 const X=x=>w/2+(x-cx)*sz,Y=z=>h/2+(cz-z)*sz;
 c.setTransform(k,0,0,k,0,0);c.fillStyle='#122e28';c.fillRect(0,0,w,h);
 c.drawImage(aerial,X(-144),Y(336),264*sz,384*sz);
 const evening=Math.max(0,Math.min(1,(Math.abs(city.hour-12.5)-4.5)*.39));
 c.fillStyle='rgba(5,28,35,'+(.12+.55*evening+(city.weather==='sun'?0:.13))+')';c.fillRect(0,0,w,h);
 const fade=c.createLinearGradient(0,0,0,h);
 fade.addColorStop(0,'#081d207a');fade.addColorStop(.2,'#17332200');fade.addColorStop(.74,'#17332200');fade.addColorStop(1,'#081f24b0');
 c.fillStyle=fade;c.fillRect(0,0,w,h)
 function disc(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function tag(x,y,name,gold=false){
   c.font=(gold?'bold 13':'600 11')+'px system-ui';c.textAlign='center';
   const tw=c.measureText(name).width+16;
   if(y<52||y>h-22||x<tw/2||x>w-tw/2)return
   c.fillStyle=gold?'#ffe0a0':'#102920d9';c.beginPath();c.roundRect(x-tw/2,y-12,tw,23,6);c.fill()
   c.fillStyle=gold?'#122d25':'#fff8df';c.fillText(name,x,y+4);
 }
 if(city.road||['carnival','shigmo','visarjan','narkasur'].includes(city.event)){
  c.strokeStyle='#a24432';c.lineWidth=4;c.setLineDash([7,7]);c.beginPath()
  for(let [x,z] of [[32,41],[28,77],[21,136],[15,170],[9,188],[12,222]])c.lineTo(X(x),Y(z))
  c.stroke();c.setLineDash([])
 }
 if(!overview||w>650)for(const [x,z,n] of [[-40,309,'Post Office'],[53,219,'Hotel Mabai'],[-30,178,'Pandal'],[-9,108,'Municipal Garden'],[-111,153,'Fatima School'],[-68,105,'SBI'],[71,149,'Grace Church'],[-3,1,'Municipal Council']]){
  if(Math.hypot(X(x)-X(p.x),Y(z)-Y(p.z))>60)tag(X(x),Y(z),n==='Pandal'&&city.event!=='ganesh'?'Canopy':n)
 }
 if(detail&&!overview)for(const id of ['choko','gold','jewels','federal','lavina','photo','paints','specto','lobby','kbank','sbi','post','news','gift','look','cycle','work','gate','poolL','statue','seatE','seatW','n2']){
  const [xx,zz]=city.nodes[id],on=city.open(id);
  const mx=X(xx),my=Y(zz),side=xx>15?1:-1;
  if(my<60||my>h-55||Math.abs(my-h/2+32)<22&&Math.abs(mx-w/2+side*112)<94)continue
  c.lineWidth=1;c.strokeStyle=on?'#263f35':'#9d4126';c.beginPath();c.moveTo(mx+8*side,my);c.lineTo(mx+63*side,my);c.stroke();
  tag(mx+side*112,my,city.places[id].name+(on?'':' · Closed'))
 }
 const route=()=>{c.beginPath();c.moveTo(X(p.x),Y(p.z));for(let id of p.route){const [x,z]=city.nodes[id];c.lineTo(X(x),Y(z))}c.stroke()};
 c.lineJoin=c.lineCap='round';c.lineWidth=5;c.strokeStyle='#143633';route();c.setLineDash([5,5]);c.lineWidth=2.6;c.strokeStyle='#ffcd66';route();c.setLineDash([]);
 if(p.route.length){let [x,z]=city.nodes[p.goal.id];disc(X(x),Y(z),6,'#153a31');disc(X(x),Y(z),3,'#ffca79')}
 pins=[];
 for(let q of city.people){
  let x=X(q.x),y=Y(q.z);pins.push([x,y,q.id]);if(q===p)continue
  const r=overview?3.2:5;
  disc(x,y,r+1.7,'#0c3229');disc(x,y,r,q.chat?'#f49572':q.wait?'#cee8bb':'#fffbed')
 }
 const x=X(p.x),y=Y(p.z);
 disc(x,y,15+3*Math.sin(city.time*3),'#ffeaa77a');disc(x,y,10,'#0f3126');disc(x,y,7,'#ffbf53');disc(x,y,2.5,'#7b4515');
 tag(x,y>88?y-32:y+35,p.name,true);
 if(city.weather==='rain'){
  c.lineWidth=1;c.strokeStyle='#f4fcff60';c.beginPath()
  for(let i=0;i<w*.27;i++){const x=(i*181.17+city.time*28)%w,y=(i*197.64+city.time*226)%h;c.moveTo(x,y);c.lineTo(x+1.7,y+9)}
  c.stroke()
 }
}
function write(id,v){if($(id).textContent!==String(v))$(id).textContent=v}
function syncControls(){
 for(const [id,val] of Object.entries({rate:city.speed,weather:city.sky,occasion:city.event,'close-shop':city.closed,traffic:city.traffic*100,footfall:city.crowd*100,road:city.road?'close':'auto'}))$(id).value=val
 $('motion').textContent=city.paused?'Play motion':'Pause motion';
 $('motion').setAttribute('aria-pressed',String(!city.paused))
}
function showPerson(id,follow=true){
 city.select(id);const p=resident();
 $('who').value=p.id;avatar($('mug'),p.id);avatar($('tag-face'),p.id)
 $('chat').hidden=true;$('converse').setAttribute('aria-expanded','false');write('converse','Say hello')
 if(follow&&ready&&!wantMap)message('resident',{id:p.id});
 if(follow&&web&&inLife){const q=new URLSearchParams(location.search);q.set('life',p.id);history.replaceState(null,'','?'+q)}
 refresh();
}
function displayLife(tab){
 inLife=tab==='life';
 $('viewport').classList.toggle('people-view',inLife);$('life-hud').hidden=!inLife;
 showStory(desired);
 if(inLife){
  stopPreview();if(!aerial.getAttribute('src'))aerial.src=asset('media/city.webp?v=74');
  if(!initiated){initiated=true;showPerson(city.selected,false)}
  if(ready&&!wantMap&&city.near<0)message('resident',{id:city.selected});
  syncControls()
 }else if(city.follow>=0){message('resident',{id:-1})}
 $('atlas').hidden=!onMap();
 if(!inLife){$('snapshot').disabled=false;$('share').disabled=false}
 refresh()
}
function refresh(){
 const q=city.people[city.near];
 $('meet').hidden=!q||inLife||!ready;
 if(q){write('meet-name','Talk to '+q.name.split(' ')[0]);avatar($('meet-face'),q.id);meetNearby=q.id}
 if($('studio').hidden)return
 if(document.activeElement!==$('hour'))$('hour').value=city.hour;
 $('hour-value').value=city.clock();
 if(!inLife)return;
 if(document.activeElement!==$('weather'))$('weather').value=city.sky
 const p=resident(),on=onMap(),m=p.mem;
 $('atlas').hidden=!on;$('snapshot').disabled=on&&!aerial.naturalWidth;
 $('zoom-map').hidden=!on;$('map-toggle').hidden=!ready;
 write('map-toggle',on?'3D view':'Live map');write('zoom-map',overview?'Zoom in':'Whole city')
 write('dayNo',city.day);write('now',city.clock());write('climate',city.climate())
 write('map-time',city.clock()+(on?' · Live map':' · Street view'))
 write('tag-name',p.name);write('tag-copy',city.description(p))
 write('role',p.job+' · '+p.trait);write('doing',city.description(p));write('why',p.reason)
 write('follow',on?overview?'Find on map':ready?'Follow in 3D':detail?'Neighbourhood':'Closer look':city.follow===p.id?'Stop following':'Follow in 3D')
 $('energy').value=p.energy;$('hunger').value=p.hunger
 const friend=city.people[m.lastFriend??p.buddy];
 write('memory','₹'+p.cash+' · '+(p.energy<26?'Tired':p.hunger>65?'Hungry':p.chat?'Chatty':p.act==='watch'?'Excited':'Content')+' · '+((m.friends[friend.id]||0)>3?'Close friend':'Friend')+' · '+friend.name)
 write('journey','Favourite stop · '+city.places[m.favourite].name+'\n'+(m.last?'Last visit · '+city.places[m.last].name+'\n':'')+'Chats with you · '+m.player+(m.events.length?'\nCelebrations · '+m.events.join(', '):''))
 if(document.activeElement!==$('city-hour'))$('city-hour').value=city.hour;
 $('clock-output').value=city.clock();
 write('status',!ready?(fallbackActive?'Live map · 24 fictional residents · 3D needs WebGL':'Opening 3D · The live map is ready'):'24 fictional residents · Memories stay on this device')
 write('settings-note',!ready?'Traffic, extra walkers and the road closure are visible in 3D.':'Shop hours are simulated. The clock changes routines while walking stays at human speed.')
 for(const k of ['traffic','footfall'])$(k).disabled=!ready;
 const t=city.trafficReport;
 write('totals',city.people.filter(p=>p.walk>.1).length+' walking · '+city.stats.sales+' purchases · '+city.stats.talks+' greetings · '+city.stats.crossed+' crossings'+(ready&&t?' · '+t.total+' vehicles, '+t.slow+' slow or stopped':''))
 if(lastLog!==city.log[0]){
  lastLog=city.log[0];$('events').replaceChildren()
  for(let e of city.log.slice(0,5)){const item=document.createElement('li'),button=document.createElement('button');button.textContent=e.time+'  '+e.text;button.onclick=()=>showPerson(e.id);item.append(button);$('events').append(item)}
 }
}
function editCity(o){
 city.config(o);desired.rain=city.weather==='rain';desired.festival=city.event;
 $('rain').setAttribute('aria-pressed',String(desired.rain));toggleChoice('[data-festival]','festival',city.event)
 message('city');refresh()
}
function converse(topic){
 $('chat').hidden=false;$('converse').setAttribute('aria-expanded','true');write('converse','End chat')
 write('words',city.talk(resident(),topic));refresh()
}
for(const p of city.people)$('who').add(new Option(p.name,p.id))
for(const [key,label] of Object.entries(festivals))$('occasion').add(new Option(key==='everyday'?'Everyday':label,key));
function visit(id){city.select(id);activate({place:'mabai'},'life',false);showPerson(id)}
$('locals').onclick=()=>visit(17)
for(const [id,line] of [[17,'The motorcycle stand is on the church side of the Council.'],[7,'Papers go quickly in the morning.'],[0,'I carry a sketchbook. The tiled roofs look different after the rain.'],[15,'Early mornings are best for the flower beds.'],[11,'I like the bench on the west side.'],[18,'Wait for a gap, then cross together.']]){
 const p=city.people[id],card=document.createElement('button'),face=document.createElement('i'),name=document.createElement('strong'),job=document.createElement('small'),say=document.createElement('q');
 card.type='button';face.className='face';avatar(face,id);name.textContent=p.name;job.textContent=p.job;say.textContent=line;
 card.append(face,name,job,say);card.onclick=()=>visit(id);$('people-grid').append(card)
}
$('next-local').onclick=()=>showPerson((city.selected+1)%city.people.length)
$('who').onchange=e=>showPerson(+e.target.value)
$('meet').onclick=()=>{city.select(meetNearby);wantMap=false;showTab('life');showPerson(meetNearby,false);converse()}
$('follow').onclick=()=>{
 if(onMap()&&(overview||!ready)){if(overview)overview=false;else detail=!detail;refresh();return}
 wantMap=false;message('resident',{id:city.follow===city.selected?-1:city.selected});refresh()
}
$('map-toggle').onclick=()=>{wantMap=!wantMap;if(!wantMap)message('resident',{id:city.selected});refresh()}
$('zoom-map').onclick=()=>{overview=!overview;refresh()}
atlas.onclick=e=>{
 let box=atlas.getBoundingClientRect(),best=25,id=-1;
 for(let [x,y,i] of pins){let d=Math.hypot(x-e.clientX+box.left,y-e.clientY+box.top);if(d<best){best=d;id=i}}
 if(id>=0){overview=false;showPerson(id)}
}
$('converse').onclick=()=>{if(!$('chat').hidden){$('chat').hidden=true;$('converse').setAttribute('aria-expanded','false');write('converse','Say hello')}else converse()}
$('tip').onclick=()=>converse('tip');$('friend').onclick=()=>converse('friend');$('work-talk').onclick=()=>converse('work')
$('city-hour').oninput=e=>editCity({hour:+e.target.value})
$('rate').onchange=e=>editCity({speed:+e.target.value})
$('weather').onchange=e=>editCity({sky:e.target.value})
$('occasion').onchange=e=>editCity({event:e.target.value})
$('close-shop').onchange=e=>editCity({closed:e.target.value})
$('traffic').oninput=e=>editCity({traffic:e.target.value/100})
$('footfall').oninput=e=>editCity({crowd:e.target.value/100})
$('road').onchange=e=>editCity({road:e.target.value==='close'})
$('restart').onclick=()=>{$('sure').hidden=false;$('restart').hidden=true}
$('keep').onclick=()=>{$('sure').hidden=true;$('restart').hidden=false}
$('erase').onclick=()=>{city.reset();$('keep').click();syncControls();editCity({});showPerson(0)}
function lifeFrame(now){
 const dt=Math.min(.18,(now-prevTime)/1000);prevTime=now;
 if(!$('studio').hidden&&!document.hidden){
  if(fallbackActive&&!ready)city.step(dt)
  if(now-lastUI>226){refresh();lastUI=now}
  if(onMap()&&now-lastMap>57){paintAtlas();lastMap=now}
 }
 requestAnimationFrame(lifeFrame)
}
requestAnimationFrame(lifeFrame);

const initial = intentFromURL();
const entryParams=new URLSearchParams(location.search);
if(entryParams.has('life')){
 city.select(+entryParams.get('life'));
 activate({...initial,place:initial.place||'mabai'},'life',false)
}else
if (Object.keys(initial).length || new URLSearchParams(location.search).has("explore"))
  activate(initial, initial.moment || (initial.festival && !initial.place && !initial.tour) ? "festivals" : initial.place ? "places" : "tours", false);
