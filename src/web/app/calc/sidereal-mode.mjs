export function siderealMode(zodiac) {
  return { Lahiri: 1, Raman: 3, Krishnamurti: 5 }[zodiac] || 0;
}
export function applySiderealMode(provider, mode) {
  return provider.swe_set_sid_mode(mode, 0, 0);
}
export function applyZodiacMode(provider, zodiac) {
  return applySiderealMode(provider, siderealMode(zodiac));
}
// Synchronous scope: restore the caller's mode even if calculation fails.
export function withSiderealMode(provider, mode, restore, calculate) {
  applySiderealMode(provider, mode);
  try { return calculate(); }
  finally { applySiderealMode(provider, restore); }
}
