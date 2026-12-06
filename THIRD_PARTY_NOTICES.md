# 第三方代码参考

Video Style Kit 的镜头、排版和示例文案由本项目用 TypeScript 实现。首批摄影与雕塑图由项目方提供。[素材来源与校验值](registry/assets.json)

## v4 镜头设计参考

| 上游项目与固定版本 | 许可与借鉴范围 |
| --- | --- |
| [Vincentwei1021/video-shotcraft · `1152363da5c824b32dba6d8a2ef7f935b677e445`](https://github.com/Vincentwei1021/video-shotcraft/tree/1152363da5c824b32dba6d8a2ef7f935b677e445) | Apache-2.0。参考贴面巡航、滑尺快甩慢扫、动态图表、卡片发牌拼装，以及信息停顿、字号和主卡高光裁切准则。 |
| [Remocn/remocn · `63cf48b3adcca25779310166371dfaa75333221c`](https://github.com/Remocn/remocn/tree/63cf48b3adcca25779310166371dfaa75333221c) | MIT。参考占比环分段、中心读数与动态排版的节拍。 |
| [noamdorr/saas-product-demo-video · `c93c00ff44a65eea25ac1bb773a4565c68893ff9`](https://github.com/noamdorr/saas-product-demo-video/tree/c93c00ff44a65eea25ac1bb773a4565c68893ff9) | MIT。参考产品镜头的方向遮罩与逐行揭字。 |
| [RenderComp/free-remotion-templates · `f648980e528defb7594e24c6447055f0540f340b`](https://github.com/RenderComp/free-remotion-templates/tree/f648980e528defb7594e24c6447055f0540f340b) | MIT。参考 SVG 折线描边、坐标轴标签与里程碑的进场时序。 |

## Apache License 2.0 摘录

> You must give any other recipients of the Work or Derivative Works a copy of this License

上述文字摘自第 4(a) 条。第 4 条还规定了修改标记、来源声明及随附 NOTICE 的保留条件。[上游固定版本的完整 Apache-2.0 许可证](https://github.com/Vincentwei1021/video-shotcraft/blob/1152363da5c824b32dba6d8a2ef7f935b677e445/LICENSE)

## v3 镜头设计参考

| 项目与源码版本 | 参考方法 |
| --- | --- |
| [OrenCut · 4aac9b3](https://github.com/OrenFang/orencut/tree/4aac9b38d9ef91e3b2dca42c6ade375f8f343ff8/src/scenes) | 04 的交错视差底片，05 的扇形透视，08 的景深、双层暗角和柱冠顶光，10 的聚光榜单推进。 |
| [FredTalk · 61064de](https://github.com/njrhts2kvv-star/FredTalk/tree/61064de4c3b9ae6fd8e01264d8e7231aafecb2b2/components/projects) | 终端打字与日志节律、玻璃转焦、数字切换与笔划强调。 |
| [Table-VideoSOP · 4968fe4](https://github.com/duoduoler-ops/Table-VideoSOP/tree/4968fe4e33b3bb52f31a3d5cbff0bab570a4eb80/assets/motion/production-core) | `camera.cjs`、`space.cjs`、`motion-kit.cjs` 的同一空间内跟随、交棒和接触反馈。代码适用仓库的 `LICENSE-CODE`。 |
| [OpenFilm · e36b9d0](https://github.com/openfilm/openfilm/tree/e36b9d061973dcb917d2e2cb72bcd46a5372a33b/packages/openfilm) | 由时间驱动模糊参数，组合景深与独立转场图层。 |

## MIT License

Copyright (c) 2026 Remocn

Copyright (c) 2026 Noam Dorr

Copyright (c) 2026 Trimora Inc.

Copyright (c) 2026 oren

Copyright (c) 2026 FredTalk

Copyright (c) 2026 一只桌子

Copyright (c) 2026 OpenFilm contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
