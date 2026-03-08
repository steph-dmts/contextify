import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import type { ApiResponse, Identity, Context } from '../types';
import { IdentityCard } from '../components/IdentityCard';

export function DashboardPage() {
  const { data: identitiesRes, isLoading: loadingIdentities, error: identitiesError } = useFetch(
    useCallback(() => get<ApiResponse<Identity[]>>('/identities'), []),
  );
  const { data: contextsRes, isLoading: loadingContexts } = useFetch(
    useCallback(() => get<ApiResponse<Context[]>>('/contexts'), []),
  );

  const identities = identitiesRes?.data || [];
  const contexts = contextsRes?.data || [];

  const isLoading = loadingIdentities || loadingContexts;

  // contexts that the user hasn't created an identity for yet
  const usedContextIds = new Set(identities.map((i) => i.context_id));
  const availableContexts = contexts.filter((c) => !usedContextIds.has(c.id));

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (identitiesError) {
    return <div className="text-red-600 text-sm">{identitiesError}</div>;
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Your identities</h1>

      {identities.length === 0 && availableContexts.length === 0 && (
        <p className="text-gray-500 text-sm">No contexts available.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {identities.map((identity) => (
          <IdentityCard key={identity.id} identity={identity} />
        ))}

        {availableContexts.map((ctx) => (
          <Link
            key={ctx.id}
            to={`/identities/new?context=${ctx.id}`}
            className="border-2 border-dashed border-gray-300 rounded-lg p-5 flex flex-col items-center justify-center text-gray-400 hover:border-gray-400 hover:text-gray-500 transition-colors min-h-30"
          >
            <span className="text-2xl mb-1">+</span>
            <span className="text-sm capitalize">Create {ctx.name} identity</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
