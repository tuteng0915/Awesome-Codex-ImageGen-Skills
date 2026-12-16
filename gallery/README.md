# Gallery / GitHub Pages

面向人的视觉目录和面向 Agent 的 JSON 共用中英文 README 数据，不复制维护条目。

```sh
python3 scripts/build_gallery.py
python3 -m http.server 8000 --directory _site
```

构建需要 Python 3 与 ImageMagick。打开 http://localhost:8000 。搜索、八分类、中英文切换、详情与高清样例链接均无需第三方 JavaScript 依赖。卡片显示所选输入的一张作品，统一裁切预览；详情页保留整图比例。构建产生最长边 640px、quality 82 的 WebP 缩略图并延迟加载，高清图片链接到仓库，避免部署 689 MB 原图。无统一输入预览的项目仍可被搜索、阅读和跳转，并明确标为待补充。

每页 12 项，提供页码、前后页、详情前后项和方向键导航。搜索按名称、作者优先，再查描述和输入输出；支持中英同义词、多个词组合与快捷关键词，不再搜索 JSON 字段名。搜索、分类、输入、页码、语言与排序保留在 URL 中。无搜索时优先展示带样例的条目。

`catalog/gallery.json` 是机器入口，包含稳定 id、来源、双语描述与六项属性、分类、样例变体和图片路径。README 是当前编辑入口，JSON 由构建脚本生成；修改 README 后重新构建并提交 JSON。

GitHub Pages 工作流部署 `_site/`，使用相对资源路径兼容项目站点。发布时在仓库 Settings → Pages → Build and deployment 选择 GitHub Actions。当前仅准备配置，尚未发布或确认远程 Pages 设置。

## Shared model for a future game gallery

游戏目录可以沿用以下关系，而不要求每个项目都生成同样的结果：

- **Project:** id、名称、作者、来源、引擎、输入输出、依赖、许可、双语介绍。
- **Example:** project_id、试玩/视频/源码/截图入口、上游来源、版本、收集日期、验证状态。
- **Resource:** 资源类型、格式、引擎兼容性、许可、署名要求、费用条件。
- **Pairing:** 项目与案例/资源的关联、搭配理由、前提条件，以及推荐或实测状态。

作者案例、编辑推荐搭配和本仓库运行结果分别标注。来源代码许可、素材许可和生成作品权利分别记录。缺失项标为 unknown，不把资源可访问当作已验证兼容。第一版游戏仓库先补齐数据，再据此讨论分类与搭配，不急于批量跑游戏。
