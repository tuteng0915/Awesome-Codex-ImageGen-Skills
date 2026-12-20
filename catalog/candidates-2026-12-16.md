# 待讨论候选 · 2026-12-16

发现时已与 README 的 68 个条目核对。2026-12-17 用户批准全部收录，现已加入中英文 README。以下保留发现时的筛选意见；七个新条目已补齐四张统一输入，共 28 张本仓库生成输出；改编范围与限制见各条目的 run.json，不把作者展示当作本仓库实测。

发现来源：[Codex Visual Skill Radar](https://jeffreylexxx.github.io/codex-visual-skill-radar/)、[FANTASY 作者仓库列表](https://github.com/dacnay816y62-hub?tab=repositories)及 GitHub 检索。第三方目录只作线索，描述以原仓库 README / SKILL.md 为依据，不采用目录的评分作为质量结论。

| 项目 | 与现有内容的区别 | 作者示例 / 核查入口 | 建议 |
| --- | --- | --- | --- |
| [Ink Wash Poster](https://github.com/TwentyfiveBTea/ink-wash-poster) | 现代编辑构图、水墨渗化、纸色选择与大量留白；支持照片转译 | README 中有山景原图与转绘对照；SKILL.md 明确默认内置生成 | 优先讨论；mountain-lake 最适合先试 |
| [FANTASY 奇奇怪怪](https://github.com/dacnay816y62-hub/fantasy-qiqiguaiguai-skill) | 从生活碎片找幽默角度，再选人像、杂物拼贴或全图压字模板，不只是画面风格 | README 与 examples/；根目录有 MIT，附带素材仍需分别确认 | 优先讨论；猫狗互动与 cafe 可检验叙事能力 |
| [Fantasy 生命感人像摄影](https://github.com/dacnay816y62-hub/fantasy-life-force-portrait-photography) | 保留人物与事件，重组光线、景深和镜头关系；另有原创样片模式 | README 有天台、咖啡馆、书店 before/after | 优先讨论；双人物 fixture 检查身份、年龄和手部；附带参考图权利待核 |
| [Window Scenery](https://github.com/dacnay816y62-hub/window-scenery-skill) | 以交通工具窗框组织旅行摄影，地点标可由脚本后置 | README 有城市、船、飞机、火车、缆车与沙漠六例 | 风格有区分度；需从 fixture 提取场景后重构机位，标注为改编任务；许可待核 |
| [Travel Agents](https://github.com/wallyz-ai/travel-agents) | 具有连续旅行状态的水彩明信片，固定小旅行者与地点日期 | README、style-samples/ 和 travel-agents/SKILL.md | 更适合系列案例；单张统一输入不体现完整能力；许可待核 |
| [Photo to Minimal Form Poster](https://github.com/SARSfang/photo-to-minimal-form-poster) | 上半摄影记录、下半可辨识轮廓抽象、系列约束 | README、assets/、SKILL.md；根目录标 MIT | 与 Photo Abstract Editorial 重叠较多，优先级较低；先核对独立贡献与来源 |
| [Codex PPT Skill](https://github.com/ningzimu/codex-ppt-skill) | 从文章到大纲、样张、逐页图片、最终 PPTX 的完整流程 | README、文档站和 issue #34 作者/用户案例；明确内置生图优先 | 演示类别候选；原生结果是图片页，不能宣传为可编辑元素；许可待核 |

## 当前模型与比较边界

- 当前会话的内置 imagegen 接口不接受 model 参数，也没有公开返回底层型号的字段，不能指定回退到 ImageGen 2，也不能据此证明是 ImageGen 3。
- [GPT Image 2 官方模型页](https://developers.openai.com/api/docs/models/gpt-image-2)仍列出 gpt-image-2 与 2026-04-21 快照，标为 Deprecated；不等于所有账户均可成功调用。
- [官方模型目录](https://developers.openai.com/api/docs/models/all)当前列出 GPT Image 2.6 等型号；[API 图片生成文档](https://developers.openai.com/api/docs/guides/image-generation)支持显式选择 API 模型。API 路径需要独立配置与费用，本轮未调用。
- 尚未生成新旧对照，因此没有“差别不大”的实测结论。可以用现有照片转译、含文字海报、双人物三类历史案例，保持输入与提示词一致重跑；记录当前内置工具、运行日期、Skill revision 和底层型号未披露。历史结果的型号若无记录，也不得补猜。
- 新旧效果不必逐像素一致；重点判断身份/数量/空间关系、风格约束、文字与布局、是否需要修改 Skill。通过后再扩展新样例，保留旧结果。
