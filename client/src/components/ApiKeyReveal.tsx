import { useState } from 'react';

interface Props {
  apiKey: string;
  onDismiss: () => void;
}

export function ApiKeyReveal({ apiKey, onDismiss }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-5 mb-6">
      <h3 className="font-medium text-yellow-900 mb-2">API key created</h3>
      <p className="text-sm text-yellow-800 mb-3">
        Save this key now. You won't be able to see it again.
      </p>
      <div className="flex items-center gap-2 mb-4">
        <code className="flex-1 bg-white border border-yellow-300 rounded px-3 py-2 text-sm font-mono break-all">
          {apiKey}
        </code>
        <button
          onClick={handleCopy}
          className="px-3 py-2 bg-yellow-100 hover:bg-yellow-200 rounded text-sm text-yellow-900"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <button
        onClick={onDismiss}
        className="text-sm text-yellow-800 hover:text-yellow-900 underline"
      >
        Done
      </button>
    </div>
  );
}
