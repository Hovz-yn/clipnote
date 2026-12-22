# Clipnote

[![CI](https://github.com/Hovz-yn/clipnote/actions/workflows/ci.yml/badge.svg)](https://github.com/Hovz-yn/clipnote/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**把视频里的重点，整理成随时可找的笔记。** Clipnote 是一个轻巧的本地优先视频笔记应用：记下摘要、标签和关键时间点，之后用搜索快速找回。

> 演示数据全部为虚构示例。这个仓库不包含工作区里的任何个人图片、视频或原始分析笔记。

## 功能

- 用关键词搜索标题、摘要、标签和关键时刻；按标签或收藏筛选。
- 新建、编辑、删除和收藏笔记；每个条目可记录视频链接与时间点。
- 对 YouTube 链接，点击时间戳可在新标签页跳到对应位置。
- 导出 JSON 备份，或从 JSON 文件导入笔记。
- 响应式界面；无需注册、后端、数据库或第三方依赖。

## 隐私

应用通过浏览器的 `localStorage` 保存笔记。笔记不会上传到服务器，也不会发送给分析或广告服务。清除该网站的浏览器数据会删除本地笔记；建议定期使用“导出”保存备份。导入的 JSON 会进行基本格式校验，视频链接仅接受 HTTP 或 HTTPS。

## 运行

需要 Python 3（仅用于启动本地静态服务器）。在项目目录执行：

```bash
python3 -m http.server 4173
```

然后访问 <http://localhost:4173>。也可以把仓库部署到任意静态网站托管服务；应用无需构建步骤。

## 开发与测试

需要 Node.js 18 或更高版本运行内置测试（应用本身不依赖 Node）：

```bash
npm test
```

## 数据导入格式

导出文件可直接重新导入。最简格式如下：

```json
{
  "notes": [
    {
      "title": "示例视频笔记",
      "sourceUrl": "https://www.youtube.com/watch?v=VIDEO_ID",
      "tags": ["学习"],
      "summary": "值得记住的内容。",
      "moments": [{ "time": "02:18", "text": "关键观点" }]
    }
  ]
}
```

## 项目结构

```text
index.html      页面结构
styles.css      响应式样式
src/model.js    搜索、时间戳与数据校验逻辑
src/storage.js  浏览器本地存储
src/main.js     页面交互
tests/          Node 内置测试
```

## 许可

[MIT](LICENSE)
