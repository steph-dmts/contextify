import { useState, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { get, post, put } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import type { ApiResponse, Identity, Context } from '../types';
import { DynamicForm } from '../components/DynamicForm';

export function IdentityEditorPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const isEditMode = Boolean(id);
  const contextIdFromQuery = searchParams.get('context');

  const [locale, setLocale] = useState('en');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const { data: identityRes, isLoading: loadingIdentity } = useFetch(
    useCallback(
      () => (isEditMode ? get<ApiResponse<Identity>>(`/identities/${id}`) : Promise.resolve(null)),
      [isEditMode, id],
    ),
  );

  const { data: contextsRes, isLoading: loadingContexts } = useFetch(
    useCallback(() => get<ApiResponse<Context[]>>('/contexts'), []),
  );

  const identity = identityRes?.data;
  const contexts = contextsRes?.data || [];

  // figure out which context we're working with
  const contextId = isEditMode ? identity?.context_id : contextIdFromQuery;
  const context = contexts.find((c) => c.id === contextId);

  const isLoading = loadingIdentity || loadingContexts;

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (!context) {
    return <div className="text-red-600 text-sm">Context not found.</div>;
  }

  const handleSubmit = async (values: Record<string, string>) => {
    setIsSaving(true);
    setError('');
    try {
      if (isEditMode) {
        await put(`/identities/${id}`, { attributes: values });
      } else {
        await post('/identities', {
          contextId: context.id,
          attributes: values,
          locale,
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold text-gray-900 mb-1 capitalize">
        {isEditMode ? `Edit ${context.name} identity` : `Create ${context.name} identity`}
      </h1>
      <p className="text-sm text-gray-500 mb-6">{context.description}</p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded px-4 py-3 mb-4">
          {error}
        </div>
      )}

      <DynamicForm
        schema={context.schema_definition}
        initialValues={identity?.attributes}
        onSubmit={handleSubmit}
        isLoading={isSaving}
        locale={isEditMode ? identity?.locale || 'en' : locale}
        onLocaleChange={setLocale}
        isEditMode={isEditMode}
      />
    </div>
  );
}
