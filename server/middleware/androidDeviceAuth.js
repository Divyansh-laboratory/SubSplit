import { store } from '../db/store.js';

export function requireAndroidDevice(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  const device = store.getAndroidDeviceByToken(token);
  if (!device) {
    return res.status(401).json({ error: 'A valid paired Android device is required.' });
  }
  req.androidDevice = device;
  req.userId = device.userId;
  store.touchAndroidDevice(device.id);
  return next();
}
