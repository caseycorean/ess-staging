import { circlesSvg, circleKey } from './identity-figures.mjs';

const exampleLimit = 1000;
const shown = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const setText = (root, key, text) => { root.querySelector(`[data-${key}]`).textContent = text; };

export function forceComponents(phase, demand, direction) {
  const angle = phase * Math.PI / 180;
  const total = exampleLimit * demand / 100;
  return { longitudinal: -total * Math.cos(angle), lateral: direction * total * Math.sin(angle), total };
}

function phaseName(angle) {
  if (angle === 0) return 'Straight-line braking';
  if (angle === 90) return 'Pure cornering';
  if (angle === 180) return 'Straight-line acceleration';
  return angle < 90 ? 'Brake and turn' : 'Accelerate and turn';
}

function setupForce(root) {
  const phase = root.querySelector('#force-phase');
  const demand = root.querySelector('#force-demand');
  const direction = root.querySelector('#force-direction');
  const head = root.querySelector('[data-force-end]');
  const arrow = root.querySelector('[data-force-vector]');
  const projections = root.querySelector('[data-force-projections]');
  const update = () => {
    const angle = Number(phase.value);
    const percent = Number(demand.value);
    const { longitudinal, lateral, total } = forceComponents(angle, percent, Number(direction.value));
    const endX = 160 + 76 * lateral / exampleLimit;
    const endY = 120 - 76 * longitudinal / exampleLimit;
    head.setAttribute('cx', endX);
    head.setAttribute('cy', endY);
    arrow.setAttribute('visibility', total ? 'visible' : 'hidden');
    arrow.setAttribute('x2', endX);
    arrow.setAttribute('y2', endY);
    projections.setAttribute('d', `M${endX} 120V${endY}H160`);
    const phaseLabel = phaseName(angle);
    phase.setAttribute('aria-valuetext', phaseLabel);
    demand.setAttribute('aria-valuetext', `${percent}% of available grip`);
    setText(root, 'force-phase', phaseLabel);
    setText(root, 'force-demand', `${percent}%`);
    setText(root, 'force-long', formatForce(longitudinal, 'accelerating', 'braking'));
    setText(root, 'force-lateral', formatForce(lateral, 'right', 'left'));
    setText(root, 'force-total', `${shown.format(total)} N · ${percent}%${percent > 100 ? ' (over limit)' : ' of limit'}`);
  };
  root.addEventListener('input', update);
  update();
  root.querySelector('[data-force-controls]').hidden = false;
}

function formatForce(force, positive, negative) {
  const rounded = Math.round(Math.abs(force));
  if (!rounded) return '0 N';
  return `${shown.format(rounded)} N ${force > 0 ? positive : negative}`;
}

const slipPeak = 20; // Arbitrary teaching index. No percentage of measured tire slip is implied.
export function slipForces(index) {
  const excess = (index - slipPeak) / (100 - slipPeak);
  const force = index <= slipPeak
    ? 1 - (1 - index / slipPeak) ** 2
    : 1 - .38 * excess ** 2 * (3 - 2 * excess);
  return { force, retained: index <= slipPeak ? 1 : force };
}

function sampledPath(steps, point) {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const [x, y] = point(index / steps);
    return `${index ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join('');
}

function setupSlip(root) {
  const slider = root.querySelector('#tire-slip');
  const marker = root.querySelector('[data-slip-marker]');
  const envelope = root.querySelector('[data-slip-envelope]');
  const point = index => [38 + 184 * index / 100, 127 - 100 * slipForces(index).force];
  root.querySelector('[data-slip-curve]').setAttribute('d', sampledPath(100, ratio => point(ratio * 100)));
  const update = () => {
    const index = Number(slider.value);
    const { force, retained } = slipForces(index);
    const [x, y] = point(index);
    const region = index < slipPeak ? 'Below peak' : index === slipPeak ? 'At peak' : 'Beyond peak';
    const keptPercent = Math.round(100 * retained);
    marker.setAttribute('cx', x);
    marker.setAttribute('cy', y);
    envelope.setAttribute('r', 47 * retained);
    slider.setAttribute('aria-valuetext', `${region}, ${keptPercent}% grip retained`);
    setText(root, 'slip-region', region);
    setText(root, 'slip-force', `${Math.round(100 * force)}% of peak`);
    setText(root, 'slip-kept', `${keptPercent}%`);
    setText(root, 'slip-loss', `${100 - keptPercent}%`);
  };
  slider.addEventListener('input', update);
  update();
  root.querySelector('[data-slip-controls]').hidden = false;
}

const equalTireLoad = 1000;
const peakTireForce = load => equalTireLoad * (load / equalTireLoad) ** .8;
export function axleForces(shift) {
  const inside = equalTireLoad - shift;
  const outside = equalTireLoad + shift;
  const insideGrip = peakTireForce(inside);
  const outsideGrip = peakTireForce(outside);
  return { inside, outside, insideGrip, outsideGrip, totalGrip: insideGrip + outsideGrip };
}

function setupAxle(root) {
  const slider = root.querySelector('#axle-shift');
  const inMarker = root.querySelector('[data-axle-in]');
  const outMarker = root.querySelector('[data-axle-out]');
  const point = load => [30 + 235 * load / 2000, 153 - 142 * peakTireForce(load) / 2000];
  root.querySelector('[data-axle-curve]').setAttribute('d', sampledPath(50, ratio => point(ratio * 2000)));
  const update = () => {
    const shift = Number(slider.value);
    const { inside, outside, insideGrip, outsideGrip, totalGrip } = axleForces(shift);
    for (const [marker, load] of [[inMarker, inside], [outMarker, outside]]) {
      const [x, y] = point(load);
      marker.setAttribute('cx', x);
      marker.setAttribute('cy', y);
    }
    slider.setAttribute('aria-valuetext', `${shift} newtons transferred outside`);
    setText(root, 'axle-shift', `${shown.format(shift)} N`);
    setText(root, 'axle-inside', `${shown.format(inside)} / ${shown.format(insideGrip)} N`);
    setText(root, 'axle-outside', `${shown.format(outside)} / ${shown.format(outsideGrip)} N`);
    setText(root, 'axle-grip', `${shown.format(totalGrip)} N`);
  };
  slider.addEventListener('input', update);
  update();
  root.querySelector('[data-axle-controls]').hidden = false;
}

if (typeof document !== 'undefined') {
  for (const [name, mount] of [['force', setupForce], ['slip', setupSlip], ['axle', setupAxle]]) {
    const diagram = document.querySelector(`[data-${name}-example]`);
    if (diagram) mount(diagram);
  }
  const history = document.querySelector('[data-ig-circles]');
  if (history) {
    history.querySelector('svg').innerHTML = circlesSvg();
    history.querySelector('[data-ig-key]').innerHTML = circleKey();
  }
}
