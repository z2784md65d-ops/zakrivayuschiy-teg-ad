const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const hearts = Array.from({ length: 8 }, () => {
  const classes = new Set();
  return { classList: {
    toggle: name => classes.has(name) ? classes.delete(name) : classes.add(name),
    [Symbol.iterator]: () => classes[Symbol.iterator]()
  }};
});
const buttons = hearts.map(() => {
  const text = { textContent: 'Like' };
  return { text, querySelector: () => text };
});
const icons = hearts.map(() => ({}));
const dialog = { open: false, showModal() { this.open = true; } };
const save = { addEventListener(event, handler) { this[event] = handler; } };
const document = {
  querySelectorAll(selector) {
    return { '.like-icon': hearts, '.card__like-button': buttons, '.card__icon-button': icons }[selector];
  },
  querySelector(selector) {
    return { '#save-dialog': dialog, '#save-open': save }[selector];
  }
};
const context = vm.createContext({ document, setTimeout: callback => callback() });
for (const script of ['like.js', 'dialog.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'scripts', script), 'utf8'), context);
}
buttons[0].onclick();
assert.equal(buttons[0].text.textContent, 'Unlike');
assert.ok([...hearts[0].classList].includes('is-liked'));
icons[0].onclick();
assert.equal(buttons[0].text.textContent, 'Like');
assert.equal([...hearts[0].classList].length, 0);
assert.equal(buttons[1].text.textContent, 'Like');
save.click();
assert.equal(dialog.open, true);
console.log('Interaction checks passed');
