import axios from "axios";

// No build-time URL on the mini-PC: talk to port 8001 on whatever host served the panel.
// Through the HTTPS gateway (standard port, e.g. https://home.example.com) the API is on the same address.
export const BACKEND = process.env.REACT_APP_BACKEND_URL
  || (window.location.port ? `${window.location.protocol}//${window.location.hostname}:8001` : window.location.origin);
const API = `${BACKEND}/api`;
// Session lives in an httpOnly cookie set by the server; JS never sees the token.
const http = axios.create({ baseURL: API, withCredentials: true });
localStorage.removeItem("c4_token"); // clean up the old storage location

http.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      window.dispatchEvent(new Event("c4-unauthorized"));
    }
    return Promise.reject(err);
  }
);

export const api = {
  getBootstrap: () => http.get("/bootstrap").then((r) => r.data),
  getState: () => http.get("/state").then((r) => r.data),
  verifyPin: (pin) => http.post("/auth/pin", { pin }).then((r) => r.data),
  demoBypass: () => http.post("/auth/demo").then((r) => r.data),
  logout: () => http.post("/auth/logout").then((r) => r.data),
  remoteMe: () => http.get("/remote/me").then((r) => r.data),
  remoteLogin: (body) => http.post("/remote/login", body).then((r) => r.data),
  remoteLogout: () => http.post("/remote/logout").then((r) => r.data),
  remoteUsers: () => http.get("/remote/users").then((r) => r.data),
  remoteCreateUser: (body) => http.post("/remote/users", body).then((r) => r.data),
  remoteSetPassword: (id, password) => http.post(`/remote/users/${id}/password`, { password }).then((r) => r.data),
  remoteReset2fa: (id) => http.post(`/remote/users/${id}/reset-2fa`).then((r) => r.data),
  remoteDeleteUser: (id) => http.delete(`/remote/users/${id}`).then((r) => r.data),
  changePin: (current, new_pin) => http.post("/auth/change-pin", { current, new_pin }).then((r) => r.data),
  reset: () => http.post("/state/reset").then((r) => r.data),
  route: (display_id, source_id) =>
    http.post("/matrix/route", { display_id, source_id }).then((r) => r.data),
  broadcast: (source_id) =>
    http.post("/matrix/broadcast", { source_id }).then((r) => r.data),
  displayPower: (display_id, power) =>
    http.post("/display/power", { display_id, power }).then((r) => r.data),
  remote: (source_id, key) =>
    http.post("/display/remote", { source_id, key }).then((r) => r.data),
  tvKey: (display_id, key) =>
    http.post("/display/tvkey", { source_id: display_id, key }).then((r) => r.data),
  tvVolume: (display_id, volume) =>
    http.post("/display/tvvolume", { display_id, volume }).then((r) => r.data),
  zone: (payload) => http.post("/audio/zone", payload).then((r) => r.data),
  audioGroup: (source_id, volume) =>
    http.post("/audio/group", { source_id, volume }).then((r) => r.data),
  climate: (payload) => http.post("/climate", payload).then((r) => r.data),
  climateRefresh: () => http.post("/climate/refresh").then((r) => r.data),
  homekitPair: (code) => http.post("/homekit/pair", { code }).then((r) => r.data),
  homekitUnpair: () => http.delete("/homekit/pair").then((r) => r.data),
  cameraSnapshot: () => http.post("/camera/snapshot").then((r) => r.data),
  scene: (scene_id) => http.post(`/scene/${scene_id}`).then((r) => r.data),
  getScenes: () => http.get("/scenes").then((r) => r.data),
  createScene: (payload) => http.post("/scenes", payload).then((r) => r.data),
  createPreset: (body) => http.post("/presets", body).then((r) => r.data),
  updatePreset: (id, body) => http.put(`/presets/${id}`, body).then((r) => r.data),
  streamStatus: () => http.get("/stream/status").then((r) => r.data),
  streamPresets: (sid) => http.get(`/stream/${sid}/presets`).then((r) => r.data),
  streamPlay: (sid, body) => http.post(`/stream/${sid}/play`, body).then((r) => r.data),
  streamCmd: (sid, cmd, value) => http.post(`/stream/${sid}/cmd`, { cmd, value }).then((r) => r.data),
  pinScene: (id, pinned) => http.post(`/scenes/${id}/pin`, { pinned }).then((r) => r.data),
  tuneinSearch: (q) => http.get("/tunein/search", { params: { q } }).then((r) => r.data),
  tuneinBrowse: (cat) => http.get(`/tunein/browse/${cat}`).then((r) => r.data),
  tuneinSaved: () => http.get("/tunein/saved").then((r) => r.data),
  tuneinSave: (body) => http.post("/tunein/saved", body).then((r) => r.data),
  tuneinUnsave: (id) => http.delete(`/tunein/saved/${id}`).then((r) => r.data),
  streamPlayStation: (sid, body) => http.post(`/stream/${sid}/play_station`, body).then((r) => r.data),
  streamPlaySpotify: (sid, body) => http.post(`/stream/${sid}/play_spotify`, body).then((r) => r.data),
  spotifyStatus: () => http.get("/spotify/status").then((r) => r.data),
  spotifyLogin: () => http.get("/spotify/login").then((r) => r.data),
  spotifyLibrary: () => http.get("/spotify/library").then((r) => r.data),
  spotifyUnlink: () => http.delete("/spotify/link").then((r) => r.data),
  alerts: () => http.get("/alerts").then((r) => r.data),
  testPerson: () => http.post("/protect/test-person").then((r) => r.data),
  newWebhookToken: () => http.post("/protect/webhook-token").then((r) => r.data),
  deleteScene: (id) => http.delete(`/scenes/${id}`).then((r) => r.data),
  setAudioFollow: (enabled) => http.post("/settings/audio-follow", { enabled }).then((r) => r.data),
  setArm: (enabled) => http.post("/security/arm", { enabled }).then((r) => r.data),
  setAway: (enabled) => http.post("/away", { enabled }).then((r) => r.data),
  // Camera streaming
  cameraStream: () => http.get("/camera/stream").then((r) => r.data),
  cameraStreamOne: (camId) => http.get(`/camera/stream/${camId}`).then((r) => r.data),
  cameraMotion: (camId) => http.post(`/camera/${camId}/motion`).then((r) => r.data),
  getClips: () => http.get("/clips").then((r) => r.data),
  clearClips: () => http.delete("/clips").then((r) => r.data),
  getVoicePhrases: () => http.get("/voice/phrases").then((r) => r.data),
  setVoicePhrases: (phrases) => http.put("/voice/phrases", { phrases }).then((r) => r.data),
  ptzPresets: () => http.get("/ptz/presets").then((r) => r.data),
  ptzGoto: (slot) => http.post("/ptz/goto", { slot }).then((r) => r.data),
  ptzPatrol: (body) => http.post("/ptz/patrol", body).then((r) => r.data),
  ptzMove: (body) => http.post("/ptz/move", body).then((r) => r.data),
  atvPairStart: (aid, protocol) => http.post(`/appletv/${aid}/pair/start`, { protocol }).then((r) => r.data),
  atvPairFinish: (aid, protocol, pin) => http.post(`/appletv/${aid}/pair/finish`, { protocol, pin }).then((r) => r.data),
  matrixIdentify: (input, output) => http.post("/matrix/identify", { input, output }).then((r) => r.data),
  matrixMap: (body) => http.put("/matrix/map", body).then((r) => r.data),
  checklist: () => http.get("/checklist").then((r) => r.data),
  checklistTick: (id, done) => http.post(`/checklist/${id}`, { done }).then((r) => r.data),
  deviceHealth: () => http.get("/health/devices").then((r) => r.data),
  discover: (live = false) => http.get(`/discover?live=${live}`).then((r) => r.data),
  // Device config
  updateConfig: (config) => http.put("/config", { config }).then((r) => r.data),
  testConnection: (device) => http.post(`/config/test/${device}`).then((r) => r.data),
  // Automations
  getAutomations: () => http.get("/automations").then((r) => r.data),
  createAutomation: (payload) => http.post("/automations", payload).then((r) => r.data),
  updateAutomation: (id, payload) => http.put(`/automations/${id}`, payload).then((r) => r.data),
  deleteAutomation: (id) => http.delete(`/automations/${id}`).then((r) => r.data),
  runAutomation: (id) => http.post(`/automations/${id}/run`).then((r) => r.data),
  triggerEvent: (event) => http.post(`/trigger/${event}`).then((r) => r.data),
  // Room audio (WS66i), Party Mode, Shortcuts
  listen: () => http.get("/listen").then((r) => r.data),
  listenSync: () => http.post("/listen/sync").then((r) => r.data),
  listenRoom: (rid, body) => http.post(`/listen/room/${rid}`, body).then((r) => r.data),
  party: (active) => http.post("/listen/party", { active }).then((r) => r.data),
  partySource: (input) => http.post("/listen/party/source", { input }).then((r) => r.data),
  partyRoom: (rid, join) => http.post(`/listen/party/room/${rid}`, { join }).then((r) => r.data),
  partyMaster: (delta) => http.post("/listen/party/master", { delta }).then((r) => r.data),
  restoreDefaults: () => http.post("/listen/restore-defaults").then((r) => r.data),
  wiimStatus: (id, ip) => http.get(`/listen/wiim/${id}/status`, { params: ip ? { ip } : {} }).then((r) => r.data),
  tvSound: (rid, mode) => http.post(`/listen/room/${rid}/tv-sound`, { mode }).then((r) => r.data),
  saveWiim: (w) => http.put(`/listen/wiim/${w.id}`, w).then((r) => r.data),
  tvSoundCheck: () => http.post("/listen/tv-sound-check").then((r) => r.data),
  wiimPlayPause: (id) => http.post(`/listen/wiim/${id}/play-pause`).then((r) => r.data),
  listenLayout: (body) => http.put("/listen/layout", body).then((r) => r.data),
  shortcuts: () => http.get("/shortcuts").then((r) => r.data),
  createShortcut: (body) => http.post("/shortcuts", body).then((r) => r.data),
  updateShortcut: (id, body) => http.put(`/shortcuts/${id}`, body).then((r) => r.data),
  deleteShortcut: (id) => http.delete(`/shortcuts/${id}`).then((r) => r.data),
  duplicateShortcut: (id) => http.post(`/shortcuts/${id}/duplicate`).then((r) => r.data),
  favoriteShortcut: (id, active) => http.post(`/shortcuts/${id}/favorite`, { active }).then((r) => r.data),
  reorderShortcuts: (ids) => http.post("/shortcuts/reorder", { ids }).then((r) => r.data),
  runShortcut: (id) => http.post(`/shortcuts/${id}/run`).then((r) => r.data),
};

export default api;
