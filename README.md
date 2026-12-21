# QuizMate · 智答伴侣公开信息

本仓库公开 QuizMate 浏览器扩展的隐私政策、使用条款、权限说明、帮助、更新记录和商店信息，方便用户及 Microsoft Edge Add-ons 审核人员访问。

**QuizMate 官网：<https://sw1109.github.io/quizmate-public-docs/>** · [帮助中心](https://sw1109.github.io/quizmate-public-docs/help/)

官网首页为独立静态文件 `index.html`，图片、样式和交互在 `assets/home/`，其余文档由 GitHub Pages 生成。Chrome 下载入口自动读取 GitHub 最新正式发布。发布时上传与版本标签对应的加固包 `quizmate-protected-v<版本号>.zip`（严禁上传未混淆开发包到公开仓库发布页），缺少安装包或查询失败时，入口会打开 Releases 页面。

修改首页 3D 场景后，运行 `npm ci` 和 `npm run build`，提交更新后的 `assets/home/showcase.js`。GitHub Pages 直接发布静态文件。

| 信息 | 文档 |
| --- | --- |
| 隐私政策 | [PRIVACY.md](PRIVACY.md) |
| 使用条款 | [TERMS.md](TERMS.md) |
| 权限与数据流 | [PERMISSIONS.md](PERMISSIONS.md) |
| 操作指南 | [GUIDE.md](GUIDE.md) |
| Edge 安装到使用 | [EDGE_START.md](EDGE_START.md) |
| Chrome 手动安装及下载 | [CHROME_START.md](CHROME_START.md) |
| 支持与隐私请求 | [SUPPORT.md](SUPPORT.md) |
| 安全问题报告 | [SECURITY.md](SECURITY.md) |
| 版本更新 | [CHANGELOG.md](CHANGELOG.md) |
| Edge 上架填写清单 | [EDGE_SUBMISSION.md](EDGE_SUBMISSION.md) |

维护者：[SW1109](https://github.com/SW1109)。一般问题可通过本仓库 [Issues](https://github.com/SW1109/quizmate-public-docs/issues) 反馈。

本仓库不提供插件源码、后台源码、题库内容、卡密或接口密钥。公开文档不改变插件及相关服务的代码许可或访问权限。

插件操作手册和 Edge 图文教程说明侧栏设置、卡密兑换、使用方式选择和中断恢复。图片以各文件标注版本为准。Chrome 手动安装 ZIP 通过 [GitHub Releases](https://github.com/SW1109/quizmate-public-docs/releases) 发布。
