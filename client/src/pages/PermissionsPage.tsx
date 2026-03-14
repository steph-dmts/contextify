import { useState, useCallback } from 'react';
import { get, post, del } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import type { ApiResponse, Permission, Application, Context } from '../types';
import { PermissionRow } from '../components/PermissionRow';

export function PermissionsPage() {
  const { data: permissionsRes, isLoading, error, refetch } = useFetch(
    useCallback(() => get<ApiResponse<Permission[]>>('/permissions'), []),
  );
  const { data: appsRes } = useFetch(
    useCallback(() => get<ApiResponse<Application[]>>('/applications'), []),
  );
  const { data: contextsRes } = useFetch(
    useCallback(() => get<ApiResponse<Context[]>>('/contexts'), []),
  );

  const [selectedApp, setSelectedApp] = useState('');
  const [selectedContext, setSelectedContext] = useState('');
  const [grantError, setGrantError] = useState('');
  const [isGranting, setIsGranting] = useState(false);

  const permissions = permissionsRes?.data || [];
  const apps = appsRes?.data || [];
  const contexts = contextsRes?.data || [];

  const handleGrant = async () => {
    if (!selectedApp || !selectedContext) return;
    setIsGranting(true);
    setGrantError('');
    try {
      await post('/permissions', {
        applicationId: selectedApp,
        contextId: selectedContext,
      });
      setSelectedApp('');
      setSelectedContext('');
      await refetch();
    } catch (err) {
      setGrantError(err instanceof Error ? err.message : 'Failed to grant');
    } finally {
      setIsGranting(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!confirm('Revoke this permission?')) return;
    try {
      await del(`/permissions/${id}`);
      await refetch();
    } catch {
      // noop
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Permissions</h1>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-6">
        <h2 className="text-sm font-medium text-gray-900 mb-3">Grant new permission</h2>
        {grantError && (
          <p className="text-red-600 text-sm mb-2">{grantError}</p>
        )}
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Application</label>
            <select
              value={selectedApp}
              onChange={(e) => setSelectedApp(e.target.value)}
              className="block w-full border border-gray-300 rounded px-3 py-2 text-sm"
            >
              <option value="">Select app</option>
              {apps.map((app) => (
                <option key={app.id} value={app.id}>{app.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Context</label>
            <select
              value={selectedContext}
              onChange={(e) => setSelectedContext(e.target.value)}
              className="block w-full border border-gray-300 rounded px-3 py-2 text-sm"
            >
              <option value="">Select context</option>
              {contexts.map((ctx) => (
                <option key={ctx.id} value={ctx.id}>{ctx.name}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleGrant}
            disabled={isGranting || !selectedApp || !selectedContext}
            className="bg-gray-900 text-white px-4 py-2 rounded text-sm hover:bg-gray-800 disabled:opacity-50"
          >
            Grant
          </button>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      {permissions.length === 0 ? (
        <p className="text-gray-500 text-sm">No permissions granted yet.</p>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="py-2 px-4 text-xs font-medium text-gray-500">Application</th>
                <th className="py-2 px-4 text-xs font-medium text-gray-500">Context</th>
                <th className="py-2 px-4 text-xs font-medium text-gray-500">Granted</th>
                <th className="py-2 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {permissions.map((perm) => (
                <PermissionRow key={perm.id} permission={perm} onRevoke={handleRevoke} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
