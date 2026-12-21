# 核心同步流程

核心同步流程由 `packages/plugin/src/modules/Sync.ts` 中的 `Sync` 实现。它按同步策略给本地和远端状态分桶，把每个桶与持久的记录存储比较，创建任务计划，并针对[文件系统抽象](./file-system)执行计划。触发器条目通过 `packages/plugin/src/sync/execute.ts` 中的小型包装器调用它的两半，`SyncView` 为同步概览记录每次运行。

## 同步触发器

调度器接收来自手动控制、[实时同步](../usage/settings#实时同步)、[焦点同步](../usage/settings#焦点同步)、[启动同步](../usage/settings#启动同步)和[定时同步](../usage/settings#定时同步)的请求。触发器名称是 `manual`、`nonInteractiveManual`、`realtime`、`focus`、`startup` 和 `interval`。

每个触发器名称有一个已注册条目，带优先级、执行函数、自动标志和显示名称。待处理请求等待引擎不再忙碌，然后冲刷成一次同步。调度器把批次的触发器名称归约到优先级最高的条目，没有匹配条目时抛出错误。它创建运行 `id` 和取消 `Ref`，发布 `syncStarted`，调用条目的 `execute(id, isCancelled)`，并让批次中的每个请求以返回的结果 resolve。启用[离线时避免自动同步](../usage/settings#离线时避免自动同步)且设备没有网络连接时，`automatic: true` 的条目会因离线被跳过。显示名称用于在同步概览中标注这次运行。

内置条目由 Bootstrap 注册：`realtime`（优先级 1000，自动）换入快速远端列表器，当[实时同步快速模式](../usage/settings#实时同步快速模式)启用且缓存有条目时，复用缓存的 `remoteContext20000` 状态，跳过新的远端遍历；`interval`（2000）、`focus`（3000）、`startup`（4000）和 `realtime` 在[自动同步时确认删除](../usage/settings#自动同步时确认删除)启用时请求本地删除确认；`nonInteractiveManual`（4990）不请求确认，供非交互式同步命令使用；`manual`（5000）会打开同步概览，并在[手动同步时确认操作](../usage/settings#手动同步时确认操作)启用时请求任务确认。

`sync/execute.ts` 中的内置执行函数调用 `planSync`，按需请求确认，然后调用 `executeTasks`。它还把规划和执行事件连同运行 id 转发到全局事件总线。

实时事件在调度请求之前先做防抖和过滤。同步执行期间发生的变更会被忽略。重命名在其旧路径或新路径任一处于范围内时调度请求；规则配置见[同步策略规则](../usage/settings#同步策略规则)。

## 取消

调度器为每次运行创建一个取消 `Ref`。同步概览中的停止按钮、确认过程中的取消操作和插件清理都会发布 `syncCanceled`，把当前运行的引用设为 true。规划在基础设施初始化后检查该引用。触发器包装器在规划后和执行后检查它；确认时取消会让运行以 `cancelled` 结束。取消后抛出的任务错误会报告为 `cancelled` 而不是失败。[取消包装器](./file-system-wrappers#取消包装器)和[取消请求中间件](./request-middleware#取消中间件)在文件系统和请求层强制执行它。

取消不回滚已完成的操作。执行会等待任务 promise settle 之后才报告 `cancelled`。

## 遍历与策略匹配

基础设施初始化之后，规划步骤通过触发器包装器发布 `syncInitialized`，附带运行 `id`、本次运行的 `Infras` 和编译好的匹配器。

流程只编译一次配置的策略规则，然后并发开始本地和远端发现。本地遍历用匹配器调用 `localFs.list('/')`。完整远端遍历接收一个 reporter，转发进度并对每个上报路径应用匹配器。

默认远端列表器执行完整遍历。如果远端根目录不存在，它重建根目录、清除该本地 / 远端配对的记录并返回空列表。

匹配器把每个路径解析为一个策略名称加一个 `advance` 标志。对文件，策略单独决定归属。对文件夹，`advance` 控制遍历：被同步的文件夹会被遍历，其后代继承它的策略，除非后面的兜底 `none` 规则遮蔽了它；自身不被同步、但可能包含后续规则匹配内容的文件夹会作为探针被遍历。reporter 把这些结果映射为后端 `list()` 的 `include`、`exclude` 或 `advance`。规则语法与优先级记录在[同步策略规则](../usage/settings#同步策略规则)。

发现之后，超过配置的[最大文件大小](../usage/settings#最大文件大小)的条目被移除。不含任何被同步后代的探针文件夹被剪除；含有的则保留在保留策略 `none` 之下。剩余状态被组织为按策略分桶的结构：本地和远端状态用 `Record<string, StatsMap>`，记录用 `Record<string, RecordStatsMap>`。

## 决策器

规划由策略驱动。`decideTasks` 遍历按策略划分的映射，为每个策略名称查找已注册的决策器，策略没有决策器时以 `syncStrategyNotInstalled` 错误失败。每个决策器只接收自己的桶：`localStats`、`remoteStats`、`records` 和一个 `taskFactory`，它的任务被串联进本次运行的任务计划。保留策略 `none` 有内置的 pholder 决策器，只创建缺失的祖先文件夹，让位于未同步祖先之下的被同步后代能在两侧传输。

内置策略由 Bootstrap 注册，并可在[同步策略](../usage/settings#同步策略)规则中选择：

**双向同步策略**：

对文件，它把当前状态与记录的本地和远端 UID 比较。根据哪一侧存在、哪一侧变更，创建上传、下载、本地删除、远端删除、记录或冲突任务。两侧都存在但没有记录时，大小相等的文件只创建记录；大小不等的成为冲突。两侧都缺失的条目产生记录删除任务。

文件夹产生目录创建、删除或记录任务。本地 / 远端的文件-文件夹错配在可以判定时替换变更的一侧；无法判定的错配使规划失败。

**镜像本地 / 镜像远程同步策略**：

这两个决策器让一侧成为权威。它们复制权威侧的文件、创建权威侧的文件夹、删除只存在于另一侧的条目，并替换文件-文件夹错配。匹配的记录避免冗余的文件传输。键和大小都匹配但没有记录的文件会获得记录；其他没有记录的文件从权威侧复制。

## 移动检测

除非运行禁用了它，移动检测在决策器之后运行。它把同一侧的一个删除任务与一个创建任务配对（记录的 / 当前的文件 UID 匹配），然后把这对替换为 `moveLocal` 或 `moveRemote`。

它反复寻找文件夹的删除 / 创建对。只有每个相关子项都有兼容的移动、进入同一目的地且保留基名时，文件夹对才会被转换。没有记录身份的新文件、不完整的子计划和不明确的目的地保持为普通的删除 / 创建操作。

## 规划与执行

`Sync.planSync` 返回 `PlanningOutcome`：有可展示任务时返回任务数组，没有时返回 `noop`，请求了取消时返回 `cancelled`，规划失败时返回 `Error`。添加记录和删除记录的任务不可展示：规划器在规划期间立即启动它们，只返回其余任务。触发器包装器随后发布带 `confirm` 的 `planningCompleted`。

`Sync.executeTasks` 对计划的任务排序，并通过任务中间件层并发执行它们。它通过内部 `taskResult` 事件报告每个任务，并以 `completed`、`cancelled` 或携带失败任务数的 `Error` resolve。触发器包装器把这些内部事件映射到全局的 `syncInitialized`、`planningProgress`、`executionStarted`、`executionProgress` 和 `syncTerminated` 事件。

## 确认

触发器条目启用确认时，运行在规划之后、执行之前请求确认。`manual` 在[手动同步时确认操作](../usage/settings#手动同步时确认操作)启用时使用 `confirm: true`，并传入 `openOverview: true`。`realtime`、`interval`、`focus` 和 `startup` 在[自动同步时确认删除](../usage/settings#自动同步时确认删除)启用时使用 `confirm: 'deletion'`；只有计划包含 `removeLocal` 任务时这个闸门才打开。

同步概览用[文件树](./file-tree)确认列表显示这次运行的待处理操作。列表包含所有可展示任务，不只是 `removeLocal` 任务。添加记录和删除记录的任务因为已经在规划期间运行而被省略。确认会发布带选中和未选中任务的 `tasksConfirmed`；只执行选中的任务，未选中的任务被跳过。取消发布 `'cancelled'`，本次运行以 `cancelled` 结束，不执行计划。

同步概览是唯一的确认界面。手动同步会自动打开它。启用确认的自动触发器不会自动打开它，除非用户手动打开，状态栏、侧边栏和移动端操作图标会显示等待确认的状态。

## 同步概览

`packages/plugin/src/modules/SyncView.ts` 中的 `SyncView` 持有右侧边栏中类型为 `sync-overview` 的 Obsidian 条目视图。它的 Solid store 按运行 id 保存最多 100 次运行，最新在前。每个条目记录触发器名称、开始和结束时间、结果、计划任务以及每个任务的结果。

视图跟随运行事件：`syncStarted` 创建条目，`planningCompleted` 和 `executionStarted` 保存任务，`executionProgress` 把每个任务替换为它的 `TaskResult`，`syncTerminated` 设置结果并把未完成的任务标记为 `cancelled`。最新一次运行仍在进行时，它的条目显示当前阶段和规划或执行进度条。状态栏图标、侧边栏图标、移动端顶栏操作以及 **打开同步概览** 命令会打开或显示视图；手动同步会自动打开它。

处于 `awaitingConfirmation` 阶段的条目在确认文件树中显示任务，视图头部提供全选和确认 / 取消控件。其他条目在结果树中显示任务，附带每个任务的状态图标和错误消息。历史记录保存在内存中，刷新后不会保留。

## 冲突解决器

冲突任务把 `key`、本地和远端文件状态、两个文件系统和记录存储传给所选的解决器。解决器由模块注册，按[冲突解决策略](../usage/settings#冲突解决策略)选择。内置策略及其面向用户的行为记录在该页。
