import assert from 'node:assert/strict';
import { ELEMENTS, ELEMENT_BY_ID, MATERIALS } from '../games/main-game/js/data/chemistry.js';

assert.equal(ELEMENTS.length, 12, 'dua belas atom target harus tersedia');
assert.deepEqual(ELEMENTS.map((element) => element.symbol), ['H', 'Li', 'C', 'O', 'F', 'Al', 'P', 'Mn', 'Fe', 'Co', 'Ni', 'Cu']);
for (const element of ELEMENTS) {
  assert.equal(element.proton, element.electron, `${element.symbol} target harus netral`);
  assert.ok(element.neutron >= 0, `${element.symbol} jumlah neutron tidak boleh negatif`);
  assert.ok(element.configuration, `${element.symbol} memerlukan konfigurasi elektron`);
}
assert.equal(MATERIALS.length, 7, 'tujuh material target harus tersedia');
for (const material of MATERIALS) {
  assert.ok(material.recipe.length, `${material.id} harus memiliki resep`);
  for (const id of material.recipe) assert.ok(ELEMENT_BY_ID[id], `${material.id} memakai unsur yang tidak tersedia: ${id}`);
}
console.log('PASS: data 12 atom dan 7 material Quest 5 konsisten');
