import { IdentityRepository } from "../repositories/identityRepository";
import { PermissionRepository } from "../repositories/permissionRepository";

// maps generic field names to the contexts that contain them and how to extract the value
const FIELD_TO_CONTEXT: Record<
  string,
  { context: string; extractor: (attrs: Record<string, unknown>) => unknown }[]
> = {
  full_name: [
    {
      context: "legal",
      extractor: (a) =>
        [a.firstName, a.middleName, a.lastName].filter(Boolean).join(" "),
    },
    { context: "medical", extractor: (a) => a.fullName },
    { context: "professional", extractor: (a) => a.displayName },
  ],
  first_name: [{ context: "legal", extractor: (a) => a.firstName }],
  last_name: [{ context: "legal", extractor: (a) => a.lastName }],
  display_name: [
    { context: "professional", extractor: (a) => a.displayName },
    { context: "social", extractor: (a) => a.displayName },
  ],
  title: [{ context: "professional", extractor: (a) => a.title }],
  organization: [{ context: "professional", extractor: (a) => a.organization }],
  email: [{ context: "professional", extractor: (a) => a.email }],
  nickname: [
    { context: "social", extractor: (a) => a.nickname },
    { context: "gaming", extractor: (a) => a.gamertag },
  ],
  gamertag: [{ context: "gaming", extractor: (a) => a.gamertag }],
  date_of_birth: [
    { context: "legal", extractor: (a) => a.dateOfBirth },
    { context: "medical", extractor: (a) => a.dateOfBirth },
  ],
  bio: [
    { context: "professional", extractor: (a) => a.bio },
    { context: "social", extractor: (a) => a.bio },
  ],
  pronouns: [{ context: "social", extractor: (a) => a.pronouns }],
};

export interface NegotiationResult {
  resolved: Record<string, unknown>;
  missing: string[];
  sources: Record<string, string>;
  metadata: {
    fields_requested: number;
    fields_resolved: number;
    purpose: string;
  };
}

export async function negotiate(
  userId: string,
  applicationId: string,
  fieldsNeeded: string[],
  purpose: string,
  identityRepo: IdentityRepository,
  permissionRepo: PermissionRepository,
): Promise<NegotiationResult> {
  const permittedContexts = await permissionRepo.getPermittedContexts(
    userId,
    applicationId,
  );

  const resolved: Record<string, unknown> = {};
  const missing: string[] = [];
  const sources: Record<string, string> = {};

  // cache fetched identities to avoid repeat DB queries
  const identityCache: Record<string, Record<string, unknown> | null> = {};

  for (const field of fieldsNeeded) {
    const mappings = FIELD_TO_CONTEXT[field];

    if (!mappings) {
      missing.push(field);
      continue;
    }

    let fieldResolved = false;

    for (const mapping of mappings) {
      if (!permittedContexts.includes(mapping.context)) continue;

      if (!(mapping.context in identityCache)) {
        const identities = await identityRepo.findByUserAndContext(
          userId,
          mapping.context,
        );
        identityCache[mapping.context] =
          identities.length > 0 ? identities[0].attributes : null;
      }

      const attrs = identityCache[mapping.context];
      if (!attrs) continue;

      const value = mapping.extractor(attrs);
      if (value !== undefined && value !== null && value !== "") {
        resolved[field] = value;
        sources[field] = mapping.context;
        fieldResolved = true;
        break;
      }
    }

    if (!fieldResolved) {
      missing.push(field);
    }
  }

  return {
    resolved,
    missing,
    sources,
    metadata: {
      fields_requested: fieldsNeeded.length,
      fields_resolved: Object.keys(resolved).length,
      purpose,
    },
  };
}
