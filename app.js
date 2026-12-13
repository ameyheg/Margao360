"use strict";

const $ = id => document.getElementById(id);
const named = (selector, dataKey) => Object.fromEntries(
  [...document.querySelectorAll(selector)].map(node => [node.dataset[dataKey], node.textContent.trim()])
);
const festivals = named("[data-festival]", "festival");
const places = named("[data-place]", "place");
const tours = {drone:"Drone tour", scooter:"Scooter tour", walk:"Walking tour", wander:"Free walk", ride:"Ride a scooter", free:"Free flight"};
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
function showTab(tab) {
  for (const id of ["tours", "festivals", "places"]) $(id).hidden = tab !== id;
  toggleChoice("[data-tab]", "tab", tab);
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
  if (assets.scene) frame.srcdoc = assets.scene;
  else frame.src = "scene/index.html?v=25";
  $("frame-mount").replaceChildren(frame);
  $("waiting").hidden = false;
  $("scene-error").hidden = true;
  clearTimeout(sceneTimer);
  sceneTimer = setTimeout(sceneError, 45000);
}
function showStudio() {
  if (!$("studio").hidden) return;
  $("hero").hidden = true;
  $("discover").hidden = true;
  $("places-gallery").hidden = true;
  $("studio").hidden = false;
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
  for (const key of ["moment", "tour", "place", "festival"]) if (intent[key]) query.set(key, intent[key]);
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
const streetRenders = {market:"poders",papers:"news-vendor",pilots:"pilot-stand",family:"family-walk",friends:"garden-friends",counter:"khadi-counter",school:"fatima-portico",grace:"grace-court",sbi:"sbi-front",north:"aga-khan",south:"formal-garden",santa:"meet-santa",council:"street-detail",post:"post-arcade","grace-shops":"grace-estate-garden","lohia-shops":"grace-estate-lohia",steps:"grace-estate-steps"};
const festivalStills = new Set(["carnival","shigmo","narkasur","lanterns","ganesh","visarjan","christmas"]);
function setBackdrop(intent) {
  if (intent.tour === "ride" || intent.tour === "scooter") {
    document.querySelector(".backdrop").src = asset("media/ride-scooter.webp");
    return;
  }
  if (intent.place === "benches") {
    const view = intent.rain ? "garden-benches-rain" : "garden-benches";
    document.querySelector(".backdrop").src = asset("media/" + view + ".webp");
    return;
  }
  if (streetRenders[intent.place]) {
    document.querySelector(".backdrop").src = asset("media/" + streetRenders[intent.place] + ".webp");
    return;
  }
  const still = intent.moment === "day" ? "drone" : intent.moment === "shigmo" ? "shigmo" :
    (intent.tour === "wander" ? "walk" : intent.tour) || landmarkStills[intent.place] || (festivalStills.has(intent.festival) ? intent.festival : "");
  const name = still === "christmas" ? "christmas-santas" : still;
  const path = name ? "media/still-" + name + ".webp" : "media/city-cover.webp";
  document.querySelector(".backdrop").src = asset(path);
}
function activate(intent, tab, updateURL = true) {
  showStudio();
  $("photo-view").hidden = true;
  stopPreview();
  if(fallbackActive)$("scene-error").hidden=false;
  desired = {...intent};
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
  $("comparison").hidden = !photo;
  if (photo) $("comparison-label").textContent = photo.caption;
  if (web && updateURL) {
    const q = queryFor(intent);
    history.replaceState(null, "", q.size ? "?" + q.toString() : location.pathname);
  }
  message("activate", desired);
}
function updateState(state) {
  nativeState = state;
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
  if (!state.tour && !state.flight && desired.tour && !state.settingTour) {
    toggleChoice("[data-tour]", "tour", null);
    delete desired.tour;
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
    message("activate", desired);
  } else if (data.type === "error") {
    if (data.fatal) sceneError();
    else tell(data.message || "That control is unavailable.");
  } else if (data.type === "state") {
    if (data.id && requests.has(data.id)) { requests.get(data.id)(data.state); requests.delete(data.id); }
    if (!data.id) updateState(data.state);
  } else if (data.type === "photo" && data.url) {
    const link = document.createElement("a");
    link.href = data.url;
    link.download = "Margao_360_View.png";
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
  if (navigator.share) {
    try { await navigator.share({title:"Margao 360°", text:viewTitle(intent), url:link.href}); return; }
    catch (error) { if (error.name === "AbortError") return; }
  }
  if (await copy(link.href)) tell("View link copied.");
  else window.prompt("Copy the link to this view", link.href);
}
let alternatePhoto = false;
function openPhoto(useAlternate = false, moveFocus = true) {
  const photo = window.MargaoPhotos?.[desired.place];
  if (!photo) return;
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
$("start").onclick = () => { activate({place:"street"}, "tours"); $("tab-tours").focus({preventScroll:true}); };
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
$("motion").onclick = () => message("motion");
$("snapshot").onclick = () => message("photo");
$("fullscreen").onclick = async () => {
  const node = $("viewport");
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (node.requestFullscreen) await node.requestFullscreen();
    else tell("Full screen is unavailable on this device.");
  } catch { tell("Full screen is unavailable on this device."); }
};
$("rain").onclick = () => {
  if (fallbackActive && desired.place === "benches") {
    activate({...desired, rain:!desired.rain}, "places");
    return;
  }
  message("rain", {enabled:!nativeState.rain});
};
$("hour").oninput = event => message("hour", {value:Number(event.target.value)});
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
  node.onclick = () => activate({place:node.dataset.place, festival:node.dataset.inFestival || nativeState.festival || "everyday", rain:nativeState.rain ?? desired.rain}, "places");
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
function mainTrailerSource(){return asset("media/Margao_360_Compact_Trailer.mp4");}
function fallbackRange(intent) {
  const namedRanges={
    drone:[24,28],free:[24,28],scooter:[15,18],ride:[15,18],
    walk:[28,35],wander:[28,35],everyday:[0,15],street:[24,28],plan:[24,28],
    carnival:[47,54],shigmo:[54,60],ganesh:[60,63],visarjan:[63,66],
    narkasur:[66,70],lanterns:[70,74],christmas:[74,81],santa:[74,78],
    council:[0,4],market:[4,9],papers:[9,12],pilots:[12,15],
    sbi:[18,20],school:[20,22],post:[22,24],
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
  if (!recorded.getAttribute("src")) recorded.src = mainTrailerSource();
  if (recorded.readyState > 0) recorded.currentTime = previewRange[0];
  recorded.play().catch(() => tell("Use the video controls to start playback."));
};
recorded.addEventListener("loadedmetadata",()=>{if(previewRange)recorded.currentTime=previewRange[0];});
recorded.addEventListener("timeupdate",()=>{
  if(previewRange&&recorded.currentTime>=previewRange[1]){recorded.pause();recorded.currentTime=previewRange[0];}
});
const chapters = [
  [0,{place:"council"}],[4,{place:"market"}],[9,{place:"papers"}],[12,{place:"pilots"}],
  [15,{tour:"ride"},"Ride a scooter"],[18,{place:"sbi"}],[20,{place:"school"}],
  [22,{place:"post"}],[24,{tour:"drone"},"Start the drone tour"],
  [28,{tour:"walk"},"Start the walking tour"],[31,{place:"family"}],
  [33,{place:"benches"}],[35,{place:"benches",rain:true},"Explore the monsoon"],
  [38,{place:"grace-shops",rain:true}],[40,{place:"counter"}],
  [42,{place:"steps"}],[44,{place:"grace"}],[47,{festival:"carnival"}],
  [54,{moment:"shigmo"}],[60,{place:"mandap",festival:"ganesh"}],
  [63,{festival:"visarjan"}],[66,{festival:"narkasur"}],[70,{festival:"lanterns"}],
  [74,{place:"santa",festival:"christmas"}],[78,{festival:"christmas"}],
  [81,{place:"council"}],[85,{place:"street"},"Explore Margao in 3D"]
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
for (const item of Object.values(window.MargaoPhotos || {})) uniqueSources.set(item.source, item.credit);
for (const [url,label] of [...uniqueSources, ...(window.MargaoSources || [])]) {
  const row = document.createElement("li");
  const link = document.createElement("a");
  link.href=url; link.textContent=label; link.target="_blank"; link.rel="noopener noreferrer";
  row.append(link); $("sources-list").append(row);
}
const initial = intentFromURL();
if (Object.keys(initial).length || new URLSearchParams(location.search).has("explore"))
  activate(initial, initial.moment || (initial.festival && !initial.place && !initial.tour) ? "festivals" : initial.place ? "places" : "tours", false);
