import './style.css';
import { parseJson } from './parser.js';
import { createTreeView } from './tree.js';

const editorEl = document.getElementById('editor');
const statusEl = document.getElementById('status');
const countEl = document.getElementById('count');
const toastEl = document.getElementById('toast');
const treeEl = document.getElementById('tree');
const expandAllBtn = document.getElementById('btnExpandAll');
const collapseAllBtn = document.getElementById('btnCollapseAll');

const treeView = createTreeView(treeEl);

let lastValid = null; // last successfully parsed value
let hasValid = false; // whether lastValid currently holds a parsed value
let lastRepaired = false; // whether the current content was auto-repaired
let treeTimer = 0;

function toast(msg, type) {
  toastEl.textContent = msg;
  toastEl.className = 'toast show ' + (type || '');
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => (toastEl.className = 'toast'), 1800);
}

function setStatus(text, cls) {
  statusEl.textContent = text;
  statusEl.className = cls || '';
}

function setTreeEnabled(enabled) {
  expandAllBtn.disabled = !enabled;
  collapseAllBtn.disabled = !enabled;
}

function scheduleTree(fn) {
  clearTimeout(treeTimer);
  treeTimer = setTimeout(fn, 120);
}

function parse() {
  const text = editorEl.value.trim();
  if (!text) {
    lastValid = null;
    hasValid = false;
    lastRepaired = false;
    editorEl.classList.remove('error');
    setStatus('就绪');
    countEl.textContent = '';
    scheduleTree(() => {
      treeView.showMessage('暂无内容');
      setTreeEnabled(false);
    });
    return;
  }
  const res = parseJson(text);
  if (res.ok) {
    lastValid = res.value;
    hasValid = true;
    lastRepaired = res.repaired;
    const value = res.value;
    editorEl.classList.remove('error');
    setStatus(res.repaired ? '✓ 已自动修复不合法 JSON' : '✓ JSON 有效');
    countEl.textContent = text.length + ' 字符';
    scheduleTree(() => {
      treeView.render(value);
      setTreeEnabled(!!treeEl.querySelector('.tree-toggle'));
    });
  } else {
    lastValid = null;
    hasValid = false;
    lastRepaired = false;
    editorEl.classList.add('error');
    setStatus('✗ ' + res.error);
    countEl.textContent = text.length + ' 字符';
    scheduleTree(() => {
      treeView.showMessage('JSON 无效，暂不显示节点');
      setTreeEnabled(false);
    });
  }
}

function format() {
  if (!hasValid) {
    toast('请输入有效的 JSON', 'error');
    return;
  }
  editorEl.value = JSON.stringify(lastValid, null, 2);
  editorEl.classList.remove('error');
  setStatus('✓ 已格式化');
  toast(lastRepaired ? '已修复并格式化' : '已格式化', 'success');
}

function minify() {
  if (!hasValid) {
    toast('请输入有效的 JSON', 'error');
    return;
  }
  editorEl.value = JSON.stringify(lastValid);
  editorEl.classList.remove('error');
  setStatus('✓ 已压缩');
  toast(lastRepaired ? '已修复并压缩' : '已压缩', 'success');
}

async function copy() {
  if (!editorEl.value) {
    toast('没有可复制的内容', 'error');
    return;
  }
  try {
    await navigator.clipboard.writeText(editorEl.value);
    toast('已复制到剪贴板', 'success');
  } catch (e) {
    editorEl.select();
    document.execCommand('copy');
    toast('已复制到剪贴板', 'success');
  }
}

editorEl.addEventListener('input', parse);

document.getElementById('btnFormat').addEventListener('click', format);
document.getElementById('btnMinify').addEventListener('click', minify);
document.getElementById('btnCopy').addEventListener('click', copy);
expandAllBtn.addEventListener('click', () => treeView.expandAll());
collapseAllBtn.addEventListener('click', () => treeView.collapseAll());

// demo
editorEl.value = JSON.stringify(
  {
    name: 'pi',
    version: '1.0.0',
    active: true,
    tags: ['json', 'editor'],
    nested: { x: 1, y: 2, z: null },
  },
  null,
  2
);
parse();
