import type { SessionSidebarRow } from '@/components/session/sidebar/sessionSidebarRowModel';
import type { SessionNode } from '@/components/session/sidebar/types';

const nodeHolds = (nodes: readonly SessionNode[], sessionId: string): boolean => nodes.some((node) => (
  node.session.id === sessionId || nodeHolds(node.children, sessionId)
));

type SessionRow = Extract<SessionSidebarRow, { kind: 'session' }>;

const holdsUnder = (row: SessionSidebarRow, sessionId: string): row is SessionRow => (
  row.kind === 'session' && nodeHolds(row.node.children, sessionId)
);

const findHoldingSessionRowIndex = (rows: readonly SessionSidebarRow[], sessionId: string): number => {
  const first = rows.findIndex((row) => holdsUnder(row, sessionId));
  const top = rows[first];
  if (!top || top.kind !== 'session') return -1;
  let holder = first;
  for (let index = first + 1; index < rows.length; index += 1) {
    const row = rows[index];
    if (row.kind !== 'session' || row.depth <= top.depth) break;
    if (holdsUnder(row, sessionId)) holder = index;
  }
  return holder;
};

export const findCurrentRowIndex = (
  rows: readonly SessionSidebarRow[],
  current: { sessionId: string | null; runKey: string | null; projectId: string | null },
): number => {
  const { sessionId, runKey, projectId } = current;
  if (runKey) {
    const index = rows.findIndex((row) => row.kind === 'run' && row.run.key === runKey);
    if (index >= 0) return index;
  }
  if (sessionId) {
    const index = rows.findIndex((row) => (
      (row.kind === 'session' && row.node.session.id === sessionId)
      || (row.kind === 'run' && row.run.memberIds.includes(sessionId))
      || (row.kind === 'group-header' && nodeHolds(row.group.sessions, sessionId))
    ));
    if (index >= 0) return index;
    const holder = findHoldingSessionRowIndex(rows, sessionId);
    if (holder >= 0) return holder;
  }
  return projectId ? rows.findIndex((row) => row.kind === 'project-header' && row.section.project.id === projectId) : -1;
};
