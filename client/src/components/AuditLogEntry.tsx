import type { AuditLogEntry as AuditLogEntryType } from '../types';

export function AuditLogEntry({ entry }: { entry: AuditLogEntryType }) {
  const isGranted = entry.result === 'granted' || entry.result === 'fully_resolved';

  return (
    <tr className="border-b border-gray-100">
      <td className="py-3 pr-4 text-sm text-gray-900">
        {entry.app_name || 'Unknown'}
      </td>
      <td className="py-3 pr-4 text-sm text-gray-600 capitalize">
        {entry.context_requested}
      </td>
      <td className="py-3 pr-4 text-sm text-gray-600">
        {entry.action}
      </td>
      <td className="py-3 pr-4">
        <span
          className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
            isGranted
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {entry.result}
        </span>
      </td>
      <td className="py-3 text-sm text-gray-400">
        {new Date(entry.created_at).toLocaleString()}
      </td>
    </tr>
  );
}
