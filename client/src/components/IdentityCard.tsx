import { useNavigate } from 'react-router-dom';
import type { Identity } from '../types';
import { CompletenessBar } from './CompletenessBar';

export function IdentityCard({ identity }: { identity: Identity }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/identities/${identity.id}/edit`)}
      className="bg-white border border-gray-200 rounded-lg p-5 cursor-pointer hover:border-gray-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-medium text-gray-900 capitalize">{identity.context_name}</h3>
          <span className="text-xs text-gray-400 uppercase">{identity.locale}</span>
        </div>
      </div>
      <CompletenessBar score={identity.completeness_score} />
      <p className="text-xs text-gray-400 mt-3">
        Updated {new Date(identity.updated_at).toLocaleDateString()}
      </p>
    </div>
  );
}
