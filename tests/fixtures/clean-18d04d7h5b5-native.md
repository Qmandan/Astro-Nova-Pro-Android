# CLEAN-18D-04D7H5B5 — matched-time native reference

Base commit: 772a6aa1667ee2e5533113c441cf25ac321055df (B4).
Reference: independently compiled PySwissEph 2.10.3.2, Swiss Ephemeris 2.10.03, Moshier flag 4 + speed flag 256. Tropical geocentric longitudes, Placidus houses.
Four public location/date inputs; no personal chart data. Each has 22 point longitudes (Swiss IDs 0–13, 40–47), 12 cusps and 8 axes/auxiliary values. No external astrology program's result is claimed.

The civil API converts civil JD to TT and UT1. The fixture freezes the B4 time-scale inputs; this is an independent numerical cross-build comparison, not independent IERS data verification. For native reference creation, use swe.calc(TT, id, 260) and swe.houses_ex(UT1, latitude, longitude, b'P', 0); set native Delta T to the fixture's deltaT / 86400 for IERS cases, and automatic (-1e-10 days) for model-only cases. Reset native state between cases. Regenerate into a separate file and review differences; do not automatically overwrite baselines when tests fail.

The automated Node test needs no Python or internet, and compares circular angular distance with 0.00001 degrees (0.036 arcsec) tolerance. It checks house/axis output before and after planet calculations, flag equality, time-scale status, and repeats with the generated www API in reverse date order. It does not validate physical planets against JPL, external Solar Fire outputs, asteroid files, sidereal modes, or the entire astronomical date range. No calculation or runtime source is changed.
