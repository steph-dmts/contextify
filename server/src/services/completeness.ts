interface SchemaDefinition {
  required: string[];
  optional: string[];
}

export function calculateCompleteness(
  attributes: Record<string, unknown>,
  schema: SchemaDefinition,
): number {
  const requiredFields = schema.required || [];
  const optionalFields = schema.optional || [];

  if (requiredFields.length === 0 && optionalFields.length === 0) {
    return 100;
  }

  const filledRequired = requiredFields.filter(
    (f) =>
      attributes[f] !== undefined &&
      attributes[f] !== null &&
      attributes[f] !== "",
  ).length;

  const filledOptional = optionalFields.filter(
    (f) =>
      attributes[f] !== undefined &&
      attributes[f] !== null &&
      attributes[f] !== "",
  ).length;

  const requiredScore =
    requiredFields.length > 0
      ? (filledRequired / requiredFields.length) * 80
      : 80;

  const optionalScore =
    optionalFields.length > 0
      ? (filledOptional / optionalFields.length) * 20
      : 20;

  return Math.round(requiredScore + optionalScore);
}
