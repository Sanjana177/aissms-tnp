import assert from 'node:assert/strict';
import test from 'node:test';
import * as client from '../../client/src/utils/constants.js';
import * as server from '../src/config/constants.js';

test('client and server use the same lists', () => {
  for (const [name, value] of Object.entries(server)) {
    if (name === 'ROLES') continue;
    assert.deepEqual(client[name], value, `${name} differs`);
  }
});
