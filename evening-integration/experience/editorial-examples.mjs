import { ride } from '../engine/loads.mjs';

const controls = document.querySelector('[data-wheel-example]');
if (controls) {
  const demo = controls.closest('figure');
  const mount = controls.querySelector('#example-motion');
  const spring = controls.querySelector('#example-spring');
  const update = () => {
    const ratio = Number(mount.value) / 100;
    const stiffness = Number(spring.value);
    const result = ride({ spring: stiffness, motion: ratio });
    demo.querySelector('[data-spring-mount]').setAttribute('transform', `translate(${35 + 225 * ratio} 0)`);
    demo.querySelector('[data-example-travel]').textContent = ratio.toFixed(2) + ' in';
    demo.querySelector('[data-example-rate]').textContent = Math.round(result.wheel) + ' lb/in';
    mount.setAttribute('aria-valuetext', mount.value + '% along the arm');
    spring.setAttribute('aria-valuetext', stiffness + ' pounds per inch');
    controls.querySelector('#example-motion-value').textContent = mount.value + '% along arm';
    controls.querySelector('#example-spring-value').textContent = stiffness + ' lb/in';
  };
  controls.addEventListener('input', update);
  update();
  controls.hidden = false;
}

// Both readings are rounded from the independently checked full 1990 reference run.
const clocks = document.querySelector('[data-clock-example]');
if (clocks) {
  const switchStart = clocks.querySelector('[data-rollout-clock]');
  const reading = clocks.querySelector('[data-0-60-reading]');
  const update = () => { reading.textContent = switchStart.checked ? '8.93 s' : '9.27 s'; };
  switchStart.addEventListener('change', update);
  update();
  clocks.hidden = false;
}

const directory = document.querySelector('[data-article-directory]');
if (directory) {
  const search = directory.querySelector('#article-search');
  const status = directory.querySelector('[data-article-count]');
  const groups = [...directory.querySelectorAll('[data-article-group]')].map(group => ({
    group,
    items: [...group.querySelectorAll('[data-article-entry]')].map(item => ({
      item,
      text: (group.querySelector('summary').textContent + ' ' + item.textContent + ' ' + (item.dataset.search || '')).toLowerCase(),
    })),
  }));
  const update = () => {
    const query = search.value.trim().toLowerCase();
    const terms = query ? query.split(/\s+/) : [];
    let total = 0;
    for (const { group, items } of groups) {
      let matches = 0;
      for (const { item, text } of items) {
        item.hidden = !terms.every(term => text.includes(term));
        if (!item.hidden) matches++;
      }
      group.hidden = matches === 0;
      if (query && matches) group.open = true;
      total += matches;
    }
    status.textContent = query ? (total === 1 ? '1 result' : total + ' results') : '';
  };
  search.addEventListener('input', update);
  update();
  search.closest('.article-directory-search').hidden = false;
}
