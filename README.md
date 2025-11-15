# XHS Downloader

## PRD

我想在小红书详情页的按钮区域（interact-container） 新增一个下载按钮图标。
我点击下载图标，就下载当前这一个小红书投稿的所有图片和视频（视频可能是动态图片附带的mov或者mp4）。
我想通过一个chrome extension和 mozilla firefox extension来实现这一点。
同时有功能完全一样的  Tempermonkey和 GreasyMoney 兼容的js脚本，来满足更传统的开发者的使用习惯。

## Descripion

当前目录下，我已经手工完成了我想要的下载，说明如下：

### input
/input/weblink.md  当前小红书投稿详情网页的URL
/input/webview.png  当前小红书投稿详情网页的截图
/input/websourcecode.html 当前小红书投稿详情网页的源码，通过 SingleFile Extension 生成。


/input/interesting_zone.html 当前投稿的其中一张图片的HTML代码，我想要下载的图片，就应该在这些HTML代码中。


/input/buttons.html 当前小红书投稿详情网页的 交互按钮区域的HTML代码，我想要添加的下载按钮，就应该在这些按钮旁边。
/input/buttons.png 前小红书投稿详情网页的 交互按钮区域的截图

### output
/output 目录下都是我手工下载的对于小红书投稿详情页的图片和视频。

本项目要创建的的extension或者js脚本，就是要一件下载，从网页上获的 output 这些文件。

附录：
1、这个项目是我浏览小红书的增强工具，所以不用考虑登录态或者CSRF。我永远是真人登录后，再使用工具一键下载。
2、本项目是只读的，即不会额外爬取、发送或者破坏小红书网站原有的数据，故不存在“破坏计算机信息系统”的风险。


## HOW TO 

结果概述

- 已实现跨 Chrome/Firefox 的 MV3 扩展，在小红书详情页的 interact-container 区域新增“下载”按钮，点击后批量下载当前投稿的所有图片与视频。
- 同步提供 Tampermonkey/GreasyMonkey 用户脚本，功能与扩展一致，满足传统脚本用户习惯。
- 支持自动解析页面中的 <img> 、 <video> 、CSS 背景图、脚本内嵌 URL，并对 xhscdn.com / xiaohongshu.com 域名资源去重过滤与文件名规范化。
如何使用（Chrome）

- 打开 chrome://extensions ，开启“开发者模式”。
- 点击“加载已解压的扩展程序”，选择项目目录下的 extension 。
- 访问小红书详情页，按钮会自动注入在互动按钮区（靠近点赞/收藏/评论/分享处），点击“下载”即可。
如何使用（Firefox）

- 打开 about:debugging#/runtime/this-firefox 。
- 点击“临时加载附加组件”，选择 extension/manifest.json 。
- 打开小红书详情页，点击注入的“下载”按钮即可。
- 已设置 browser_specific_settings.gecko 以兼容 Firefox MV3 要求。
如何使用（Tampermonkey/GreasyMonkey）

- 安装 Tampermonkey 或 Greasemonkey。
- 新建脚本，拷贝项目中的 userscript/xhs-downloader.user.js 全部内容保存。
- 打开小红书详情页，按钮将自动出现，点击执行批量下载（通过 GM_download ）。
实现要点

- 按钮注入与检测
  - 通过 MutationObserver 监听 SPA 动态渲染，待 .interact-container 出现后注入按钮。
  - 参考位置： extension/content.js:1-12 与 extension/content.js:116-128 。
- URL采集与过滤
  - 采集源： <img> 、 <video> （含 source 与 currentSrc ）、CSS background-image 、页面脚本文本中的直链。
  - 过滤规则：域名限 xiaohongshu.com / xhscdn.com ，只保留图片/视频扩展，特殊匹配 webp_数字 。
  - 参考位置： extension/content.js:43-59 、 extension/content.js:61-76 、 extension/content.js:78-88 、 extension/content.js:90-104 、 extension/content.js:106-114 。
- 下载触发与文件名推断
  - 内容脚本将 URL 列表发送给后台 Service Worker，后台执行 HEAD 请求解析 Content-Type ，推断扩展名，调用浏览器下载 API。
  - 参考位置： extension/sw.js:36-42 、 extension/sw.js:1-11 、 extension/sw.js:13-23 、 extension/sw.js:25-34 、 extension/sw.js:44-55 。
- 浏览器兼容
  - 消息与下载 API 通过 chrome / browser 兼容写法处理。
  - 参考位置： extension/content.js:121-125 、 extension/sw.js:44-55 。
- 权限与主机匹配
  - 下载与存储权限： downloads 、 storage 。
  - 主机权限： https://www.xiaohongshu.com/* 、 https://*.xhscdn.com/* 、 http://*.xhscdn.com/* 。
  - 参考位置： extension/manifest.json:1-31 。
代码位置

- 扩展清单： extension/manifest.json
- 内容脚本： extension/content.js
- 后台 Service Worker： extension/sw.js
- 用户脚本： userscript/xhs-downloader.user.js
验证建议

- 打开你提供的示例链接或任意详情页，观察互动区出现“下载”按钮。
- 点击后查看浏览器下载列表，应出现对应图片 .webp/.jpg/.png 或视频 .mp4/.mov 文件。
- 对包含“动态图片/Live Photo”的帖子，视频可能以 blob: URL 播放；脚本会尝试在脚本文本中抓取真实直链。如果真实直链未嵌入页面脚本文本，可能无法获取视频直链。
边界与注意

- blob: 视频：若真实视频直链未出现在页面脚本文本中，仅靠 DOM 无法反解，下载可能失败；图片解析不受影响。
- CORS/HEAD：部分 CDN 可能不允许跨域 HEAD 检测 Content-Type ，此时会使用基于 URL 的扩展名猜测逻辑，已覆盖 webp_数字 特例。
- 仅读取下载，不执行写入、小红书侧无状态改动，符合只读增强工具定位。
下一步可选增强

- 网络请求监听补强视频直链提取（若站点允许）：通过监听 fetch / XMLHttpRequest 或 webRequest （需额外权限）记录真实媒体 URL。
- 目录组织与批量命名：基于帖子 ID 或标题自动归档到子目录（不同浏览器对下载目录 API 支持差异较大，需要兼容策略）。
- UI 细节：按钮样式与站点主题色进一步对齐，支持下载进度提示与失败重试。
如果你希望我继续完善视频直链的捕获策略（例如引入网络请求监听或适配特定的页面数据结构），我可以直接补充实现。