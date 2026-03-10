import { useState, FormEvent } from 'react';

interface Props {
  schema: { required: string[]; optional: string[] };
  initialValues?: Record<string, string>;
  onSubmit: (values: Record<string, string>) => void;
  isLoading: boolean;
  locale?: string;
  onLocaleChange?: (locale: string) => void;
  isEditMode?: boolean;
}

const LOCALES = ['en', 'fr', 'es', 'de', 'pt', 'ja', 'zh', 'ar'];

function fieldLabel(field: string): string {
  return field
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

export function DynamicForm({
  schema,
  initialValues = {},
  onSubmit,
  isLoading,
  locale = 'en',
  onLocaleChange,
  isEditMode = false,
}: Props) {
  const allFields = [...schema.required, ...schema.optional];
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of allFields) {
      initial[field] = initialValues[field] || '';
    }
    return initial;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    for (const field of schema.required) {
      if (!values[field]?.trim()) {
        newErrors[field] = `${fieldLabel(field)} is required`;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // only send non-empty values
    const cleaned: Record<string, string> = {};
    for (const [key, val] of Object.entries(values)) {
      if (val.trim()) {
        cleaned[key] = val.trim();
      }
    }
    onSubmit(cleaned);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Locale</label>
        {isEditMode ? (
          <span className="text-sm text-gray-500 uppercase">{locale}</span>
        ) : (
          <select
            value={locale}
            onChange={(e) => onLocaleChange?.(e.target.value)}
            className="block w-full max-w-xs border border-gray-300 rounded px-3 py-2 text-sm"
          >
            {LOCALES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        )}
      </div>

      {allFields.map((field) => {
        const isRequired = schema.required.includes(field);
        return (
          <div key={field}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {fieldLabel(field)}
              {isRequired && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            <input
              type="text"
              value={values[field] || ''}
              onChange={(e) => handleChange(field, e.target.value)}
              className={`block w-full border rounded px-3 py-2 text-sm ${
                errors[field] ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder={fieldLabel(field)}
            />
            {errors[field] && (
              <p className="text-red-500 text-xs mt-1">{errors[field]}</p>
            )}
          </div>
        );
      })}

      <button
        type="submit"
        disabled={isLoading}
        className="bg-gray-900 text-white px-4 py-2 rounded text-sm hover:bg-gray-800 disabled:opacity-50"
      >
        {isLoading ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
