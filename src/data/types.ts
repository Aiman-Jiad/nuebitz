export interface Ref { title: string; url: string }
export interface Concept {
  id: string; title: string; category: string; tags: string[]; summary: string;
  analogy: string; analogyLimits: string; deepDive: string[]; securityRelevance: string; mistakes: string[];
  relatedConceptIds: string[]; relatedCommandIds: string[]; references: Ref[];
}
export interface Flag {
  flag: string; longFlag?: string; type: 'boolean' | 'number';
  plainMeaning: string; exampleSnippet: string; conflicts?: string[];
}
export interface Command {
  id: string; name: string; category: string; shortDesc: string; whenToUse: string; syntax: string;
  builderArgs: string; flags: Flag[];
  examples: { title: string; command: string; output: string; breakdown: string[] }[];
  relatedConceptIds: string[]; gotchas: string[]; references: Ref[];
}
