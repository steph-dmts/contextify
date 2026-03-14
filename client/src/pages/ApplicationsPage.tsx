import { useState, useCallback, FormEvent } from 'react';
import { get, post } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import type { ApiResponse, Application } from '../types';
import { ApiKeyReveal } from '../components/ApiKeyReveal';

interface CreateAppResponse {
  id: string;
  name: string;
  description: string;
  created_at: string;
  apiKey: string;
}

export function ApplicationsPage() {
  const { data: appsRes, isLoading, error, refetch } = useFetch(
    useCallback(() => get<ApiResponse<Application[]>>('/applications'), []),
  );

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [newApiKey, setNewApiKey] = useState<string | null>(null);
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const apps = appsRes?.data || [];

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsCreating(true);
    setCreateError('');
    try {
      const res = await post<ApiResponse<CreateAppResponse>>('/applications', {
        name: name.trim(),
        description: description.trim(),
      });
      setNewApiKey(res.data.apiKey);
      setName('');
      setDescription('');
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDismissKey = () => {
    setNewApiKey(null);
    refetch();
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
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Applications</h1>

      {newApiKey && (
        <ApiKeyReveal apiKey={newApiKey} onDismiss={handleDismissKey} />
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-6">
        <h2 className="text-sm font-medium text-gray-900 mb-3">Register new application</h2>
        {createError && (
          <p className="text-red-600 text-sm mb-2">{createError}</p>
        )}
        <form onSubmit={handleCreate} className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="block w-full border border-gray-300 rounded px-3 py-2 text-sm"
              placeholder="My app"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="block w-full border border-gray-300 rounded px-3 py-2 text-sm"
              placeholder="Optional description"
            />
          </div>
          <button
            type="submit"
            disabled={isCreating || !name.trim()}
            className="bg-gray-900 text-white px-4 py-2 rounded text-sm hover:bg-gray-800 disabled:opacity-50"
          >
            Register
          </button>
        </form>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      {apps.length === 0 ? (
        <p className="text-gray-500 text-sm">No applications registered yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {apps.map((app) => (
            <div key={app.id} className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="font-medium text-gray-900">{app.name}</h3>
              {app.description && (
                <p className="text-sm text-gray-500 mt-1">{app.description}</p>
              )}
              <p className="text-xs text-gray-400 mt-2">
                Created {new Date(app.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
