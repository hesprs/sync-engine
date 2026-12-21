# File Tree Component

The file tree modules in `packages/plugin/src/components/file-tree/` convert task paths into a compact visible tree and handle task selection. The sync overview uses them in two places: `ConfirmBody` renders a selectable task tree for confirmation, and `ResultTree` renders a separate result tree of executed tasks.

## How It Works

Rows are indented by folder depth. Task rows render a checkbox, a task icon with a tooltip of the translated task name, and the compressed path. Folder rows without a task render a dot marker and a folder icon and cannot be selected. Move tasks also show the old path after a left arrow icon, with the old key split on `/`.

Path compaction follows one universal rule:

- If a folder has only one child in the task list and is not itself in the task list, the child and folder combine into one entry shown as `<parent-basename> / <child-basename>`. The rule applies to each adjacent pair of segments, so continuous nesting chains join until the shallowest common parent.

Selection rules:

- Deselecting a delete task deselects ancestor delete-folder tasks; selecting a delete-folder task selects descendant delete tasks.
- Deselecting a folder creation task deselects descendant creation tasks; selecting a creation task selects ancestor creation-folder tasks.
- These rules cascade through all task ancestors and descendants.
- `Move` tasks follow creation-selection rules.
- A move task is presented as a folder creation whenever any descendant move task is deselected; conversion is derived from current selection.

Behavior: selection only, no collapsing or expansion.

Select all:

- This row appears above the task nodes when the task list has more than one task node. It uses the same row style, a checkbox, the `folders` icon, the `selectAll` label, and the `(N selected)` count from `xSelected`.
- The checkbox shows indeterminate when some tasks are selected and checked when all are selected.
- Clicking selects every task node when none is selected and deselects every task node when any is selected.

## Result Tree

`ResultTree` builds the same compacted tree from stored task ids (`name~key`) instead of live task objects. It has no checkboxes. Each task row shows a result badge: a spinner while the task runs, then succeeded, failed, or cancelled. Failed tasks show their error message below the row. Non-task folder rows show a folder icon.

## Implementation

1. Pre-processing:

`createFileTreeData` builds a prefix tree from task paths, then recursively compacts single-child folders. The flattened visible tree stores task ancestor and descendant links for selection cascades.

2. Rendering and selection:

The compacted tree is flattened into a 1D array and nodes are stored in a `Record`. Selection lives in a Solid store; task conversions are derived from that selection. `ConfirmBody` maps over the flat array and applies padding-left from the `depth` field.

3. Result tree:

`createResultTreeData` builds the compacted tree from task id strings, and `ResultTree` maps its flat output.
