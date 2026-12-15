# 三国志·战略版 配将资料库与对战模拟器 (sg-web)

纯前端静态配将与对战推演工具，基于开源社区台服/简体中文数据整理构建，支持一键部署至 **Cloudflare Pages** 或 **GitHub Pages**。

## 核心功能

- **对战阵容库**：136 套主流/赛季/黑科技阵容配表（132 套支持直接一键载入模拟）。
- **阵容编成**：三列主副将编队面板，支持武将、等级、兵力、0–5 红度、加点倾向、学习战法、兵书、装备特技及「龙舆争衡」推演词条记录。
- **对战模拟**：纯浏览器本地运行 10,510 行战斗引擎，支持固定种子确定性复现、批量胜率/余兵/战损交换比统计，以及逐回合详细战报与各武将伤害/治疗明细。
- **换法对照**：固定相同随机种子序列，仅替换单个战法对比胜平负、双方余兵与逐种子差异。
- **资料图鉴 & 赛季考据**：215 武将图鉴、386 战法图鉴、73 装备特技、军师技、剧本资料、数值公式与校准锚点，支持 `Ctrl + K` 全局跨库检索。

## 本地运行

```bash
npm install
npm run dev       # 本地开发 http://127.0.0.1:5178
npm run build     # 生产构建输出至 dist/
```

更新开源数据并重新繁转简清洗：

```bash
node scripts/build-data.mjs
```

## Cloudflare Pages 部署配置

在 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** 选择本仓库后填写：

- **Framework preset**：`Vite`
- **Build command**：`npm run build`
- **Build output directory**：`dist`
- **Node.js version**（可选环境变量 `NODE_VERSION`）：`20` 或 `22`

## 开源数据致谢

- [easychiu/sgs-pei-jiang](https://github.com/easychiu/sgs-pei-jiang)：台服武将/战法/兵书/缘分/装备数据与 JS 战斗模拟引擎
- [evancho/sgsz-planner](https://github.com/evancho/sgsz-planner)：台服主流阵容模板与剧本规则数据
- [linmulu/sanguodata](https://github.com/linmulu/sanguodata)：简体中文规范名称、武将头像与装备图标

> 非官方社群工具，仅供玩家配将研究与免费交流使用。
