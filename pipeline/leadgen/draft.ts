/** Front-matter off: the body of an outreach:lint draft. */
export function draftBody(draft: string): string {
  return draft.replace(/^---\n[\s\S]*?\n---\n?/, "");
}
