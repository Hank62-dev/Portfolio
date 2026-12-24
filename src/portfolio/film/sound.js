// The cinema's sound, made in the browser: a projector running under the page and a click at each cut. Off until asked for.

let ctx = null;
let out = null;
let noise = null;
let on = false;
const watchers = new Set();

const loop = (node) => {
  node.loop = true;
  node.start();
  return node;
};

const gain = (value, to) => {
  const node = ctx.createGain();
  node.gain.value = value;
  node.connect(to);
  return node;
};

const filter = (type, frequency, to) => {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.connect(to);
  return node;
};

const build = () => {
  ctx = new AudioContext();
  out = gain(0.9, ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

  // the shutter: hiss chopped twenty-four times a second
  const shutter = gain(0.025, out);
  const hiss = ctx.createBufferSource();
  hiss.buffer = noise;
  hiss.connect(filter('bandpass', 1700, shutter));
  loop(hiss);
  const beat = ctx.createOscillator();
  beat.type = 'square';
  beat.frequency.value = 24;
  beat.connect(gain(0.022, shutter.gain));
  beat.start();

  // a low chord under it all
  const bed = filter('lowpass', 420, gain(0.05, out));
  [55, 82.4, 110.3].forEach((frequency) => {
    const tone = ctx.createOscillator();
    tone.type = 'triangle';
    tone.frequency.value = frequency;
    tone.connect(bed);
    tone.start();
  });
};

const burst = (frequency, level, length) => {
  if (!on) return;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const envelope = gain(level, out);
  envelope.gain.setValueAtTime(level, ctx.currentTime);
  envelope.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + length);
  source.connect(filter('highpass', frequency, envelope));
  source.start();
  source.stop(ctx.currentTime + length);
};

export const sound = {
  isOn: () => on,
  watch(fn) {
    watchers.add(fn);
    return () => watchers.delete(fn);
  },
  /** Must be called from a click or a key press: browsers only start audio then. */
  set(value) {
    if (value === on || typeof AudioContext === 'undefined') return;
    on = value;
    if (on && !ctx) build();
    if (ctx) (on ? ctx.resume() : ctx.suspend()).catch(() => {});
    watchers.forEach((fn) => fn(on));
  },
  /** A cut from one shot to the next. */
  tick: () => burst(2400, 0.16, 0.07),
  /** The clapperboard. */
  clap: () => burst(700, 0.55, 0.16),
};
