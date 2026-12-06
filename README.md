# SUPER IP LAB

[打开在线工作台](https://01083704006k-create.github.io/super-ip-lab/) · [直接体验 DIY](https://01083704006k-create.github.io/super-ip-lab/?diy=1)

无需安装或登录。使用公开示例画面，修改仅保存在当前浏览器。

<img src="./public/super-ip-lab.svg" width="84" alt="SUPER IP LAB">

中文视频包装工作台。可搭配标题字效、字体、名片、动态组件和转场，支持四色对比及离线 HTML 预览。

## 本地运行

使用 Node.js 22 和 npm，在项目目录执行

```sh
npm ci
npm run dev
```

打开终端显示的本地网址，点击「蓝哥 DIY · 即时预览」。先选主标题和字体，再试用流光标题。视频暂停后点击视觉组件，可在当前时间添加 4 秒动画。使用 `npm run build` 构建，再用 `npm run preview` 查看。

公开版使用素材库生成的静音沙漠示例，字幕仅作排版演示。真人视频、个人工程和审片记录均未包含。另存 HTML 会嵌入选用的开源字体和动画，下载示例 MP4 只提供背景。8 款本机字体依赖 macOS，其他系统可能使用替代字体。

## 来源与许可

基于 [Video Style Kit Community](https://github.com/skrqwa/video-style-kit-community) 开发，加入 DIY 编辑器、文字包装、组件叠加和同步对比等功能。代码采用 [MIT](LICENSE)，保留[第三方说明](THIRD_PARTY_NOTICES.md)。字体遵循 public/fonts 同名许可文件，素材来源见 registry/assets.json。品牌名称和标志不授予商标权。使用 Remotion 时请另行核对其许可。
