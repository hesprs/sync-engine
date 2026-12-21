import { isFolder } from '@repo/shared/path';
import type { TaskNames } from '@/sync';

export type ResultTreeNode = { compressedLabel: string; depth: number; taskId?: string };

export type ResultTreeData = {
	nodes: Record<string, ResultTreeNode>;
	orderedNodeIds: Array<string>;
};

type InternalNode = { childIds: Array<string>; label: string; taskId?: string };

export function parseTaskId(taskId: string) {
	const separator = taskId.indexOf('~');
	return { key: taskId.slice(separator + 1), name: taskId.slice(0, separator) as TaskNames };
}

function isFolderTask(name: TaskNames, key: string) {
	if (name === 'createLocalDir' || name === 'createRemoteDir') return true;
	if (
		name === 'removeLocal' ||
		name === 'removeRemote' ||
		name === 'moveLocal' ||
		name === 'moveRemote'
	)
		return isFolder(key);
	return false;
}

function isFolderNode(node: InternalNode) {
	if (node.taskId === undefined) return true;
	const { key, name } = parseTaskId(node.taskId);
	return isFolderTask(name, key);
}

function resolveVisibleEndpoint(
	nodes: Record<string, InternalNode>,
	startNodeId: string,
): { compressedLabel: string; nodeId: string } {
	let currentId = startNodeId;
	let current = nodes[currentId];
	const segments = [current.label];
	while (current.taskId === undefined && current.childIds.length === 1) {
		currentId = current.childIds[0];
		current = nodes[currentId];
		segments.push(current.label);
	}
	return { compressedLabel: segments.join(' / '), nodeId: currentId };
}

function getVisibleChildren(
	nodes: Record<string, InternalNode>,
	nodeId: string,
): Array<{ compressedLabel: string; nodeId: string }> {
	const children = nodes[nodeId].childIds.map((childId) =>
		resolveVisibleEndpoint(nodes, childId),
	);
	children.sort((left, right) => {
		const leftIsFolder = isFolderNode(nodes[left.nodeId]);
		const rightIsFolder = isFolderNode(nodes[right.nodeId]);
		if (leftIsFolder !== rightIsFolder) return leftIsFolder ? -1 : 1;
		return left.compressedLabel.localeCompare(right.compressedLabel);
	});
	return children;
}

function buildVisibleTree({
	nodes,
	orderedNodeIds,
	depth,
	endpoint,
	visibleNodes,
}: {
	nodes: Record<string, InternalNode>;
	orderedNodeIds: Array<string>;
	depth: number;
	endpoint: { compressedLabel: string; nodeId: string };
	visibleNodes: Record<string, ResultTreeNode>;
}) {
	const { compressedLabel, nodeId } = endpoint;
	visibleNodes[nodeId] = { compressedLabel, depth, taskId: nodes[nodeId].taskId };
	orderedNodeIds.push(nodeId);
	for (const child of getVisibleChildren(nodes, nodeId))
		buildVisibleTree({
			depth: depth + 1,
			endpoint: child,
			nodes,
			orderedNodeIds,
			visibleNodes,
		});
}

export default function createResultTreeData(taskIds: Array<string>): ResultTreeData {
	const rootId = '';
	const nodes: Record<string, InternalNode> = { [rootId]: { childIds: [], label: '' } };

	for (const taskId of taskIds) {
		const { key } = parseTaskId(taskId);
		const segments = key.split('/').filter(Boolean);
		let parentId = rootId;
		let currentPath = '';
		for (const [index, segment] of segments.entries()) {
			currentPath = currentPath ? `${currentPath}/${segment}` : segment;
			let node = nodes[currentPath];
			if (!node) {
				node = nodes[currentPath] = { childIds: [], label: segment };
				nodes[parentId].childIds.push(currentPath);
			}
			parentId = currentPath;
			if (index === segments.length - 1) node.taskId = taskId;
		}
	}

	const orderedNodeIds: Array<string> = [];
	const visibleNodes: Record<string, ResultTreeNode> = {};
	for (const child of getVisibleChildren(nodes, rootId))
		buildVisibleTree({ depth: 0, endpoint: child, nodes, orderedNodeIds, visibleNodes });
	return { nodes: visibleNodes, orderedNodeIds };
}
