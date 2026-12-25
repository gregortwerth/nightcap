const { test } = require('node:test');
const assert = require('node:assert/strict');
global.window = {};
require('./drinks.js');
const drinks = window.DRINKS;
test('Every drink has a unique, link-safe ID and a usable recipe', () => {
  assert.ok(drinks.length);
  assert.equal(new Set(drinks.map(d => d.id)).size, drinks.length);
  for (const d of drinks) {
    assert.match(d.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(d.name.trim() && d.category.trim());
    for (const lines of [d.ingredients, d.method]) {
      assert.ok(lines.length, d.name);
      for (const line of lines) assert.ok(line.trim(), d.name);
    }
  }
});
test('House variations and multi-line instructions survive', () => {
  const lookup = id => drinks.find(d => d.id === id);
  assert.notDeepEqual(lookup('negroni').ingredients, lookup('negroni-augusts-version').ingredients);
  assert.match(lookup('eggnog-espresso-martini').method.join(' '), /4 servings/);
  assert.equal(lookup('sumoki').ingredients.length, 5);
  assert.equal(lookup('martin-carajillo').ingredients.length, 6);
  assert.ok(lookup('sidecar').method.some(s => s.includes('Boston Sidecar')));
});
test('No private lists or notebook tracking markers', () => {
  assert.doesNotMatch(JSON.stringify(drinks), /# At my bar|# Need|✅|\+/i);
});
