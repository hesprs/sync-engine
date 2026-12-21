# CLI 命令模块

本模块通过 Obsidian CLI API 为 Obsidian CLI 注册命令，让你可以从终端管理模块、密钥和同步运行。

要运行以下命令，**首先确保有一个 Obsidian Electron 实例正在运行**，然后用 `obsidian <命令> <参数>(=<值>)` 的形式执行，例如：

- `obsidian keychain:list`
- `obsidian sync-engine dry-run`
- `obsidian sync-engine:install-module id=cli-commands enable`

在终端输入 `obsidian help` 了解更多 Obsidian CLI 用法。

## 密钥链

| 命令              | 参数          | 说明                              |
| ----------------- | ------------- | --------------------------------- |
| `keychain:list`   | none          | 列出 Obsidian 密钥链中的密钥 ID。 |
| `keychain:set`    | `id`、`value` | 在 Obsidian 密钥链中设置密钥。    |
| `keychain:delete` | `id`          | 从 Obsidian 密钥链删除密钥。      |

## 模块管理

| 命令 | 参数 | 说明 |
| --- | --- | --- |
| `sync-engine:install-module` | `id`、`enable?`、`source?` | 从配置的源安装或更新模块。传 `enable` 可在安装后启用。 |
| `sync-engine:uninstall-module` | `id` | 卸载模块。 |
| `sync-engine:enable-module` | `id` | 启用已安装的模块。 |
| `sync-engine:disable-module` | `id` | 禁用已启用的模块。 |
| `sync-engine:reload-module` | `id` | 重载模块。 |
| `sync-engine:list-modules` | `online?` | 列出本地已安装的模块；传 `online` 可列出从源发现的在线模块。 |
| `sync-engine:edit-module` | `id`、`name?`、`version?`、`description?`、`enable?`、`icon?`、`integrity-verification?`、`readme?`、`source?` | 编辑模块元数据。省略的字段保持当前值。 |

## 模块源

| 命令 | 参数 | 说明 |
| --- | --- | --- |
| `sync-engine:list-sources` | none | 列出配置的模块源及其公钥。 |
| `sync-engine:add-source` | `public-key`、`url` | 添加模块源。公钥必须是无压缩的 base64 ECDSA P-256 公钥。 |
| `sync-engine:delete-source` | `url` | 按 URL 删除模块源。 |

## 同步操作

| 命令               | 参数       | 说明                                                          |
| ------------------ | ---------- | ------------------------------------------------------------- |
| `sync-engine`      | `dry-run?` | 启动一次同步。传 `dry-run` 时返回计划的任务，不进入执行阶段。 |
| `sync-engine:logs` | none       | 将 Sync Engine 日志打印到终端。                               |
