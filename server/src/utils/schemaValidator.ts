interface SchemaDefinition {
  required: string[];
  optional: string[];
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateAttributes(
  attributes: Record<string, unknown>,
  schema: SchemaDefinition,
): ValidationResult {
  const errors: string[] = [];
  const allowedFields = new Set([...schema.required, ...schema.optional]);

  for (const field of schema.required) {
    if (
      attributes[field] === undefined ||
      attributes[field] === null ||
      attributes[field] === ""
    ) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  for (const key of Object.keys(attributes)) {
    if (!allowedFields.has(key)) {
      errors.push(`Unknown field: ${key}`);
    }
  }

  for (const [key, value] of Object.entries(attributes)) {
    if (
      allowedFields.has(key) &&
      value !== undefined &&
      value !== null &&
      typeof value !== "string"
    ) {
      errors.push(`Field ${key} must be a string`);
    }
  }

  return { valid: errors.length === 0, errors };
}
