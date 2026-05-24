// Simple observable store for API connection status and base URL
const subscribers = new Set();
let status = 'unknown'; // 'unknown' | 'connecting' | 'connected' | 'disconnected'
let baseURL = '';

export function subscribe(fn) {
  subscribers.add(fn);
  // send current state immediately
  fn({ status, baseURL });
  return () => subscribers.delete(fn);
}

export function setStatus(s) {
  status = s;
  for (const fn of subscribers) fn({ status, baseURL });
}

export function setBaseURL(url) {
  baseURL = url;
  for (const fn of subscribers) fn({ status, baseURL });
}

export function getStatus() {
  return { status, baseURL };
}

export default { subscribe, setStatus, setBaseURL, getStatus };
