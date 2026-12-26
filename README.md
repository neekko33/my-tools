# My Tools

[在线使用](https://my-tools.neekko33.cc/) · 所有数据仅在浏览器本地处理。

- **Heroku 日志阅读器**：导入多个逐行 JSON 日志文件，按关键词筛选并高亮匹配内容。
- **IP 白名单编辑器**：批量增删 IPv4 地址，预览变更，或从文本中提取地址。
- **JSON 格式化**：实时缩进或压缩 JSON，自动将 `\u65e5\u672c\u8a9e` 还原为「日本語」。遇到 `\\u65e5` 这样的双重转义时，可选择再解码一层。

## 本地开发

```sh
pnpm install
pnpm dev
```

运行 `pnpm build` 构建项目，或运行 `pnpm deploy` 构建并部署到 Cloudflare Workers。
