# 事件

Sync Engine 使用带类型的事件系统。`Context` 提供订阅用的 `on` 和发布用的 `dispatch`。

## `On` 与 `Dispatch`

```ts
type On<O extends Record<string, unknown>> = <K extends keyof O>(
  key: K,
  callback: (payload: O[K]) => void,
) => () => void;

type Dispatch<O extends Record<string, unknown>> = <K extends keyof O>(
  ...[key, payload]: O[K] extends undefined ? [K] : undefined extends O[K] ? [K, O[K]?] : [K, O[K]]
) => void;
```

`on` 返回清理回调。`dispatch` 在载荷类型包含 `undefined` 时使参数可选：不带第二个参数调用 `ctx.dispatch('syncCanceled')` 即可。

```ts
import type { Dispatch, Events, On } from '@hesprs/sync-engine-sdk';

const on: On<Events> = ctx.on;
const dispatch: Dispatch<Events> = ctx.dispatch;

const unsubscribe = on('syncTerminated', ({ outcome }) => {
  if (outcome instanceof Error) console.error(outcome);
});

dispatch('logGeneral', 'Example module started.');
dispatch('syncCanceled');

unsubscribe();
```

`On<O>` 和 `Dispatch<O>` 是泛型函数类型，允许自定义事件表。在普通模块代码中，使用 `ctx.on<Events>` 和 `ctx.dispatch<Events>`；类型推断会给出有效的事件键和载荷。

## `Events` 表

`Events` 是由所有内部模块贡献的合并事件表。每个事件键及其载荷类型：

| 事件 | 载荷 |
| --- | --- |
| `logSync` | `string` 同步日志消息 |
| `logGeneral` | `string` 一般日志消息 |
| `errorSync` | `Error` 同步错误 |
| `errorGeneral` | `Error` 一般错误 |
| `settingsLoaded` | `Settings`：持久化设置加载并校验后触发，包括启动时和 `data.json` 被外部修改时 |
| `pluginInitialized` | `{ plugin: Plugin; isUpdated: boolean }`：每次加载在所有启用模块加载完成后触发一次；`isUpdated` 为 true 表示自上次运行以来插件已更新 |
| `moduleLoaded` | `AugmentedModuleMeta` 模块元数据 |
| `moduleUnloaded` | `string` 模块名称 |
| `syncStarted` | `{ id: string; isCancelled: Ref<boolean>; trigger: string }` |
| `syncInitialized` | `Infras & { match: (path: string) => GlobMatchResult; id: string }`：本次运行的文件系统、记录存储、编译好的匹配器和运行 id |
| `planningProgress` | `{ id: string; progress: Progress }` |
| `planningCompleted` | `{ id: string; tasks: Array<Task>; confirm: boolean }` |
| `executionStarted` | `{ id: string; tasks: Array<Task> }` |
| `executionProgress` | `{ id: string; result: TaskResult }` |
| `syncTerminated` | `{ id: string; outcome: SyncOutcome }` |
| `syncCanceled` | `undefined`（无载荷） |
| `tasksConfirmed` | `{ selected: Array<Task>; deselected: Array<Task> }` 或 `'cancelled'` |

::: tip

`syncStarted.isCancelled` 是 SynthKernel 的 `Ref<boolean>`：像 `isCancelled()` 这样调用即可读取，或用 `isCancelled.subscribe(...)` 订阅。

:::

## 同步生命周期事件

`syncStarted` 在文件系统栈存在之前触发，并携带运行 `id`。`syncInitialized` 在每次运行的基础设施初始化之后、遍历之前触发一次，是发布同步实际的 `localFs`、`remoteFs` 和 `record` 的唯一位置。它的 `Infras` 形状是 `{ localFs: Fs; remoteFs: Fs; record: RecordStore }`，与[远端列表器](./sync#远端列表器)一起记录在案；`match` 是编译好的[同步策略匹配器](../usage/settings#同步策略规则)。

`planningProgress` 报告规划期间的遍历进度。`planningCompleted` 在任务计划生成后触发；它的 `confirm` 标志告诉监听方本次运行正停在 `awaitingConfirmation` 阶段等待确认。`executionStarted` 携带要执行的任务。`executionProgress` 为每个任务报告一个[任务结果](./sync#任务结果)，`syncTerminated` 为运行 `id` 触发一次，携带最终的[同步结果](./sync#同步结果)。

`packages/plugin/src/sync/execute.ts` 中的触发器包装器持有一个局部事件总线，用于 `PlanningInternalEvents` 和 `ExecutionInternalEvents`。它把规划初始化、遍历进度、执行开始、任务结果和最终结果连同运行 `id` 转发到这个全局事件表；`planningCompleted` 和 `syncTerminated` 由它自己发布。

## 内部同步事件

规划与执行步骤使用各自独立的两个带类型事件表，它们从 SDK 导出，不属于 `Events`；内置触发器包装器会为一次运行把它们转换到全局事件。

`PlanningInternalEvents` 包含 `planningInitialized`（`Infras & { match: (path: string) => GlobMatchResult }`）、`remoteWalkProgress`（`Progress`）和 `planningOutcome`（`PlanningOutcome`）。

`ExecutionInternalEvents` 包含 `executionStarted`（`Array<Task>`）、`taskResult`（`TaskResult`）和 `executionOutcome`（`ExecutionOutcome`）。
