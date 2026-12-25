import {__commonJS} from '../data/module-helpers.mjs';
import {require_constants, require_constants2, require_constants3} from '../data/tables.mjs';

var require_utils = __commonJS({
  "node_modules/jyotish-calc/src/vargas/utils.js"(exports, module) {
    var {
      MOVABLE_SIGNS,
      FIXED_SIGNS,
      DUAL_SIGNS,
      ODD_SIGNS,
      EVEN_SIGNS,
      FIRE_SIGNS,
      EARTH_SIGNS,
      AIR_SIGNS,
      WATER_SIGNS
    } = require_constants();
    function normalizeLongitude(longitude) {
      if (typeof longitude !== "number" || isNaN(longitude)) {
        throw new TypeError("Longitude must be a valid number");
      }
      return (longitude % 360 + 360) % 360;
    }
    function getSignIndex(longitude) {
      const normalized = normalizeLongitude(longitude);
      return Math.floor(normalized / 30);
    }
    function getDegreeInSign(longitude) {
      const normalized = normalizeLongitude(longitude);
      return normalized % 30;
    }
    function normalizeSign(signIndex) {
      return (signIndex % 12 + 12) % 12;
    }
    function isOddSign(signIndex) {
      return ODD_SIGNS.includes(normalizeSign(signIndex));
    }
    function isEvenSign(signIndex) {
      return EVEN_SIGNS.includes(normalizeSign(signIndex));
    }
    function isMovableSign(signIndex) {
      return MOVABLE_SIGNS.includes(normalizeSign(signIndex));
    }
    function isFixedSign(signIndex) {
      return FIXED_SIGNS.includes(normalizeSign(signIndex));
    }
    function isDualSign(signIndex) {
      return DUAL_SIGNS.includes(normalizeSign(signIndex));
    }
    function getSignQuality(signIndex) {
      const normalized = normalizeSign(signIndex);
      if (MOVABLE_SIGNS.includes(normalized)) return "movable";
      if (FIXED_SIGNS.includes(normalized)) return "fixed";
      return "dual";
    }
    function getElement(signIndex) {
      const normalized = normalizeSign(signIndex);
      if (FIRE_SIGNS.includes(normalized)) return "fire";
      if (EARTH_SIGNS.includes(normalized)) return "earth";
      if (AIR_SIGNS.includes(normalized)) return "air";
      return "water";
    }
    function isFireSign(signIndex) {
      return FIRE_SIGNS.includes(normalizeSign(signIndex));
    }
    function isEarthSign(signIndex) {
      return EARTH_SIGNS.includes(normalizeSign(signIndex));
    }
    function isAirSign(signIndex) {
      return AIR_SIGNS.includes(normalizeSign(signIndex));
    }
    function isWaterSign(signIndex) {
      return WATER_SIGNS.includes(normalizeSign(signIndex));
    }
    function getDivisionIndex(degreeInSign, divisions) {
      const degreesPerDivision = 30 / divisions;
      let divIndex = Math.floor(degreeInSign / degreesPerDivision);
      if (divIndex >= divisions) divIndex = divisions - 1;
      return divIndex;
    }
    module.exports = {
      normalizeLongitude,
      getSignIndex,
      getDegreeInSign,
      normalizeSign,
      isOddSign,
      isEvenSign,
      isMovableSign,
      isFixedSign,
      isDualSign,
      getSignQuality,
      getElement,
      isFireSign,
      isEarthSign,
      isAirSign,
      isWaterSign,
      getDivisionIndex
    };
  }
});
var require_varga = __commonJS({
  "node_modules/jyotish-calc/src/vargas/varga.js"(exports, module) {
    var {
      SIGNS,
      SIGNS_SHORT,
      VARGAS,
      TRIMSAMSHA_ODD,
      TRIMSAMSHA_EVEN,
      SHASHTYAMSHA_NAMES
    } = require_constants();
    var {
      normalizeLongitude,
      getSignIndex,
      getDegreeInSign,
      normalizeSign,
      isOddSign,
      isMovableSign,
      isFixedSign,
      isDualSign,
      isFireSign,
      isEarthSign,
      isAirSign,
      getDivisionIndex
    } = require_utils();
    function calculateD1(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      return { signIndex, degreeInSign, divisionIndex: 0 };
    }
    function calculateD2(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 2);
      let resultSign;
      if (isOddSign(signIndex)) {
        resultSign = divisionIndex === 0 ? 4 : 3;
      } else {
        resultSign = divisionIndex === 0 ? 3 : 4;
      }
      const horaLord = resultSign === 4 ? "Sun" : "Moon";
      return { signIndex: resultSign, degreeInSign, divisionIndex, horaLord };
    }
    function calculateD3(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 3);
      const offset = divisionIndex * 4;
      const resultSign = normalizeSign(signIndex + offset);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD4(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 4);
      const offset = divisionIndex * 3;
      const resultSign = normalizeSign(signIndex + offset);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD5(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 5);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 6);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD6(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 6);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 6);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD7(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 7);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 6);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD8(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 8);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 8;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD9(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 9);
      const positionInElement = Math.floor(signIndex / 4);
      let baseStart;
      if (isFireSign(signIndex)) {
        baseStart = 0;
      } else if (isEarthSign(signIndex)) {
        baseStart = 9;
      } else if (isAirSign(signIndex)) {
        baseStart = 6;
      } else {
        baseStart = 3;
      }
      const startSign = normalizeSign(baseStart + positionInElement * 9);
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD10(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 10);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 8);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD11(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 11);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 6);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD12(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 12);
      const resultSign = normalizeSign(signIndex + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD16(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 16);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 8;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD20(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 20);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 8;
      } else {
        startSign = 4;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD24(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 24);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 3;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD27(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 27);
      let startSign;
      if (isFireSign(signIndex)) {
        startSign = 0;
      } else if (isEarthSign(signIndex)) {
        startSign = 3;
      } else if (isAirSign(signIndex)) {
        startSign = 6;
      } else {
        startSign = 9;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD30(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const segments = isOddSign(signIndex) ? TRIMSAMSHA_ODD : TRIMSAMSHA_EVEN;
      let resultSign = 0;
      let planet = "";
      let divisionIndex = 0;
      for (let i2 = 0; i2 < segments.length; i2++) {
        const seg = segments[i2];
        if (degreeInSign >= seg.start && degreeInSign < seg.end) {
          resultSign = seg.sign;
          planet = seg.planet;
          divisionIndex = i2;
          break;
        }
        if (degreeInSign >= 30 - 1e-4) {
          const lastSeg = segments[segments.length - 1];
          resultSign = lastSeg.sign;
          planet = lastSeg.planet;
          divisionIndex = segments.length - 1;
        }
      }
      return { signIndex: resultSign, degreeInSign, divisionIndex, trimsamshaLord: planet };
    }
    function calculateD32(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 32);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 8;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD40(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 40);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = 0;
      } else {
        startSign = 6;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD45(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 45);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 8;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD60(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 60);
      const resultSign = normalizeSign(signIndex + divisionIndex);
      const shashtyamshaInfo = SHASHTYAMSHA_NAMES[divisionIndex] || { name: "Unknown", nature: "neutral" };
      return {
        signIndex: resultSign,
        degreeInSign,
        divisionIndex,
        shashtyamshaName: shashtyamshaInfo.name,
        shashtyamshaNature: shashtyamshaInfo.nature
      };
    }
    var VARGA_CALCULATORS = {
      D1: calculateD1,
      D2: calculateD2,
      D3: calculateD3,
      D4: calculateD4,
      D5: calculateD5,
      D6: calculateD6,
      D7: calculateD7,
      D8: calculateD8,
      D9: calculateD9,
      D10: calculateD10,
      D11: calculateD11,
      D12: calculateD12,
      D16: calculateD16,
      D20: calculateD20,
      D24: calculateD24,
      D27: calculateD27,
      D30: calculateD30,
      D32: calculateD32,
      D40: calculateD40,
      D45: calculateD45,
      D60: calculateD60
    };
    function calculateVarga2(longitude, vargaId, options = {}) {
      const { useFullNames = true } = options;
      const calculator = VARGA_CALCULATORS[vargaId];
      if (!calculator) {
        throw new Error(`Unknown varga: ${vargaId}. Valid: ${Object.keys(VARGA_CALCULATORS).join(", ")}`);
      }
      const normalized = normalizeLongitude(longitude);
      const natalSignIndex = getSignIndex(normalized);
      const natalDegreeInSign = getDegreeInSign(normalized);
      const result = calculator(normalized);
      const vargaInfo = VARGAS[vargaId];
      const sign2 = useFullNames ? SIGNS[result.signIndex] : SIGNS_SHORT[result.signIndex];
      if (vargaId === "D1") {
        return {
          varga: vargaId,
          vargaName: vargaInfo.name,
          longitude: normalized,
          natalSign: sign2,
          natalSignIndex: result.signIndex,
          sign: sign2,
          signIndex: result.signIndex,
          degreeInVarga: result.degreeInSign,
          divisionIndex: result.divisionIndex,
          degreeInSign: result.degreeInSign
        };
      }
      const numDivisions = vargaInfo.divisions;
      const divisionSize = 30 / numDivisions;
      const degreeWithinDivision = natalDegreeInSign % divisionSize;
      const divisionalDegree = degreeWithinDivision * numDivisions;
      const divisionalLongitude = result.signIndex * 30 + divisionalDegree;
      const divisionalResult = {
        varga: vargaId,
        vargaName: vargaInfo.name,
        sign: sign2,
        signIndex: result.signIndex,
        longitude: divisionalLongitude,
        degreeInSign: divisionalDegree,
        divisionIndex: result.divisionIndex
      };
      const vargaSpecificFields = Object.fromEntries(
        Object.entries(result).filter(
          ([key2]) => !["signIndex", "degreeInSign", "divisionIndex"].includes(key2)
        )
      );
      return {
        ...divisionalResult,
        ...vargaSpecificFields
      };
    }
    function calculateAllVargas(longitude, options = {}) {
      const results = {};
      for (const vargaId of Object.keys(VARGA_CALCULATORS)) {
        results[vargaId] = calculateVarga2(longitude, vargaId, options);
      }
      return results;
    }
    function calculateVargaChart(planetLongitudes, vargaId, options = {}) {
      const chart = {};
      for (const [planet, longitude] of Object.entries(planetLongitudes)) {
        chart[planet] = calculateVarga2(longitude, vargaId, options);
      }
      return chart;
    }
    function getVargaInfo(vargaId) {
      const info = VARGAS[vargaId];
      if (!info) {
        throw new Error(`Unknown varga: ${vargaId}`);
      }
      return { ...info };
    }
    function getSupportedVargas() {
      return Object.keys(VARGAS);
    }
    module.exports = {
      // Main API
      calculateVarga: calculateVarga2,
      calculateAllVargas,
      calculateVargaChart,
      getVargaInfo,
      getSupportedVargas,
      // Individual calculators (for advanced use)
      calculateD1,
      calculateD2,
      calculateD3,
      calculateD4,
      calculateD5,
      calculateD6,
      calculateD7,
      calculateD8,
      calculateD9,
      calculateD10,
      calculateD11,
      calculateD12,
      calculateD16,
      calculateD20,
      calculateD24,
      calculateD27,
      calculateD30,
      calculateD32,
      calculateD40,
      calculateD45,
      calculateD60,
      // Calculator map
      VARGA_CALCULATORS
    };
  }
});
var require_utils2 = __commonJS({
  "node_modules/jyotish-calc/src/strengths/utils.js"(exports, module) {
    var {
      SUN,
      MOON,
      MARS,
      MERCURY,
      JUPITER,
      VENUS,
      SATURN,
      ODD_SIGNS,
      EVEN_SIGNS,
      HOUSE_OWNERS,
      FRIENDLY_PLANETS,
      ENEMY_PLANETS,
      NEUTRAL_PLANETS,
      HOUSE_STRENGTHS,
      COMPOUND_PLANET_RELATIONS,
      _ADHISATHRU_GREATENEMY,
      _SATHRU_ENEMY,
      _SAMAM_NEUTRAL,
      _MITHRA_FRIEND,
      _ADHIMITRA_GREATFRIEND,
      _OWNER_RULER,
      _EXALTED_UCCHAM
    } = require_constants2();
    function normalizeAngle(angle2) {
      return (angle2 % 360 + 360) % 360;
    }
    function getSignFromLongitude(longitude) {
      return Math.floor(normalizeAngle(longitude) / 30);
    }
    function getDegreeInSign(longitude) {
      return normalizeAngle(longitude) % 30;
    }
    function isOddSign(signIndex) {
      return ODD_SIGNS.includes(signIndex % 12);
    }
    function isEvenSign(signIndex) {
      return EVEN_SIGNS.includes(signIndex % 12);
    }
    function getHouseOwner(signIndex) {
      return HOUSE_OWNERS[signIndex % 12];
    }
    function julianDayNumber(date, time = [0, 0, 0]) {
      const [year, month, day] = date;
      const [hour, minute, second] = time;
      let y = year;
      let m = month;
      if (m <= 2) {
        y -= 1;
        m += 12;
      }
      const A2 = Math.floor(y / 100);
      const B = 2 - A2 + Math.floor(A2 / 4);
      const jd2 = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
      const timeDecimal = hour + minute / 60 + second / 3600;
      return jd2 + timeDecimal / 24;
    }
    function jdToGregorian(jd2) {
      const Z = Math.floor(jd2 + 0.5);
      const F = jd2 + 0.5 - Z;
      let A2;
      if (Z < 2299161) {
        A2 = Z;
      } else {
        const alpha = Math.floor((Z - 186721625e-2) / 36524.25);
        A2 = Z + 1 + alpha - Math.floor(alpha / 4);
      }
      const B = A2 + 1524;
      const C = Math.floor((B - 122.1) / 365.25);
      const D = Math.floor(365.25 * C);
      const E3 = Math.floor((B - D) / 30.6001);
      const day = B - D - Math.floor(30.6001 * E3);
      const month = E3 < 14 ? E3 - 1 : E3 - 13;
      const year = month > 2 ? C - 4716 : C - 4715;
      const hourDecimal = F * 24;
      return [year, month, day, hourDecimal];
    }
    function isLeapYear(year) {
      return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
    }
    function getDayOfWeek(jd2) {
      return Math.floor(jd2 + 1.5) % 7;
    }
    function getVaara(jd2) {
      const dayOfWeek = getDayOfWeek(jd2);
      const vaaraOrder = [SUN, MOON, MARS, MERCURY, JUPITER, VENUS, SATURN];
      return vaaraOrder[dayOfWeek];
    }
    function getNaturalRelationship(planet1, planet2) {
      if (planet1 === planet2) return _OWNER_RULER;
      if (FRIENDLY_PLANETS[planet1]?.includes(planet2)) return _MITHRA_FRIEND;
      if (ENEMY_PLANETS[planet1]?.includes(planet2)) return _SATHRU_ENEMY;
      return _SAMAM_NEUTRAL;
    }
    function getCompoundRelationship(planet1, planet2) {
      if (planet1 >= 7 || planet2 >= 7) return _SAMAM_NEUTRAL;
      return COMPOUND_PLANET_RELATIONS[planet1][planet2];
    }
    function getPlanetStrengthInSign(planet, signIndex) {
      if (planet >= 7) return _SAMAM_NEUTRAL;
      return HOUSE_STRENGTHS[planet][signIndex % 12];
    }
    function getKendras(ascHouse) {
      return [1, 4, 7, 10].map((h2) => (ascHouse + h2 - 1) % 12);
    }
    function getPanapharas(ascHouse) {
      return [2, 5, 8, 11].map((h2) => (ascHouse + h2 - 1) % 12);
    }
    function getApoklimas(ascHouse) {
      return [3, 6, 9, 12].map((h2) => (ascHouse + h2 - 1) % 12);
    }
    function getPlanetHouseDictionary(planetPositions) {
      const dict = {};
      for (const [planet, [sign2, degree]] of planetPositions) {
        dict[planet] = sign2;
      }
      return dict;
    }
    function getAbsoluteLongitudes(planetPositions) {
      const longs = [];
      for (const [planet, [sign2, degree]] of planetPositions) {
        longs.push(sign2 * 30 + degree);
      }
      return longs;
    }
    function getAbsoluteLongitude(sign2, degree) {
      return sign2 * 30 + degree;
    }
    function getSunrise(jd2, latitude) {
      const dayOfYear = Math.floor(jd2 % 365.25);
      const declination = 23.45 * Math.sin(360 / 365 * (dayOfYear - 81) * Math.PI / 180);
      const hourAngle = Math.acos(-Math.tan(latitude * Math.PI / 180) * Math.tan(declination * Math.PI / 180));
      const sunrise = 12 - hourAngle * 180 / Math.PI / 15;
      return Math.max(4, Math.min(8, sunrise));
    }
    function getSunset(jd2, latitude) {
      const sunrise = getSunrise(jd2, latitude);
      const dayLength = 24 - 2 * sunrise;
      return sunrise + dayLength;
    }
    function getMidnight(jd2, place) {
      return 0;
    }
    function getTithi(sunLong, moonLong) {
      const diff2 = normalizeAngle(moonLong - sunLong);
      return Math.floor(diff2 / 12) + 1;
    }
    var JD_EPOCH = julianDayNumber([1900, 1, 1], [0, 0, 0]);
    function getDaysFromEpoch(jd2, longitude = 76) {
      return jd2 - JD_EPOCH + (76 - longitude) / 15 / 24;
    }
    function daysElapsedSinceBase(year, baseYear = 1951, baseDays = 174) {
      const totalYears = year - baseYear;
      let leapYears = 0;
      for (let y = baseYear + 1; y <= year; y++) {
        if (isLeapYear(y)) leapYears++;
      }
      const nonLeapYears = totalYears - leapYears;
      return baseDays + leapYears * 366 + nonLeapYears * 365;
    }
    module.exports = {
      // Basic utilities
      normalizeAngle,
      getSignFromLongitude,
      getDegreeInSign,
      isOddSign,
      isEvenSign,
      getHouseOwner,
      // Julian Day
      julianDayNumber,
      jdToGregorian,
      isLeapYear,
      getDayOfWeek,
      getVaara,
      // Relationships
      getNaturalRelationship,
      getCompoundRelationship,
      getPlanetStrengthInSign,
      // Kendras
      getKendras,
      getPanapharas,
      getApoklimas,
      // Planet positions
      getPlanetHouseDictionary,
      getAbsoluteLongitudes,
      getAbsoluteLongitude,
      // Time
      getSunrise,
      getSunset,
      getMidnight,
      getTithi,
      // Epoch
      JD_EPOCH,
      getDaysFromEpoch,
      daysElapsedSinceBase
    };
  }
});
var require_shadbala = __commonJS({
  "node_modules/jyotish-calc/src/strengths/shadbala.js"(exports, module) {
    var {
      SUN,
      MOON,
      MARS,
      MERCURY,
      JUPITER,
      VENUS,
      SATURN,
      PLANETS,
      PLANET_DEEP_DEBILITATION,
      MOOLA_TRIKONA_SIGNS,
      HOUSE_STRENGTHS,
      COMPOUND_PLANET_RELATIONS,
      NAISARGIKA_BALA,
      POWERLESS_HOUSES,
      HADDA_LORDS,
      HADDA_POINTS,
      FRIENDLY_PLANETS,
      ENEMY_PLANETS,
      ODD_SIGNS,
      EVEN_SIGNS,
      MASCULINE_PLANETS,
      FEMININE_PLANETS,
      _ADHISATHRU_GREATENEMY,
      _SATHRU_ENEMY,
      _SAMAM_NEUTRAL,
      _MITHRA_FRIEND,
      _ADHIMITRA_GREATFRIEND,
      _OWNER_RULER,
      _EXALTED_UCCHAM,
      PLANET_MEAN_POSITIONS_AT_EPOCH,
      PLANET_SPEED_AT_EPOCH,
      PLANET_CORRECTION_FACTORS,
      UJJAIN_EPOCH_TABLE,
      EPOCH_YEAR,
      PLANET_DISC_DIAMETERS,
      SHADBALA_REQUIRED,
      HOUSE_OWNERS
    } = require_constants2();
    var {
      normalizeAngle,
      getSignFromLongitude,
      getDegreeInSign,
      isOddSign,
      isEvenSign,
      getHouseOwner,
      julianDayNumber,
      jdToGregorian,
      getDayOfWeek,
      getVaara,
      getKendras,
      getPanapharas,
      getApoklimas,
      getPlanetHouseDictionary,
      getAbsoluteLongitude,
      getSunrise,
      getSunset,
      getTithi,
      getDaysFromEpoch,
      daysElapsedSinceBase
    } = require_utils2();
    function calculateUchchaBala(planetPositions) {
      const ub = [];
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2, degree] = planetPositions[p2];
        const pLong = getAbsoluteLongitude(sign2, degree);
        let pd = normalizeAngle(pLong - PLANET_DEEP_DEBILITATION[p2]);
        if (pd > 180) pd = 360 - pd;
        const ubv = Math.round(pd / 3 * 100) / 100;
        ub.push(ubv);
      }
      return ub;
    }
    function calculateSaptavargajaBala(planetPositions, compoundRelations = null) {
      const svb = [];
      const sbFac = {
        [_ADHISATHRU_GREATENEMY]: 1.875,
        [_SATHRU_ENEMY]: 3.75,
        [_SAMAM_NEUTRAL]: 7.5,
        [_MITHRA_FRIEND]: 15,
        [_ADHIMITRA_GREATFRIEND]: 22.5
      };
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2, degree] = planetPositions[p2];
        const owner = HOUSE_OWNERS[sign2];
        if (sign2 === MOOLA_TRIKONA_SIGNS[p2]) {
          svb.push(45);
        } else if (HOUSE_STRENGTHS[p2][sign2] === _OWNER_RULER) {
          svb.push(30);
        } else {
          const relation = compoundRelations ? compoundRelations[p2][owner] : COMPOUND_PLANET_RELATIONS[p2][owner];
          svb.push(sbFac[relation] || 7.5);
        }
      }
      return svb;
    }
    function calculateOjayugamaBala(rasiPositions, navamsaPositions = null) {
      const ob = [];
      for (let p2 = 0; p2 < 7; p2++) {
        let bala = 0;
        const [rasiSign] = rasiPositions[p2];
        const navSign = navamsaPositions ? navamsaPositions[p2][0] : rasiSign;
        if (p2 === MOON || p2 === VENUS) {
          if (EVEN_SIGNS.includes(rasiSign)) bala += 15;
          if (EVEN_SIGNS.includes(navSign)) bala += 15;
        } else {
          if (ODD_SIGNS.includes(rasiSign)) bala += 15;
          if (ODD_SIGNS.includes(navSign)) bala += 15;
        }
        ob.push(bala);
      }
      return ob;
    }
    function calculateKendraBala(planetPositions, ascendant) {
      const kb = [];
      const kendras = getKendras(ascendant);
      const panapharas = getPanapharas(ascendant);
      const apoklimas = getApoklimas(ascendant);
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2] = planetPositions[p2];
        if (kendras.includes(sign2)) {
          kb.push(60);
        } else if (panapharas.includes(sign2)) {
          kb.push(30);
        } else if (apoklimas.includes(sign2)) {
          kb.push(15);
        } else {
          kb.push(0);
        }
      }
      return kb;
    }
    function calculateDrekkanaBala(planetPositions) {
      const db = [];
      const drekPlanets = [[SUN, MARS, JUPITER], [MERCURY, SATURN], [MOON, VENUS]];
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2, degree] = planetPositions[p2];
        const drekIndex = Math.floor(degree / 10);
        if (drekPlanets[drekIndex].includes(p2)) {
          db.push(15);
        } else {
          db.push(0);
        }
      }
      return db;
    }
    function calculateSthanaBala(planetPositions, ascendant, navamsaPositions = null) {
      const ub = calculateUchchaBala(planetPositions);
      const svb = calculateSaptavargajaBala(planetPositions);
      const ob = calculateOjayugamaBala(planetPositions, navamsaPositions);
      const kb = calculateKendraBala(planetPositions, ascendant);
      const db = calculateDrekkanaBala(planetPositions);
      const sthanaBala = [];
      for (let p2 = 0; p2 < 7; p2++) {
        const total = ub[p2] + svb[p2] + ob[p2] + kb[p2] + db[p2];
        sthanaBala.push(Math.round(total * 100) / 100);
      }
      return sthanaBala;
    }
    function calculateDigBala2(planetPositions, bhavaMadhya) {
      const db = [];
      const powerlessHouseLongs = POWERLESS_HOUSES.map((h2) => h2 * 30 + 15);
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2, degree] = planetPositions[p2];
        const pLong = getAbsoluteLongitude(sign2, degree);
        const powerlessLong = bhavaMadhya ? bhavaMadhya[POWERLESS_HOUSES[p2]] : powerlessHouseLongs[p2];
        let diff2 = Math.abs(normalizeAngle(pLong - powerlessLong));
        if (diff2 > 180) diff2 = 360 - diff2;
        const digBala = Math.round(diff2 / 3 * 100) / 100;
        db.push(digBala);
      }
      return db;
    }
    function calculateNathonnathBala(jd2, latitude) {
      const nb = [0, 0, 0, 0, 0, 0, 0];
      const [, , , hourDecimal] = jdToGregorian(jd2);
      const midnight = 0;
      let tDiff;
      if (hourDecimal < 12) {
        tDiff = (hourDecimal - midnight) * 60 / 12;
      } else {
        tDiff = (24 + midnight - hourDecimal) * 60 / 12;
      }
      nb[SUN] = Math.round(tDiff * 100) / 100;
      nb[JUPITER] = Math.round(tDiff * 100) / 100;
      nb[VENUS] = Math.round(tDiff * 100) / 100;
      nb[MOON] = Math.round((60 - tDiff) * 100) / 100;
      nb[MARS] = Math.round((60 - tDiff) * 100) / 100;
      nb[SATURN] = Math.round((60 - tDiff) * 100) / 100;
      nb[MERCURY] = 60;
      return nb;
    }
    function calculatePakshaBala(sunLong, moonLong, benefics = null) {
      const pb = [];
      const diff2 = normalizeAngle(moonLong - sunLong);
      const baseBala = Math.round(Math.abs(diff2) / 3 * 100) / 100;
      const defaultBenefics = [MOON, MERCURY, JUPITER, VENUS];
      const defaultMalefics = [SUN, MARS, SATURN];
      const actualBenefics = benefics || defaultBenefics;
      for (let p2 = 0; p2 < 7; p2++) {
        if (actualBenefics.includes(p2)) {
          pb.push(baseBala);
        } else {
          pb.push(Math.round((60 - baseBala) * 100) / 100);
        }
      }
      pb[MOON] *= 2;
      return pb;
    }
    function calculateTribhagaBala(jd2, latitude) {
      const tb = [0, 0, 0, 0, 0, 0, 0];
      const [, , , hourDecimal] = jdToGregorian(jd2);
      const sunrise = getSunrise(jd2, latitude);
      const sunset = getSunset(jd2, latitude);
      const dayLength = sunset - sunrise;
      const nightLength = 24 - dayLength;
      const dayInc = dayLength / 3;
      const nightInc = nightLength / 3;
      tb[JUPITER] = 60;
      if (hourDecimal >= sunrise && hourDecimal < sunrise + dayInc) {
        tb[MERCURY] = 60;
      } else if (hourDecimal >= sunrise + dayInc && hourDecimal < sunrise + 2 * dayInc) {
        tb[SUN] = 60;
      } else if (hourDecimal >= sunrise + 2 * dayInc && hourDecimal < sunset) {
        tb[SATURN] = 60;
      } else if (hourDecimal >= sunset && hourDecimal < sunset + nightInc) {
        tb[MOON] = 60;
      } else if (hourDecimal >= sunset + nightInc && hourDecimal < 24 || hourDecimal >= 0 && hourDecimal < sunrise - nightInc) {
        tb[VENUS] = 60;
      } else if (hourDecimal >= sunrise - nightInc && hourDecimal < sunrise) {
        tb[MARS] = 60;
      }
      return tb;
    }
    function calculateAbdaBala(jd2) {
      const ab = [0, 0, 0, 0, 0, 0, 0];
      const weekday = getDayOfWeek(jd2);
      const vaaraOrder = [SUN, MOON, MARS, MERCURY, JUPITER, VENUS, SATURN];
      ab[vaaraOrder[weekday]] = 15;
      return ab;
    }
    function calculateMasaBala(jd2) {
      const mb = [0, 0, 0, 0, 0, 0, 0];
      const weekday = getDayOfWeek(jd2);
      const vaaraOrder = [SUN, MOON, MARS, MERCURY, JUPITER, VENUS, SATURN];
      mb[vaaraOrder[weekday]] = 30;
      return mb;
    }
    function calculateVaaraBala(jd2, latitude) {
      const vb = [0, 0, 0, 0, 0, 0, 0];
      let weekday = getDayOfWeek(jd2);
      const [, , , hourDecimal] = jdToGregorian(jd2);
      const sunrise = getSunrise(jd2, latitude);
      if (hourDecimal < sunrise) {
        weekday = (weekday - 1 + 7) % 7;
      }
      const vaaraOrder = [SUN, MOON, MARS, MERCURY, JUPITER, VENUS, SATURN];
      vb[vaaraOrder[weekday]] = 45;
      return vb;
    }
    function calculateHoraBala(jd2, latitude) {
      const hb = [0, 0, 0, 0, 0, 0, 0];
      let weekday = getDayOfWeek(jd2);
      const [, , , hourDecimal] = jdToGregorian(jd2);
      let sunrise = getSunrise(jd2, latitude);
      if (hourDecimal < sunrise) {
        weekday = (weekday - 1 + 7) % 7;
        sunrise -= 24;
      }
      const horaOrder = [SATURN, JUPITER, MARS, SUN, VENUS, MERCURY, MOON];
      const hoursSinceSunrise = hourDecimal - sunrise;
      const hora = Math.floor(hoursSinceSunrise + weekday + 1) % 7;
      hb[horaOrder[hora]] = 60;
      return hb;
    }
    function calculateAyanaBala(planetLongitudes) {
      const ab = [];
      const obliquity = 23.45;
      for (let p2 = 0; p2 < 7; p2++) {
        const long2 = planetLongitudes[p2];
        const declination = obliquity * Math.sin(long2 * Math.PI / 180);
        let bala = Math.round((24 + declination) * 1.25 * 100) / 100;
        if (p2 === SUN) bala *= 2;
        ab.push(bala);
      }
      return ab;
    }
    function calculateKaalaBala(jd2, latitude, sunLong, moonLong, planetLongitudes) {
      const nb = calculateNathonnathBala(jd2, latitude);
      const pb = calculatePakshaBala(sunLong, moonLong);
      const tb = calculateTribhagaBala(jd2, latitude);
      const ab = calculateAbdaBala(jd2);
      const mb = calculateMasaBala(jd2);
      const vb = calculateVaaraBala(jd2, latitude);
      const hb = calculateHoraBala(jd2, latitude);
      const ayb = calculateAyanaBala(planetLongitudes);
      const kaalaBala = [];
      for (let p2 = 0; p2 < 7; p2++) {
        const total = nb[p2] + pb[p2] + tb[p2] + ab[p2] + mb[p2] + vb[p2] + hb[p2] + ayb[p2];
        kaalaBala.push(Math.round(total * 100) / 100);
      }
      return kaalaBala;
    }
    function getPlanetMeanLongitude(jd2, placeLongitude, planetIndex) {
      if (planetIndex === MOON) return 0;
      const daysFromEpoch = getDaysFromEpoch(jd2, placeLongitude);
      const speed = PLANET_SPEED_AT_EPOCH[planetIndex];
      const [sign2, base, perYear] = PLANET_CORRECTION_FACTORS[planetIndex];
      const [year] = jdToGregorian(jd2);
      const yearsSinceEpoch = year - EPOCH_YEAR;
      const correction = sign2 * (base + perYear * yearsSinceEpoch);
      const meanPosition = (PLANET_MEAN_POSITIONS_AT_EPOCH[planetIndex] + daysFromEpoch * speed + correction) % 360;
      return normalizeAngle(meanPosition);
    }
    function calculateCheshtaBala(jd2, placeLongitude, planetPositions) {
      const cb = [0, 0, 0, 0, 0, 0, 0];
      const sunMeanLong = getPlanetMeanLongitude(jd2, placeLongitude, SUN);
      for (const p2 of [MARS, MERCURY, JUPITER, VENUS, SATURN]) {
        let meanLong = getPlanetMeanLongitude(jd2, placeLongitude, p2);
        let seegrocha = sunMeanLong;
        if (p2 === MERCURY || p2 === VENUS) {
          seegrocha = meanLong;
          meanLong = sunMeanLong;
        }
        const [sign2, degree] = planetPositions[p2];
        const trueLong = getAbsoluteLongitude(sign2, degree);
        const aveLong = (trueLong + meanLong) / 2;
        const reducedCheshtaKendra = Math.abs(seegrocha - aveLong);
        cb[p2] = Math.round(reducedCheshtaKendra / 3 * 100) / 100;
      }
      return cb;
    }
    function getNaisargikaBala() {
      return [...NAISARGIKA_BALA];
    }
    function calculateDrikBalaValue(angle2, aspectingPlanet) {
      let value = 0;
      if (angle2 >= 0 && angle2 < 30) {
        value = 0;
      } else if (angle2 >= 30 && angle2 < 60) {
        value = 0.5 * (angle2 - 30);
      } else if (angle2 >= 60 && angle2 < 90) {
        value = angle2 - 60 + 15;
        if (aspectingPlanet === SATURN) value += 45;
      } else if (angle2 >= 90 && angle2 < 120) {
        value = 0.5 * (120 - angle2) + 30;
        if (aspectingPlanet === MARS) value += 15;
      } else if (angle2 >= 120 && angle2 < 150) {
        value = 150 - angle2;
        if (aspectingPlanet === JUPITER) value += 30;
      } else if (angle2 >= 150 && angle2 < 180) {
        value = 2 * (angle2 - 150);
      } else if (angle2 >= 180 && angle2 < 300) {
        value = 0.5 * (300 - angle2);
        if (aspectingPlanet === MARS && angle2 >= 210 && angle2 < 240) value += 15;
        if (aspectingPlanet === JUPITER && angle2 >= 240 && angle2 < 270) value += 30;
        if (aspectingPlanet === SATURN && angle2 >= 270 && angle2 < 300) value += 45;
      } else {
        value = 0;
      }
      return value;
    }
    function calculateDrikBala(planetPositions, benefics = null) {
      const dk = Array(7).fill(0).map(() => Array(7).fill(0));
      const longs = planetPositions.map(([sign2, deg2]) => getAbsoluteLongitude(sign2, deg2));
      const subhaGrahas = benefics || [MOON, MERCURY, JUPITER, VENUS];
      const asubhaGrahas = [SUN, MARS, SATURN].filter((p2) => !subhaGrahas.includes(p2));
      for (let p1 = 0; p1 < 7; p1++) {
        for (let p2 = 0; p2 < 7; p2++) {
          const angle2 = normalizeAngle(longs[p1] - longs[p2]);
          dk[p1][p2] = Math.round(calculateDrikBalaValue(angle2, p2) * 100) / 100;
        }
      }
      const dkp = Array(7).fill(0);
      const dkm = Array(7).fill(0);
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 7; col++) {
          if (subhaGrahas.includes(row)) {
            dkp[col] += dk[row][col];
          }
          if (asubhaGrahas.includes(row)) {
            dkm[col] += dk[row][col];
          }
        }
      }
      return dkp.map((p2, i2) => Math.round((p2 - dkm[i2]) / 4 * 100) / 100);
    }
    function calculateShadbala2(planetPositions, ascendant, jd2, latitude, longitude) {
      const planetLongitudes = planetPositions.map(([sign2, deg2]) => getAbsoluteLongitude(sign2, deg2));
      const sunLong = planetLongitudes[SUN];
      const moonLong = planetLongitudes[MOON];
      const sthanaBala = calculateSthanaBala(planetPositions, ascendant);
      const digBala = calculateDigBala2(planetPositions, null);
      const kaalaBala = calculateKaalaBala(jd2, latitude, sunLong, moonLong, planetLongitudes);
      const cheshtaBala = calculateCheshtaBala(jd2, longitude, planetPositions);
      const naisargikaBala = getNaisargikaBala();
      const drikBala = calculateDrikBala(planetPositions);
      const shadBalaTotal = [];
      for (let p2 = 0; p2 < 7; p2++) {
        const total = sthanaBala[p2] + digBala[p2] + kaalaBala[p2] + cheshtaBala[p2] + naisargikaBala[p2] + drikBala[p2];
        shadBalaTotal.push(Math.round(total * 100) / 100);
      }
      const shadBalaRupa = shadBalaTotal.map((sb) => Math.round(sb / 60 * 100) / 100);
      const shadBalaStrength = shadBalaRupa.map((rupa, p2) => Math.round(rupa / SHADBALA_REQUIRED[p2] * 100) / 100);
      return {
        sthanaBala,
        digBala,
        kaalaBala,
        cheshtaBala,
        naisargikaBala,
        drikBala,
        total: shadBalaTotal,
        rupa: shadBalaRupa,
        strength: shadBalaStrength,
        required: SHADBALA_REQUIRED,
        planets: PLANETS
      };
    }
    function calculateHarshaBala(planetPositions, ascendant, isDaytime) {
      const hb = {};
      for (let p2 = 0; p2 < 7; p2++) {
        hb[p2] = 0;
        const [sign2] = planetPositions[p2];
        const houseFromAsc = (sign2 - ascendant + 12) % 12;
        const harshaBalaHouses = {
          [SUN]: 11,
          [MOON]: 2,
          [MARS]: 5,
          [MERCURY]: 0,
          [JUPITER]: 10,
          [VENUS]: 4,
          [SATURN]: 8
        };
        if (harshaBalaHouses[p2] === houseFromAsc) {
          hb[p2] += 5;
        }
        if (HOUSE_STRENGTHS[p2][sign2] > _MITHRA_FRIEND || HOUSE_STRENGTHS[p2][sign2] === _OWNER_RULER) {
          hb[p2] += 5;
        }
        const femHouses = [1, 3, 5, 7, 9, 11];
        const mascHouses = [0, 2, 4, 6, 8, 10];
        if (FEMININE_PLANETS.includes(p2) && femHouses.includes(houseFromAsc)) {
          hb[p2] += 5;
        } else if (MASCULINE_PLANETS.includes(p2) && mascHouses.includes(houseFromAsc)) {
          hb[p2] += 5;
        }
        if (isDaytime && MASCULINE_PLANETS.includes(p2)) {
          hb[p2] += 5;
        } else if (!isDaytime && FEMININE_PLANETS.includes(p2)) {
          hb[p2] += 5;
        }
      }
      return hb;
    }
    function calculatePanchaVargeeyaBala(planetPositions) {
      const ub = calculateUchchaBala(planetPositions);
      return ub.map((u) => Math.round(u / 4 * 100) / 100);
    }
    function calculateDwadhasaVargeeyaBala(planetPositions) {
      const dvb = {};
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2] = planetPositions[p2];
        if (HOUSE_STRENGTHS[p2][sign2] >= _MITHRA_FRIEND) {
          dvb[p2] = 1;
        } else {
          dvb[p2] = 0;
        }
      }
      return dvb;
    }
    module.exports = {
      // Sthana Bala
      calculateUchchaBala,
      calculateSaptavargajaBala,
      calculateOjayugamaBala,
      calculateKendraBala,
      calculateDrekkanaBala,
      calculateSthanaBala,
      // Dig Bala
      calculateDigBala: calculateDigBala2,
      // Kaala Bala
      calculateNathonnathBala,
      calculatePakshaBala,
      calculateTribhagaBala,
      calculateAbdaBala,
      calculateMasaBala,
      calculateVaaraBala,
      calculateHoraBala,
      calculateAyanaBala,
      calculateKaalaBala,
      // Cheshta Bala
      getPlanetMeanLongitude,
      calculateCheshtaBala,
      // Naisargika Bala
      getNaisargikaBala,
      // Drik Bala
      calculateDrikBalaValue,
      calculateDrikBala,
      // Main
      calculateShadbala: calculateShadbala2,
      // Other balas
      calculateHarshaBala,
      calculatePanchaVargeeyaBala,
      calculateDwadhasaVargeeyaBala
    };
  }
});
var require_bav = __commonJS({
  "node_modules/jyotish-calc/src/ashtakavarga/bav.js"(exports, module) {
    var { CONTRIBUTIONS, PLANET_TOTALS, PLANET_NAMES, REFERENCE_POINTS } = require_constants3();
    function getHouseNumber(longitude) {
      return Math.floor(longitude / 30) + 1;
    }
    function calculateBAV2(planet, positions) {
      const bindus = Array(12).fill(0);
      const contributions = CONTRIBUTIONS[planet];
      if (!contributions) {
        throw new Error(`Unknown planet: ${planet}`);
      }
      const planetHouse = getHouseNumber(positions[planet]);
      for (const refPoint of REFERENCE_POINTS) {
        if (!positions[refPoint]) {
          console.warn(`Missing position for ${refPoint}, skipping`);
          continue;
        }
        const refHouse = getHouseNumber(positions[refPoint]);
        const contributionList = contributions[refPoint];
        if (!contributionList) {
          continue;
        }
        for (const offset of contributionList) {
          let targetHouse = refHouse + offset - 1;
          if (targetHouse > 12) targetHouse -= 12;
          if (targetHouse < 1) targetHouse += 12;
          bindus[targetHouse - 1]++;
        }
      }
      return bindus;
    }
    function calculateAllBAV(positions) {
      const bavCharts = {};
      for (const planet of PLANET_NAMES) {
        if (!positions[planet]) {
          throw new Error(`Missing position for planet: ${planet}`);
        }
        bavCharts[planet] = calculateBAV2(planet, positions);
      }
      return bavCharts;
    }
    function validateBAV(bavCharts) {
      const errors = [];
      for (const planet of PLANET_NAMES) {
        const total = bavCharts[planet].reduce((a2, b) => a2 + b, 0);
        const expected = PLANET_TOTALS[planet];
        if (total !== expected) {
          errors.push(`${planet}: Expected ${expected} bindus, got ${total}`);
        }
      }
      return {
        valid: errors.length === 0,
        errors
      };
    }
    function interpretPlanetaryHouseStrength(bindus) {
      if (bindus >= 5) return "Very Strong";
      if (bindus >= 4) return "Strong";
      if (bindus === 3) return "Moderate";
      if (bindus >= 1) return "Weak";
      return "Very Weak";
    }
    function calculateDetailedBAV(positions) {
      const bavCharts = calculateAllBAV(positions);
      const validation = validateBAV(bavCharts);
      const detailed = {};
      for (const planet of PLANET_NAMES) {
        detailed[planet] = {
          bindus: bavCharts[planet],
          total: bavCharts[planet].reduce((a2, b) => a2 + b, 0),
          interpretations: bavCharts[planet].map((b) => interpretPlanetaryHouseStrength(b)),
          houses: bavCharts[planet].map((bindus, idx) => ({
            house: idx + 1,
            bindus,
            strength: interpretPlanetaryHouseStrength(bindus)
          }))
        };
      }
      return {
        bav: bavCharts,
        detailed,
        validation
      };
    }
    module.exports = {
      calculateBAV: calculateBAV2,
      calculateAllBAV,
      validateBAV,
      interpretPlanetaryHouseStrength,
      calculateDetailedBAV,
      getHouseNumber
    };
  }
});

export {require_utils, require_varga, require_utils2, require_shadbala, require_bav};
