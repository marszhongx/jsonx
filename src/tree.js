import {
  DEFAULT_EXPAND_DEPTH,
  childPath,
  formatScalar,
  getEntries,
  getSummary,
  isContainer,
  scalarKind,
} from './tree-model.js';

const TOGGLE_OPEN = '[-]';
const TOGGLE_CLOSED = '[+]';

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

/**
 * 创建可展开/收起的 JSON 节点树视图。
 * @param {HTMLElement} rootEl
 * @returns {{
 *   render: (value: any) => void,
 *   showMessage: (text: string) => void,
 *   expandAll: () => void,
 *   collapseAll: () => void,
 * }}
 */
export function createTreeView(rootEl) {
  const state = {
    hasValue: false,
    value: undefined,
    overrides: new Map(), // path -> 显式展开/收起状态
    defaultDepth: DEFAULT_EXPAND_DEPTH,
  };
  const nodeInfo = new WeakMap();

  function isOpen(path, depth) {
    if (state.overrides.has(path)) return state.overrides.get(path);
    return depth < state.defaultDepth;
  }

  function appendKey(row, key, isIndex) {
    if (key === null) return;
    const keyEl = el('span', isIndex ? 'tree-index' : 'tree-key');
    keyEl.textContent = isIndex ? key : JSON.stringify(key);
    row.appendChild(keyEl);

    const colon = el('span', 'tree-punct');
    colon.textContent = ': ';
    row.appendChild(colon);
  }

  function buildRowBase(key, isIndex) {
    const row = el('div', 'tree-row');
    if (key !== null) {
      row.appendChild(el('span', 'tree-spacer'));
    }
    appendKey(row, key, isIndex);
    return row;
  }

  function buildScalarNode({ key, value, isIndex, isLast }) {
    const row = buildRowBase(key, isIndex);
    if (isContainer(value)) {
      const brace = el('span', 'tree-brace');
      brace.textContent = Array.isArray(value) ? '[]' : '{}';
      row.appendChild(brace);
    } else {
      const valueEl = el('span', `tree-value tree-${scalarKind(value)}`);
      valueEl.textContent = formatScalar(value);
      row.appendChild(valueEl);
    }
    if (!isLast) {
      const comma = el('span', 'tree-punct');
      comma.textContent = ',';
      row.appendChild(comma);
    }
    return row;
  }

  function buildNode({ key, value, path, depth, isLast, isIndex }) {
    const entries = getEntries(value);
    if (entries.length === 0) {
      return buildScalarNode({ key, value, isIndex, isLast });
    }

    const isArray = Array.isArray(value);
    const wrap = el('div', 'tree-node');
    const row = el('div', 'tree-row');

    const toggle = el('button', 'tree-toggle');
    toggle.type = 'button';
    row.appendChild(toggle);

    appendKey(row, key, isIndex);

    const brace = el('span', 'tree-brace');
    row.appendChild(brace);

    const count = el('span', 'tree-count');
    row.appendChild(count);

    const headerComma = el('span', 'tree-punct');
    headerComma.textContent = ',';
    row.appendChild(headerComma);

    wrap.appendChild(row);

    const children = el('div', 'tree-children');
    const closeRow = el('div', 'tree-row tree-close');
    const closeBrace = el('span', 'tree-brace');
    closeRow.appendChild(closeBrace);
    const closeComma = el('span', 'tree-punct');
    closeComma.textContent = ',';
    closeRow.appendChild(closeComma);
    wrap.appendChild(children);
    wrap.appendChild(closeRow);

    let childrenBuilt = false;
    function ensureChildren() {
      if (childrenBuilt) return;
      childrenBuilt = true;
      const frag = document.createDocumentFragment();
      entries.forEach(([childKey, childValue], index) => {
        frag.appendChild(
          buildNode({
            key: childKey,
            value: childValue,
            path: childPath(path, childKey, isArray),
            depth: depth + 1,
            isLast: index === entries.length - 1,
            isIndex: isArray,
          })
        );
      });
      children.appendChild(frag);
    }

    function applyOpen(open) {
      toggle.textContent = open ? TOGGLE_OPEN : TOGGLE_CLOSED;
      toggle.title = open ? '收起节点' : '展开节点';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '收起节点' : '展开节点');
      brace.textContent = open ? (isArray ? '[' : '{') : isArray ? '[…]' : '{…}';
      count.textContent = open ? '' : ` ${getSummary(value)}`;
      children.hidden = !open;
      closeRow.hidden = !open;
      headerComma.hidden = open || isLast;
      closeComma.hidden = !open || isLast;
      closeBrace.textContent = isArray ? ']' : '}';
      if (open) ensureChildren();
    }

    nodeInfo.set(wrap, {
      path,
      isOpen: () => toggle.getAttribute('aria-expanded') === 'true',
      applyOpen,
    });
    applyOpen(isOpen(path, depth));
    return wrap;
  }

  function render(value) {
    state.hasValue = true;
    state.value = value;
    rootEl.textContent = '';
    rootEl.appendChild(
      buildNode({
        key: null,
        value,
        path: '$',
        depth: 0,
        isLast: true,
        isIndex: false,
      })
    );
  }

  function showMessage(text) {
    state.hasValue = false;
    state.value = undefined;
    rootEl.textContent = '';
    const msg = el('div', 'tree-message');
    msg.textContent = text;
    rootEl.appendChild(msg);
  }

  function expandAll() {
    if (!state.hasValue) return;
    state.overrides.clear();
    state.defaultDepth = Infinity;
    render(state.value);
  }

  function collapseAll() {
    if (!state.hasValue) return;
    state.overrides.clear();
    state.defaultDepth = -1;
    render(state.value);
  }

  rootEl.addEventListener('click', (event) => {
    const toggle = event.target.closest('.tree-toggle');
    if (!toggle) return;
    const wrap = toggle.closest('.tree-node');
    const info = wrap && nodeInfo.get(wrap);
    if (!info) return;
    const next = !info.isOpen();
    state.overrides.set(info.path, next);
    info.applyOpen(next);
  });

  return { render, showMessage, expandAll, collapseAll };
}
