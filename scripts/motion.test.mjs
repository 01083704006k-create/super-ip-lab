import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  actionEnvelope, bump, cameraTiming, chain, clamp01, clipRevealStyle, dampedStep, drop, ease, findGaps,
  framesToSeconds, LAG, press, respond, secondsToFrames, seg, shake, sway, window01,
} from '../src/motion/motionKit.ts';

const close = (a, b, delta = 1e-9) => assert.ok(Math.abs(a - b) <= delta, `${a} ≠ ${b}`);

test('各职责曲线夹紧到端点并保持单调，镜头的前段推进快于后段', () => {
  assert.deepEqual([-1, .3, 2].map(clamp01), [0, .3, 1]);
  assert.deepEqual([-2, 1, 2, 3, 9].map(t => window01(t, 1, 3)), [0, 0, .5, 1, 1]);
  assert.deepEqual([1, 2, 3].map(t => window01(t, 2, 2)), [0, 1, 1]);
  for (const easing of Object.values(ease)) {
    assert.equal(easing(-1), 0);
    assert.equal(easing(2), 1);
    for (let i = 0; i < 100; i++) assert(easing(i / 100) <= easing((i + 1) / 100));
  }
  assert(ease.camera(.5) - ease.camera(.25) > ease.camera(.75) - ease.camera(.5));
  assert.notEqual(ease.camera(.25), ease.push(.25));
  close(cameraTiming(2, 4)(2.5), seg(2.5, 2, 4, ease.camera));
  for (const fps of [23.976, 24, 30, 59.94, 60, 120]) {
    assert.equal(secondsToFrames(framesToSeconds(37, fps), fps), 37);
  }
});

test('接触响应、次级延迟、过冲回稳和重力落体按秒计算', () => {
  assert.deepEqual(LAG, { near: 3 / 60, mid: 5 / 60, far: 7 / 60 });
  for (const lag of Object.values(LAG)) {
    const events = [{ t: 1, strength: 2 }, { t: 1.1, strength: 3 }];
    const reaction = (_, event) => event.strength;
    assert.equal(respond(1 + lag, events, reaction, { lag }), 0);
    assert.equal(respond(1 + lag + .0001, events, reaction, { lag }), 2);
    assert.equal(respond(1.2 + lag, events, reaction, { lag }), 5);
  }
  assert.equal(dampedStep(0), 0);
  assert(dampedStep(.4) > 1);
  for (const zeta of [.55, 1, 1.1]) close(dampedStep(4, { zeta }), 1, 1e-6);
  for (const impulse of [sway, press, shake]) {
    assert.equal(impulse(0), 0);
    assert.notEqual(impulse(.035), 0);
    assert.equal(impulse(2), 0);
  }
  assert.equal(bump(1.5, 1, 1), 1);
  assert.equal(actionEnvelope(0, 1), 0);
  assert(actionEnvelope(1, 1) > 0);
  assert(actionEnvelope(1.1, 1) < 0);
  assert.equal(drop(0, 1, 2, 100).y, -100);
  assert.equal(drop(1.5, 1, 2, 100).y, -75);
  assert.equal(drop(2, 1, 2, 100).contact, true);
  assert.equal(drop(2 + LAG.near, 1, 2, 100).follower, 0);
  assert(drop(2.07, 1, 2, 100).follower > 0);
  assert.deepEqual(drop(3, 1, 2, 100), { y: 0, squash: 0, contact: true, follower: 0 });
});

test('chain 不缩短动作，findGaps 裁到指定边界且不误报重叠区', () => {
  const beats = [
    { id: 'c', at: 5.5, dur: .5 }, { id: 'a', at: .5, dur: .5 }, { id: 'b', at: 1.25, dur: .75 },
  ];
  const { windows, gaps } = chain(beats, { overlap: .25, lead: .125, minGap: .5 });
  assert.deepEqual(windows.map(({ id, start, end }) => [id, start, end]), [
    ['a', .375, 1.375], ['b', 1.125, 1.875], ['c', 5.375, 5.875],
  ]);
  assert.deepEqual(gaps, [{ start: 1.875, end: 5.375, duration: 3.5 }]);
  assert.equal(beats[0].id, 'c');
  assert.equal(chain([{ id: 'a', at: 1, dur: 2 }, { id: 'b', at: 2, dur: .5 }]).windows[0].end, 2.9);
  assert.deepEqual(findGaps([{ start: 11, end: 12 }, { start: 3, end: 4 }, { start: 3.5, end: 6 }],
    { from: 2, to: 8 }), [{ start: 2, end: 3, duration: 1 }, { start: 6, end: 8, duration: 2 }]);
  assert.deepEqual(findGaps([], { from: 1, to: 1.5 }), [{ start: 1, end: 1.5, duration: .5 }]);
  assert.deepEqual(findGaps([{ start: -2, end: 4 }], { from: 0, to: 1 }), []);
});

test('D1 揭示由裁切几何完成，在四个方向正确缩小遮罩', () => {
  assert.deepEqual(clipRevealStyle(-1), { clipPath: 'inset(0 100% 0 0)' });
  assert.equal(clipRevealStyle(.5, 'left').clipPath, 'inset(0 0 0 50%)');
  assert.equal(clipRevealStyle(.5, 'up').clipPath, 'inset(50% 0 0 0)');
  assert.equal(clipRevealStyle(.5, 'down').clipPath, 'inset(0 0 50% 0)');
  assert.equal(clipRevealStyle(2).clipPath, 'inset(0 0% 0 0)');
});
