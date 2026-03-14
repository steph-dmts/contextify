import type { Permission } from '../types';

interface Props {
  permission: Permission;
  onRevoke: (id: string) => void;
}

export function PermissionRow({ permission, onRevoke }: Props) {
  return (
    <tr className="border-b border-gray-100">
      <td className="py-3 pr-4 text-sm text-gray-900">{permission.app_name}</td>
      <td className="py-3 pr-4 text-sm text-gray-600 capitalize">{permission.context_name}</td>
      <td className="py-3 pr-4 text-sm text-gray-400">
        {new Date(permission.granted_at).toLocaleDateString()}
      </td>
      <td className="py-3 text-right">
        <button
          onClick={() => onRevoke(permission.id)}
          className="text-sm text-red-600 hover:text-red-800"
        >
          Revoke
        </button>
      </td>
    </tr>
  );
}
