import { store } from '../db/store.js';

export function loadRequestStore(req, res, next) {
  store.beginRequest(req, res, next).catch(next);
}
