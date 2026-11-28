// Homepage: a returning visitor with a working vehicle gets one line back to it (owner 28 Nov, visitor-value review).
// Reads the shared working configuration only; nothing is written. New visitors see nothing.
import { getActive } from './configuration.mjs';

const slot = document.querySelector('[data-home-continue]');
const active = slot && getActive();
if (active) {
  const { vehicles } = await import('./vehicles.mjs');
  const name = active.setup.name || vehicles[active.setup.id]?.name;
  if (name) {
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    slot.innerHTML = `<strong>Continue with your ${esc(name)}${active.mode === 'after' ? ' (modified)' : ''}</strong>` +
      `<a href="experience/#build">Build</a><a href="replay/?mode=single">Test</a><a href="experience/?view=garage#garage">My Garage</a>`;
    slot.hidden = false;
  }
}
