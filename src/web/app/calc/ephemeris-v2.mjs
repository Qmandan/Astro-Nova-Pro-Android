import {data} from '../data/ephemeris-v2.mjs';

var ephemeris_v2_exports = {};
function bytes(name) {
  return Uint8Array.from(atob(data[name]), (c) => c.charCodeAt(0));
}

export {ephemeris_v2_exports, bytes};
