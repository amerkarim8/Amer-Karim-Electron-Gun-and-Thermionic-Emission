# Amer Karim · Electron Gun and Thermionic Emission

How hot a filament has to be, what an accelerating voltage does to an electron, how far the plates bend the beam, and the power it carries. In Arabic, for the Thanawiya modern-physics chapter.

**Live:** https://amerkarim8.github.io/Amer-Karim-Electron-Gun-and-Thermionic-Emission/

## What it does

One metal, one filament temperature and one accelerating voltage drive all four cards.

1. **Thermionic emission.** Richardson's law, `J = A T² e^(−φ/kT)`. Tungsten at 2500 K emits about 3.2 kA/m², and the exponential is the lesson: 100 K more roughly doubles it. Caesium, with a work function of 2.14 eV against tungsten's 4.5, emits far more at the same temperature, which is why real cathodes are coated.
2. **Acceleration.** `eV = ½mv²`, so the energy in electronvolts is the voltage itself. A thousand volts gives 1.60e-16 J and 1.88e7 m/s, 6.3 percent of the speed of light, which is the check that the non-relativistic formula is still fair here.
3. **Deflection between the plates.** The field `V_p/d`, the acceleration `eE/m`, the time in flight, and the deflection `½at²`. Four centimetres of plate at 100 V bends the beam about 4 mm, and the exit angle is given too.
4. **The power in the beam.** `P = VI` and the energy each electron takes from the field.

A zero or negative temperature, voltage, plate length, plate separation or beam current is refused in Arabic, and a metal that is not in the list is refused by name.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
ElectronGun.emission('tungsten', 2500).currentDensity   // about 3187 A/m²
ElectronGun.accelerate(1000).speed                      // 1.876e7 m/s
ElectronGun.deflect(1000, 4, 1, 100).deflectionMm       // about 4.0 mm
ElectronGun.beamPower(1000, 1).powerW                   // 1 W
```

## Tests

```bash
npm test
```

Fourteen tests with the built-in `node:test` runner: tungsten at 2500 K, the emission more than doubling for 100 K, caesium beating tungsten, the thousand-volt energy and speed, four times the voltage doubling the speed, the 4 mm deflection with its field and flight time, a bigger plate voltage bending more and a faster beam bending less, a reversed plate voltage bending the other way, the beam power, eight refusals with their Arabic messages, the three metals and their work functions, the constants, the library in a bare `vm` context, and the page loading that same library without carrying the constants itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
