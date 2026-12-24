# jsonx — JSON 编辑器

一个纯客户端 JSON 编辑器，基于 Vite 和原生 ES 模块构建。左侧文本编辑区支持格式化、压缩、复制，并在输入不合法时自动尝试修复；右侧实时显示可展开/收起的彩色 JSON 节点视图。

![JSON 节点视图](docs/tree-view-preview.png)

## 功能

- **实时解析**：输入即校验 JSON，非法内容自动通过 `jsonrepair` 尝试修复，并在状态栏提示结果。
- **格式化 / 压缩**：一键调整缩进或去除空白。
- **复制**：将当前文本复制到剪贴板。
- **并排节点视图**：
  - 与编辑区左右并排，窄屏下自动改为上下布局。
  - 语法着色：键名品红、字符串绿色、数字橙色、布尔蓝色、`null` 红色。
  - 点击 `[-]` / `[+]` 展开或收起单个节点，默认展开前两层，子节点按需渲染。
  - 工具栏提供“全部展开” / “全部收起”，编辑刷新后保留已切换的展开状态。
  - JSON 无效时显示提示并禁用节点控制。

## 快速开始

需要 Node.js 和 npm。

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:5173）
npm run dev
```

在左侧粘贴或编辑 JSON，右侧节点视图会实时更新。

## 测试与构建

```bash
# 运行 Node 内置测试（test/**/*.test.js）
npm test

# 生成生产构建到 dist/
npm run build

# 本地预览生产构建
npm run preview
```

## 项目结构

- `index.html`：Vite 入口页面，包含编辑区与节点视图布局。
- `src/main.js`：编辑器 UI 交互、格式化/压缩/复制、状态与提示。
- `src/parser.js`：JSON 解析、自动修复、格式化与压缩。
- `src/tree.js`：节点树视图的 DOM 渲染、展开收起与按钮控制。
- `src/tree-model.js`：节点树纯数据辅助函数。
- `src/style.css`：深色主题、节点着色与响应式布局。
- `test/parser.test.js`：解析、修复与格式化测试。
- `test/tree-model.test.js`：节点树数据辅助测试。
- `docs/tree-view-preview.png`：节点视图截图。
