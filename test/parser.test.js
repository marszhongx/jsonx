import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseJson, formatJson, minifyJson } from '../src/parser.js';

// ---------- 有效 JSON ----------
test('有效 JSON：正常解析，不修复', () => {
  const res = parseJson('{"a":1,"b":[1,2,3]}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, false);
  assert.deepEqual(res.value, { a: 1, b: [1, 2, 3] });
});

test('有效 JSON：空对象/空数组', () => {
  assert.deepEqual(parseJson('{}').value, {});
  assert.deepEqual(parseJson('[]').value, []);
});

test('有效 JSON：所有标量类型', () => {
  const res = parseJson('{"s":"x","n":1.5,"b":true,"nul":null}');
  assert.equal(res.ok, true);
  assert.deepEqual(res.value, { s: 'x', n: 1.5, b: true, nul: null });
});

test('有效 JSON：嵌套结构', () => {
  const res = parseJson('{"a":{"b":{"c":[1,{"d":2}]}}}');
  assert.equal(res.ok, true);
  assert.deepEqual(res.value, { a: { b: { c: [1, { d: 2 }] } } });
});

test('有效 JSON：Unicode 与转义字符', () => {
  const res = parseJson('{"s":"\\u4f60\\u597d\\n\\t"}');
  assert.equal(res.ok, true);
  assert.equal(res.value.s, '你好\n\t');
});

// ---------- 可修复的不合法 JSON ----------
test('修复：尾逗号', () => {
  const res = parseJson('{"a":1,"b":[1,2,],}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: 1, b: [1, 2] });
});

test('修复：单引号', () => {
  const res = parseJson("{'a':1,'b':'x'}");
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: 1, b: 'x' });
});

test('修复：缺失引号的键名', () => {
  const res = parseJson('{a:1, b:2}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: 1, b: 2 });
});

test('修复：缺失引号的字符串值', () => {
  const res = parseJson('{"a":hello world}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: 'hello world' });
});

test('修复：NaN / Infinity 转为字符串', () => {
  assert.deepEqual(parseJson('{"a":NaN}').value, { a: 'NaN' });
  assert.deepEqual(parseJson('{"a":Infinity}').value, { a: 'Infinity' });
  assert.deepEqual(parseJson('{"a":-Infinity}').value, { a: '-Infinity' });
});

test('修复：十六进制数字转为字符串', () => {
  const res = parseJson('{"a":0x1A}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.equal(res.value.a, '0x1A');
});

test('修复：注释', () => {
  const res = parseJson('{// line\n"a":1, /* block */ "b":2}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: 1, b: 2 });
});

test('修复：缺失逗号', () => {
  const res = parseJson('{"a":1 "b":2}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: 1, b: 2 });
});

test('修复：缺失冒号', () => {
  const res = parseJson('{"a" 1}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: 1 });
});

test('修复：缺失括号', () => {
  const res = parseJson('{"a":[1,2,3');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: [1, 2, 3] });
});

test('修复：多余引号', () => {
  const res = parseJson('{"a":"1""}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.equal(res.value.a, '1"');
});

test('修复：拼接字符串', () => {
  const res = parseJson('{"a":"hello" + "world"}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.equal(res.value.a, 'helloworld');
});

test('修复：换行符', () => {
  const res = parseJson('{"a":"line1\nline2"}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.equal(res.value.a, 'line1\nline2');
});

test('修复：混合多种错误', () => {
  const res = parseJson("{a:1, b:'x', c:[1,2,], d:NaN,}");
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: 1, b: 'x', c: [1, 2], d: 'NaN' });
});

test('修复：纯文本被当作字符串', () => {
  const res = parseJson('hello world');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.equal(res.value, 'hello world');
});

test('修复：缺失值补 null', () => {
  const res = parseJson('{"a": }');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.deepEqual(res.value, { a: null });
});

// ---------- 无法修复 ----------
test('无法修复：空输入', () => {
  const res = parseJson('   ');
  assert.equal(res.ok, false);
  assert.equal(res.error, 'empty');
});

// ---------- 格式化 / 压缩 ----------
test('格式化：缩进 2 空格', () => {
  const res = formatJson('{"a":1,"b":[1,2]}');
  assert.equal(res.ok, true);
  assert.equal(res.text, '{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}');
});

test('格式化：自动修复后格式化', () => {
  const res = formatJson("{a:1, b:'x',}");
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.equal(res.text, '{\n  "a": 1,\n  "b": "x"\n}');
});

test('压缩：去除空白', () => {
  const res = minifyJson('{\n  "a": 1,\n  "b": [1, 2]\n}');
  assert.equal(res.ok, true);
  assert.equal(res.text, '{"a":1,"b":[1,2]}');
});

test('压缩：自动修复后压缩', () => {
  const res = minifyJson("{a:1, b:'x',}");
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.equal(res.text, '{"a":1,"b":"x"}');
});

// ---------- formatJson 专项 ----------
test('formatJson：空输入返回错误', () => {
  const res = formatJson('   ');
  assert.equal(res.ok, false);
  assert.equal(res.error, 'empty');
});

test('formatJson：标量根节点', () => {
  assert.equal(formatJson('"hello"').text, '"hello"');
  assert.equal(formatJson('42').text, '42');
  assert.equal(formatJson('true').text, 'true');
  assert.equal(formatJson('null').text, 'null');
});

test('formatJson：空对象/空数组', () => {
  assert.equal(formatJson('{}').text, '{}');
  assert.equal(formatJson('[]').text, '[]');
});

test('formatJson：嵌套数组缩进', () => {
  const res = formatJson('[[1,2],[3,[4]]]');
  assert.equal(res.ok, true);
  assert.equal(res.text, '[\n  [\n    1,\n    2\n  ],\n  [\n    3,\n    [\n      4\n    ]\n  ]\n]');
});

test('formatJson：深层嵌套对象', () => {
  const res = formatJson('{"a":{"b":{"c":1}}}');
  assert.equal(res.ok, true);
  assert.equal(res.text, '{\n  "a": {\n    "b": {\n      "c": 1\n    }\n  }\n}');
});

test('formatJson：字符串转义保留', () => {
  const res = formatJson('{"s":"a\\nb\\t\\\"q\\u4f60"}');
  assert.equal(res.ok, true);
  assert.equal(res.text, '{\n  "s": "a\\nb\\t\\\"q你"\n}');
});

test('formatJson：修复后 repaired 标记为 true', () => {
  const res = formatJson('{a:1,}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
});

test('formatJson：有效 JSON repaired 为 false', () => {
  const res = formatJson('{"a":1}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, false);
});

// ---------- minifyJson 专项 ----------
test('minifyJson：空输入返回错误', () => {
  const res = minifyJson('   ');
  assert.equal(res.ok, false);
  assert.equal(res.error, 'empty');
});

test('minifyJson：标量根节点', () => {
  assert.equal(minifyJson('"hello"').text, '"hello"');
  assert.equal(minifyJson('42').text, '42');
  assert.equal(minifyJson('true').text, 'true');
  assert.equal(minifyJson('null').text, 'null');
});

test('minifyJson：空对象/空数组', () => {
  assert.equal(minifyJson('{}').text, '{}');
  assert.equal(minifyJson('[]').text, '[]');
});

test('minifyJson：去除所有空白与换行', () => {
  const res = minifyJson('{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}');
  assert.equal(res.ok, true);
  assert.equal(res.text, '{"a":1,"b":[1,2]}');
});

test('minifyJson：深层嵌套压缩', () => {
  const res = minifyJson('{"a":{"b":{"c":[1,2]}}}');
  assert.equal(res.ok, true);
  assert.equal(res.text, '{"a":{"b":{"c":[1,2]}}}');
});

test('minifyJson：字符串内空白不被去除', () => {
  const res = minifyJson('{"s":"hello world"}');
  assert.equal(res.ok, true);
  assert.equal(res.text, '{"s":"hello world"}');
});

test('minifyJson：修复后 repaired 标记为 true', () => {
  const res = minifyJson('{a:1,}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
});

test('minifyJson：有效 JSON repaired 为 false', () => {
  const res = minifyJson('{"a":1}');
  assert.equal(res.ok, true);
  assert.equal(res.repaired, false);
});

test('formatJson 与 minifyJson 结果互逆', () => {
  const src = '{"a":1,"b":[1,2],"c":{"d":"x"}}';
  const formatted = formatJson(src).text;
  const minified = minifyJson(formatted).text;
  assert.equal(minified, src);
});
