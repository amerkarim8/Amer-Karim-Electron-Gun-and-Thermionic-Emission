/*
 * Thermionic emission and the electron gun: how hot a filament has to be, what an
 * accelerating voltage does to an electron, how far the plates bend it, and the power in the beam.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ElectronGun = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var E = 1.602176634e-19;   // electron charge, C
  var M = 9.1093837015e-31;  // electron mass, kg
  var K = 1.380649e-23;      // Boltzmann, J/K
  var C = 2.99792458e8;      // speed of light, m/s

  var METALS = {
    tungsten: { nameAr: 'التنجستن', workEv: 4.5, richardson: 6.0e5 },
    caesium: { nameAr: 'السيزيوم', workEv: 2.14, richardson: 1.6e5 },
    nickel: { nameAr: 'النيكل', workEv: 5.15, richardson: 3.0e5 }
  };

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function metal(key) {
    var m = METALS[key];
    if (!m) fail('المعدن لازم يكون من القائمة');
    return { key: key, nameAr: m.nameAr, workEv: m.workEv, workJ: m.workEv * E, richardson: m.richardson };
  }

  function list() {
    return Object.keys(METALS).map(function (k) {
      return { key: k, nameAr: METALS[k].nameAr, workEv: METALS[k].workEv };
    });
  }

  /* Richardson's law: J = A T^2 exp(-phi / kT). The exponential is why a small rise in
     temperature gives a large rise in emission. */
  function emission(key, tempK) {
    var m = metal(key);
    var t = positive(tempK, 'درجة حرارة الفتيل لازم تكون أكبر من صفر كلفن');
    var exponent = -m.workJ / (K * t);
    var j = m.richardson * t * t * Math.exp(exponent);
    return { currentDensity: j, exponent: exponent, fraction: Math.exp(exponent), workEv: m.workEv };
  }

  /* What an accelerating voltage gives an electron: energy, speed and the fraction of light speed. */
  function accelerate(voltageV) {
    var v = positive(voltageV, 'فرق الجهد المعجل لازم يكون أكبر من صفر');
    var energyJ = E * v;
    var speed = Math.sqrt(2 * energyJ / M);
    return { energyJ: energyJ, energyEv: v, speed: speed, speedFractionOfC: speed / C };
  }

  /* Between the plates: the field, the acceleration, the time in flight and the deflection. */
  function deflect(voltageV, plateLengthCm, separationCm, plateVoltageV) {
    var v0 = positive(voltageV, 'فرق الجهد المعجل لازم يكون أكبر من صفر');
    var length = positive(plateLengthCm, 'طول الصفيحتين لازم يكون أكبر من صفر');
    var gap = positive(separationCm, 'المسافة بين الصفيحتين لازم تكون أكبر من صفر');
    var vp = Number(plateVoltageV);
    if (!isFinite(vp)) fail('جهد الصفيحتين لازم يكون رقم');
    var speed = accelerate(v0).speed;
    var field = vp / (gap * 1e-2);
    var accel = E * field / M;
    var time = (length * 1e-2) / speed;
    var offset = 0.5 * accel * time * time;
    return {
      fieldVm: field,
      acceleration: accel,
      timeS: time,
      deflectionM: offset,
      deflectionMm: offset * 1000,
      exitAngleRad: Math.atan(accel * time / speed)
    };
  }

  /* The power the beam carries, and the power the filament has to supply to keep emitting. */
  function beamPower(voltageV, currentMa) {
    var v = positive(voltageV, 'فرق الجهد المعجل لازم يكون أكبر من صفر');
    var i = positive(currentMa, 'تيار الشعاع لازم يكون أكبر من صفر');
    return { powerW: v * i / 1000, energyPerElectronJ: E * v };
  }

  return { E: E, M: M, K: K, C: C, metals: list, metal: metal, emission: emission, accelerate: accelerate,
    deflect: deflect, beamPower: beamPower };
});
