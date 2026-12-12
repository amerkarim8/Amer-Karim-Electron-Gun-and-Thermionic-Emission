import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import G from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('tungsten at 2500 K emits about 3.2 kA per square metre', () => {
  const r = G.emission('tungsten', 2500);
  assert.ok(near(r.currentDensity, 3187, 60));
  assert.ok(r.fraction > 0 && r.fraction < 1e-8);
});

test('a small rise in temperature gives a large rise in emission', () => {
  const a = G.emission('tungsten', 2500).currentDensity;
  const b = G.emission('tungsten', 2600).currentDensity;
  assert.ok(b > 2 * a);
});

test('caesium emits far more than tungsten at the same temperature', () => {
  assert.ok(G.emission('caesium', 1200).currentDensity > G.emission('tungsten', 1200).currentDensity);
});

test('a thousand volts gives an electron 1.6e-16 J and 1.88e7 m/s', () => {
  const a = G.accelerate(1000);
  assert.ok(near(a.energyJ, 1.602e-16, 1e-19));
  assert.equal(a.energyEv, 1000);
  assert.ok(near(a.speed, 1.8759e7, 1e4));
  assert.ok(near(a.speedFractionOfC, 0.06257, 0.0002));
});

test('four times the voltage doubles the speed', () => {
  assert.ok(near(G.accelerate(4000).speed / G.accelerate(1000).speed, 2, 1e-12));
});

test('the plates bend the beam by about 4 mm', () => {
  const d = G.deflect(1000, 4, 1, 100);
  assert.ok(near(d.fieldVm, 10000, 1e-6));
  assert.ok(near(d.deflectionMm, 4.0, 0.05));
  assert.ok(near(d.timeS, 2.132e-9, 1e-11));
});

test('a bigger plate voltage bends it more, and a faster beam bends it less', () => {
  assert.ok(G.deflect(1000, 4, 1, 200).deflectionMm > G.deflect(1000, 4, 1, 100).deflectionMm);
  assert.ok(G.deflect(4000, 4, 1, 100).deflectionMm < G.deflect(1000, 4, 1, 100).deflectionMm);
});

test('reversing the plate voltage bends the beam the other way', () => {
  assert.ok(near(G.deflect(1000, 4, 1, -100).deflectionMm, -4.0, 0.05));
});

test('a milliamp at a thousand volts carries one watt', () => {
  const p = G.beamPower(1000, 1);
  assert.ok(near(p.powerW, 1, 1e-12));
  assert.ok(near(p.energyPerElectronJ, 1.602e-16, 1e-19));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => G.metal('gold'), /المعدن لازم يكون من القائمة/);
  assert.throws(() => G.emission('tungsten', 0), /درجة حرارة الفتيل لازم تكون أكبر من صفر كلفن/);
  assert.throws(() => G.emission('tungsten', -5), /درجة حرارة الفتيل/);
  assert.throws(() => G.accelerate(0), /فرق الجهد المعجل لازم يكون أكبر من صفر/);
  assert.throws(() => G.deflect(1000, 0, 1, 100), /طول الصفيحتين لازم يكون أكبر من صفر/);
  assert.throws(() => G.deflect(1000, 4, 0, 100), /المسافة بين الصفيحتين لازم تكون أكبر من صفر/);
  assert.throws(() => G.beamPower(0, 1), /فرق الجهد المعجل لازم يكون أكبر من صفر/);
  assert.throws(() => G.beamPower(1000, 0), /تيار الشعاع لازم يكون أكبر من صفر/);
});

test('the three metals are listed with their work functions', () => {
  const metals = G.metals();
  assert.deepEqual(metals.map((m) => m.nameAr), ['التنجستن', 'السيزيوم', 'النيكل']);
  assert.equal(G.metal('caesium').workEv, 2.14);
});

test('the constants are the defined ones', () => {
  assert.equal(G.E, 1.602176634e-19);
  assert.equal(G.M, 9.1093837015e-31);
  assert.equal(G.K, 1.380649e-23);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.ElectronGun);
  assert.ok(near(sandbox.ElectronGun.accelerate(1000).speed, 1.8759e7, 1e4));
});

test('the page loads the same library and carries no constants of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['ElectronGun.emission', 'ElectronGun.accelerate', 'ElectronGun.deflect', 'ElectronGun.beamPower'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/1\.602|9\.109|1\.381/.test(pageSource), 'the page must not carry the constants itself');
});
