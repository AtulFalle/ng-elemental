import type { ElTreeNode } from '../tree/tree-utils';

export interface ElTreeSelectFilterResult {
  /** The nodes that match, with the parents that lead to them. */
  nodes: ElTreeNode[];
  /** Parents to open so every match shows. */
  expand: string[];
  /** How many nodes match the query. */
  matches: number;
}

/**
 * Keeps the nodes whose label contains `query` (any case), with their children, and the
 * parents on the way to them. Those parents come back in `expand`.
 */
export function filterTreeNodes(
  nodes: readonly ElTreeNode[],
  query: string,
): ElTreeSelectFilterResult {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) {
    return { nodes: [...nodes], expand: [], matches: 0 };
  }
  const expand: string[] = [];
  let matches = 0;

  const visit = (list: readonly ElTreeNode[]): ElTreeNode[] => {
    const kept: ElTreeNode[] = [];
    for (const node of list) {
      const own = node.label.toLocaleLowerCase().includes(needle);
      if (own) {
        matches++;
      }
      const children = node.children?.length ? visit(node.children) : [];
      if (children.length > 0) {
        expand.push(node.id);
        kept.push({ ...node, children, hasMore: false });
      } else if (own) {
        kept.push(node);
      }
    }
    return kept;
  };

  return { nodes: visit(nodes), expand, matches };
}

/** Puts children that a loader returned under their parents. */
export function withLoadedChildren(
  nodes: readonly ElTreeNode[],
  loaded: ReadonlyMap<string, readonly ElTreeNode[]>,
): ElTreeNode[] {
  if (loaded.size === 0) {
    return [...nodes];
  }
  const visit = (list: readonly ElTreeNode[]): ElTreeNode[] =>
    list.map((node) => {
      const own = node.children?.length ? node.children : loaded.get(node.id);
      if (!own?.length) {
        return node;
      }
      return { ...node, children: visit(own) };
    });
  return visit(nodes);
}

/** Every node by id, loaded children included. */
export function indexLabels(
  nodes: readonly ElTreeNode[],
): ReadonlyMap<string, ElTreeNode> {
  const map = new Map<string, ElTreeNode>();
  const visit = (list: readonly ElTreeNode[]): void => {
    for (const node of list) {
      map.set(node.id, node);
      if (node.children?.length) {
        visit(node.children);
      }
    }
  };
  visit(nodes);
  return map;
}
