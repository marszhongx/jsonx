import { jsonrepair } from 'jsonrepair';

/**
 * 解析 JSON 文本，失败时尝试自动修复。
 * @param {string} text
 * @returns {{ ok: true, value: any, repaired: boolean } | { ok: false, error: string }}
 */
export function parseJson(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: false, error: 'empty' };
  }
  try {
    return { ok: true, value: JSON.parse(trimmed), repaired: false };
  } catch (e) {
    try {
      const repaired = jsonrepair(trimmed);
      return { ok: true, value: JSON.parse(repaired), repaired: true };
    } catch (e2) {
      return { ok: false, error: e.message };
    }
  }
}

/**
 * 格式化 JSON 文本（自动修复）。
 * @param {string} text
 * @returns {{ ok: true, text: string, repaired: boolean } | { ok: false, error: string }}
 */
export function formatJson(text) {
  const res = parseJson(text);
  if (!res.ok) return res;
  return { ok: true, text: JSON.stringify(res.value, null, 2), repaired: res.repaired };
}

/**
 * 压缩 JSON 文本（自动修复）。
 * @param {string} text
 * @returns {{ ok: true, text: string, repaired: boolean } | { ok: false, error: string }}
 */
export function minifyJson(text) {
  const res = parseJson(text);
  if (!res.ok) return res;
  return { ok: true, text: JSON.stringify(res.value), repaired: res.repaired };
}
