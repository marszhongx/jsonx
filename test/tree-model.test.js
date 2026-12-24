import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isContainer,
  getEntries,
  getSummary,
  scalarKind,
  formatScalar,
  childPath,
} from '../src/tree-model.js';

test('tree-model：容器判断', () => {
  assert.equal(isContainer({}), true);
  assert.equal(isContainer([]), true);
  assert.equal(isContainer(null), false);
  assert.equal(isContainer('x'), false);
  assert.equal(isContainer(1), false);
});

test('tree-model：对象与数组条目', () => {
  assert.deepEqual(getEntries({ a: 1, b: 2 }), [
    ['a', 1],
    ['b', 2],
  ]);
  assert.deepEqual(getEntries(['x', 'y']), [
    ['0', 'x'],
    ['1', 'y'],
  ]);
  assert.deepEqual(getEntries(5), []);
});

test('tree-model：容器摘要', () => {
  assert.equal(getSummary({ a: 1, b: 2 }), '2 项');
  assert.equal(getSummary([1, 2, 3]), '3 项');
  assert.equal(getSummary('x'), '');
});

test('tree-model：标量类型', () => {
  assert.equal(scalarKind('x'), 'string');
  assert.equal(scalarKind(1.5), 'number');
  assert.equal(scalarKind(true), 'boolean');
  assert.equal(scalarKind(null), 'null');
});

test('tree-model：标量显示文本', () => {
  assert.equal(formatScalar('hello'), '"hello"');
  assert.equal(formatScalar('a\n"b"'), '"a\\n\\"b\\""');
  assert.equal(formatScalar(42), '42');
  assert.equal(formatScalar(false), 'false');
  assert.equal(formatScalar(null), 'null');
});

test('tree-model：子节点路径唯一', () => {
  assert.equal(childPath('$', 'a.b'), '$["a.b"]');
  assert.equal(childPath('$', '0', true), '$[0]');
  assert.notEqual(childPath('$', 'a.b'), childPath('$["a.b"]', 'c'));
});
