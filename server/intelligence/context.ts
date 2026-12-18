import { PROJECT_FIELD_LABELS } from '../core/constants';
import type { ProjectContext } from '../core/types';

export function formatProjectContext(
  project?: ProjectContext,
  selectedFields?: string[]
): string {
  if (!project) return 'None selected.';

  const keys =
    selectedFields && selectedFields.length > 0
      ? selectedFields
      : Object.keys(PROJECT_FIELD_LABELS);

  const lines = keys
    .map((key) => {
      const rawValue = project[key];
      if (typeof rawValue !== 'string') return null;
      const value = rawValue.trim();
      if (!value) return null;
      return `- ${PROJECT_FIELD_LABELS[key] || key}: ${value}`;
    })
    .filter((line): line is string => Boolean(line));

  return lines.length > 0 ? lines.join('\n') : 'None selected.';
}
