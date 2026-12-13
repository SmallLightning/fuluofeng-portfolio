# 浮落风 · SmallLightning

**版权与使用**　© 2026 浮落风（SmallLightning）及相应权利人。保留所有未明确授予的权利。

欢迎阅读代码、个人试玩和分享原始链接。除平台权限、独立许可和法定例外外，未经相应权利人书面授权，不得转载部署、改编换皮、商业使用或挪作参赛作品。详见[作品集有限使用许可](LICENSE.md)、[梦境修复师专门条款](public/dream/LICENSE.md)和[第三方声明](public/dream/THIRD_PARTY_NOTICES.md)。

Personal viewing and play permitted. No additional rights for redistribution, adaptation, commercial use or contest submissions. See [license](LICENSE.md) for terms and exceptions.

个人静态作品集，包含游戏、交互实验、校园工具和短片。

## 本地预览

在右上角「主题」选择晨曦、翡翠、暮霞、星夜，或按访客设备时间自动切换。自动切换分界为 05:00、09:00、17:00 和 20:00。关闭自动切换恢复默认翡翠，直接选色会固定为所选主题。作品默认使用各自的颜色，开启「作品特效和详情窗跟随网站配色」后使用网站主题色。访客的设置保存在当前浏览器中。

主题切换见 public/cycle.js，项目动效见 public/art.js，外观样式见 public/prism.css 与 public/reader.css。

用浏览器打开 `public/index.html`。也可在仓库根目录运行 `python -m http.server 8080 --bind 127.0.0.1 --directory public` 后访问 http://127.0.0.1:8080/ 。

## 作品

- 《算子破界》V38 试玩，附 V35 录像
- 《梦境修复师》V102 试玩与录像
- 《锦衣听辞》团队作品，三卷探案
- 《一川烟雨》水墨短片，配乐《泛舟》
- 水安智感仿真实验、温大通知簿公开快照、飞往比邻星交互实验、空间智能 Agent 源码入口

## 维护与部署

在 public/projects.js 维护作品信息。public/work.js 负责交互，public/storm.js 负责开场。标志原稿为 public/bolt.svg，标签页使用简化版 public/tiny.svg。主页和介绍在 `public/index.html`，样式在 `public/style.css`。

计划域名为 `fuluofeng.me`。阿里云 ESA Pages 可导入本仓库的 `main` 分支。使用 Node.js 22 执行 npm run build，无需安装依赖。构建脚本检查网页入口并将 public 复制至 dist，构建时会重建 dist。ESA 配置文件 esa.jsonc 指定 ./dist 为静态目录。域名和证书单独配置。

仓库用于个人作品展示。各作品和第三方素材保留原有权利与许可，详见对应目录中的说明。
