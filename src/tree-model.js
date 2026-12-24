/**
 * JSON 节点树的纯数据辅助函数（不依赖 DOM）。
 */
export const DEFAULT_EXPAND_DEPTH = 2;

/**
 * 判断值是否为可包含子项的对象/数组。
 * @param {any} value
 * @returns {boolean}
 */
export function isContainer(value) {
  return value !== null && typeof value === 'object';
}

/**
 * 按条目顺序展开对象或数组。
 * @param {any} value
 * @returns {Array<[string, any]>}
 */
export function getEntries(value) {
  if (Array.isArray(value)) {
    return value.map((item, index) => [String(index), item]);
  }
  if (isContainer(value)) {
    return Object.entries(value);
  }
  return [];
}

/**
 * 容器节点的条目数量摘要。
 * @param {any} value
 * @returns {string}
 */
export function getSummary(value) {
  if (Array.isArray(value)) return `${value.length} 项`;
  if (isContainer(value)) return `${Object.keys(value).length} 项`;
  return '';
}

/**
 * 标量值的显示类别，用于语法着色。
 * @param {any} value
 * @returns {'string' | 'number' | 'boolean' | 'null'}
 */
export function scalarKind(value) {
  if (value === null) return 'null';
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return 'number';
  if (typeof value === 'boolean') return 'boolean';
  return 'string';
}

/**
 * 将标量值格式化为 JSON 文本片段。
 * @param {any} value
 * @returns {string}
 */
export function formatScalar(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return String(value);
  if (value === null) return 'null';
  return String(value);
}

/**
 * 生成节点的唯一路径，用于在编辑刷新时保留展开状态。
 * @param {string} path
 * @param {string} key
 * @param {boolean} [isIndex]
 * @returns {string}
 */
export function childPath(path, key, isIndex = false) {
  return isIndex ? `${path}[${key}]` : `${path}[${JSON.stringify(key)}]`;
}
