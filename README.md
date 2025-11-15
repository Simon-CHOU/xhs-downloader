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
