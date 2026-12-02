/** PostgREST meldt een ontbrekende kolom zo, voordat migratie 017 gedraaid is. */
export function isMissingHideCheckedColumn(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /hide_checked/i.test(message)
    && /schema cache|could not find|does not exist|column/i.test(message);
}
