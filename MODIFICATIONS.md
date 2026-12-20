# 小明云版本变更记录

丛小明负责小明云版本的品牌改造。上游信息见 [NOTICE](NOTICE)。

重新设计登录页、图标和工作台装饰，更新系统默认名称、语言包、AI 提示、打印抬头、示例组织与发布配置。Web 和小程序目录改为 xiaoming-web 和 xiaoming-mp，服务端保留原有 Java 包、模块标识、数据库、配置项和缓存键以兼容已有安装。替换首页说明与截图，排除本地小程序私有配置。旧版升级前请备份数据库，按实际情况手工更新已设置的系统名、租户及组织名称；初始化脚本仅供新库。

## 已修改或替换的文件

- 在线工作台增加 AI 问数、文本录入、物料整理和运营简报，演示代码与测试位于 `xiaoming-web/demo/`，仅在静态演示构建中加载。

- 增加通用只读工作台，复用网页端页面，使用独立的静态构建配置和演示数据。源文件位于 `xiaoming-web/demo/` 和 `xiaoming-web/vite.demo.config.js`，工作台截图位于 `docs/brand/dashboard.png`。

- `.dockerignore`
- `.github/workflows/ci.yml`
- `.github/workflows/release.yml`
- `.gitignore`
- `README.md`
- `docker/.env.example`
- `docker/backend.Dockerfile`
- `docker/build.sh`
- `docker/docker-compose.yml`
- `docker/web.Dockerfile`
- `docs/development.md`
- `lemon-admin/build.gradle`
- `lemon-admin/src/main/java/com/lemon/erp/XiaomingCloudApplication.java`
- `lemon-admin/src/main/resources/application-dev.yml`
- `lemon-admin/src/main/resources/application.yml`
- `lemon-framework/src/main/java/com/lemon/erp/framework/ai/AiPrefillBuilder.java`
- `lemon-framework/src/main/java/com/lemon/erp/framework/setting/Setting.java`
- `lemon-framework/src/main/resources/i18n/framework.properties`
- `lemon-framework/src/main/resources/i18n/framework_en.properties`
- `lemon-modules/lemon-ai/src/main/resources/i18n/ai.properties`
- `lemon-modules/lemon-ai/src/main/resources/i18n/ai_en.properties`
- `lemon-modules/lemon-system/src/main/java/com/lemon/erp/modules/system/miniapp/MiniappProperties.java`
- `settings.gradle`
- `sql/init.sql`
- `sql/upgrade/20261106_v1.0.0.sql`
- `sql/upgrade/README.md`
- `xiaoming-mp/README.md`
- `xiaoming-mp/index.html`
- `xiaoming-mp/package-lock.json`
- `xiaoming-mp/package.json`
- `xiaoming-mp/src/locales/en-US/common.js`
- `xiaoming-mp/src/locales/index.js`
- `xiaoming-mp/src/locales/zh-CN/common.js`
- `xiaoming-mp/src/manifest.json`
- `xiaoming-mp/src/pages.json`
- `xiaoming-mp/src/pkg-wms/lookup/voice.js`
- `xiaoming-mp/src/static/logo.png`
- `xiaoming-mp/vite.config.js`
- `xiaoming-web/index.html`
- `xiaoming-web/package-lock.json`
- `xiaoming-web/package.json`
- `xiaoming-web/public/favicon.svg`
- `xiaoming-web/src/components/AppLogo.vue`
- `xiaoming-web/src/locales/en-US/ai.js`
- `xiaoming-web/src/locales/en-US/layout.js`
- `xiaoming-web/src/locales/en-US/login.js`
- `xiaoming-web/src/locales/en-US/print.js`
- `xiaoming-web/src/locales/zh-CN/ai.js`
- `xiaoming-web/src/locales/zh-CN/layout.js`
- `xiaoming-web/src/locales/zh-CN/login.js`
- `xiaoming-web/src/locales/zh-CN/print.js`
- `xiaoming-web/src/utils/tree.js`
- `xiaoming-web/src/views/dashboard/index.vue`
- `xiaoming-web/src/views/login/index.vue`
- xiaoming-web/scripts/check-i18n.mjs 和 xiaoming-mp/scripts/check-i18n.mjs 兼容 Windows 路径。
- 更新 `docs/brand/` 下的标志及登录页截图，移除上游架构图片。
- 清空 `xiaoming-mp/project.config.json` 的原项目应用标识。
