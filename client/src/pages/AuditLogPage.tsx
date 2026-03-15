import { useState, useCallback } from 'react';
import { get } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import type { ApiResponse, AuditLogEntry as AuditLogEntryType } from '../types';
import { AuditLogEntry } from '../components/AuditLogEntry';

export function AuditLogPage() {
  const [limit] = useState(50);
  const [offset, setOffset] = useState(0);

  const { data: auditRes, isLoading, error } = useFetch(
    useCallback(
      () => get<ApiResponse<AuditLogEntryType[]>>(`/audit?limit=${limit}&offset=${offset}`),
      [limit, offset],
    ),
  );

  const entries = auditRes?.data || [];

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Audit log</h1>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      {entries.length === 0 ? (
        <p className="text-gray-500 text-sm">No audit entries yet.</p>
      ) : (
        <>
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="py-2 px-4 text-xs font-medium text-gray-500">Application</th>
                  <th className="py-2 px-4 text-xs font-medium text-gray-500">Context</th>
                  <th className="py-2 px-4 text-xs font-medium text-gray-500">Action</th>
                  <th className="py-2 px-4 text-xs font-medium text-gray-500">Result</th>
                  <th className="py-2 px-4 text-xs font-medium text-gray-500">Time</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <AuditLogEntry key={entry.id} entry={entry} />
                ))}
              </tbody>
            </table>
          </div>

          {entries.length >= limit && (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => setOffset((prev) => prev + limit)}
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Load more
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
