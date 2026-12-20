<div align="center">
  <img src="docs/brand/xiaoming.svg" alt="小明云" width="86" height="86" />
  <h1>小明云</h1>
  <p><strong>Xiaoming Cloud · 制造企业管理系统</strong></p>
  <p>小明云版本作者：丛小明</p>
  <p><strong><a href="https://cong565243270-lab.github.io/xiaoming-cloud/#/ai/chat">直接体验 AI 问数 ↗</a></strong></p>
  <p><strong><a href="https://cong565243270-lab.github.io/xiaoming-cloud/">在线体验 ERP 工作台 ↗</a></strong>　免登录 · 只读模式</p>
  <p><a href="#快速启动">快速启动</a> · <a href="docs/development.md">开发说明</a> · <a href="xiaoming-mp/README.md">微信小程序</a> · <a href="sql/upgrade/README.md">数据库升级</a></p>
</div>

小明云面向制造业团队，将客户询价、销售报价、物料准备、工单执行、质量检验、仓储和财务核算放在同一套系统中。支持私有化部署、按岗位配置权限，以及接入企业选定的大模型。

## 在线体验

首页的 **AI 智能助手** 提供四项免登录体验。可使用默认示例，也可修改参数，核对计算结果。

| 入口 | 体验方法 |
| --- | --- |
| [AI 问数](https://cong565243270-lab.github.io/xiaoming-cloud/#/ai/chat) | 问“哪些物料需要补货？”，追问“改成 20 呢？”，查看各物料的缺口。 |
| [智能录入](https://cong565243270-lab.github.io/xiaoming-cloud/#/ai/extract) | 将模拟领用文字提取为草稿，修改数量并检查库存。 |
| [数据整理](https://cong565243270-lab.github.io/xiaoming-cloud/#/ai/cleanse) | 归并同义名称和编码，找出需要人工确认的项目。 |
| [智能报告](https://cong565243270-lab.github.io/xiaoming-cloud/#/ai/report) | 按仓库和库存线生成补货建议及设备运行简报。 |

公开体验使用浏览器本地训练的轻量中文意图分类器（TF-IDF 与多项逻辑回归），结合条件解析和确定性计算，仅覆盖示例场景。录入采用文本识别规则，整理采用示例词典，报告基于台账计算及模板。在线版不调用云端大模型，不处理上传文件，不写入业务系统。模型只使用内置样本训练。运行 `node --test demo/engine.test.js` 可在 `xiaoming-web` 目录验证示例。

[打开工作台](https://cong565243270-lab.github.io/xiaoming-cloud/)，使用左侧菜单浏览购销、仓储、生产、财务和人事模块。手机上点击左上角菜单。可搜索页面、切换主题或调整布局。

体验版复用 ERP 网页端，使用通用的办公物资和设备示例。客户、供应商、订单、报价及人员列表为空。所有查询均在浏览器内完成，不连接业务数据库或 AI 服务。请勿输入真实业务信息。

![小明云 ERP 工作台](docs/brand/dashboard.png)

在 `xiaoming-web` 下执行 `npm ci` 和 `npx vite build --config vite.demo.config.js` 可构建静态体验版。仅发布生成的 `dist-demo` 目录。普通的 `npm run build` 用于完整系统。

## 完整系统

![小明云登录页](docs/brand/login.png)

## 业务功能

| 场景 | 可使用的功能 |
| --- | --- |
| 销售与采购 | 客户档案、商机、销售报价、阶梯价目表、采购询价与订单 |
| 生产与质量 | 物料清单、工艺路线、生产计划、工单、报工、质检与追溯 |
| 仓库与设备 | 批次库存、出入库、调拨、盘点、设备维护与效率分析 |
| 财务与协作 | 成本核算、应收应付、审批流程、岗位权限、经营报表 |
| 智能助手 | 按权限查询业务数据、提取单据草稿、数据整理、经营报告 |

AI 功能需先在 **智能 → AI 设置** 中配置服务、模型和凭据。接入外部服务前请确认可传输的数据范围。行业专用自动核价、个人微信托管和客户自动发单未包含在本版本中。

## 快速启动

为全新测试环境准备 Docker 和 Docker Compose，在项目根目录执行以下命令。

```bash
cd docker
cp .env.example .env
```

Windows PowerShell 可使用 `Copy-Item .env.example .env`。编辑新建的 `.env`，替换数据库与缓存的示例密码以及 JWT 签名密钥。按需修改 `WEB_PORT`。本机试用建议在 Compose 的端口映射前加上 `127.0.0.1:`，只允许本机访问。

```bash
docker compose up -d --build
docker compose ps
```

使用默认端口时，打开 [本机首页](http://localhost/)。首次使用前请查看 [初始化脚本](sql/init.sql) 中的演示账号说明，及时更改默认口令，停用未使用的测试账号并关闭演示账号提示。启用多租户后，新库的初始租户为“小明云”。

**已有数据请先备份。** 初始化脚本包含删表与重建操作，只适用于空数据库。更新已有部署请阅读[升级说明](sql/upgrade/README.md)，核对数据库与卷的名称，保留原有数据、附件、签名和加密密钥。

## 本地开发

服务端使用 Java 17、Spring Boot、Gradle、MySQL 和 Redis。准备好独立开发数据库和连接参数后，在根目录运行 `bash gradlew bootRun`，Windows 可使用 `.\gradlew.bat bootRun`。后端默认监听 8080 端口，接口前缀为 `/api`。

网页端使用 Vue 3、Vite 和 Ant Design Vue。使用 Node.js 22 或更高版本，在另一个终端启动开发服务器。

```bash
cd xiaoming-web
npm ci
npm run dev
```

| 工作 | 命令或入口 |
| --- | --- |
| 后端构建 | 项目根目录运行 `bash gradlew build`，可执行包名为 `xiaoming-cloud.jar` |
| 网页构建 | 在 `xiaoming-web` 下运行 `npm run build` |
| 多语言与枚举检查 | 在 `xiaoming-web` 下运行 `npm run i18n:check` |
| 小程序 | [开发与构建说明](xiaoming-mp/README.md) |
| 主题与标志 | [矢量图标](docs/brand/xiaoming.svg)、[深色页面](docs/brand/dark.png)、[窄屏页面](docs/brand/mobile.png) |

## 授权与来源

本项目为开源项目的二次开发版本，采用 [Apache License 2.0](LICENSE)。小明云品牌及本版本改造由丛小明负责。原项目归属与许可见 [NOTICE](NOTICE)，修改范围见 [MODIFICATIONS.md](MODIFICATIONS.md)。分发时请保留许可、来源与变更说明。

© 2026 丛小明 · 小明云版本新增内容
