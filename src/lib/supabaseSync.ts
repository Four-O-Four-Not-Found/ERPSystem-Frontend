import { supabase } from "./supabase";

export interface SupabaseSyncConfig<T extends Record<string, unknown>, K extends keyof T> {
  tableName: string;
  primaryKey: K;
  rows: T[];
  normalizeRow: (row: T) => T;
}

export async function syncArrayTableToSupabase<T extends Record<string, unknown>, K extends keyof T>({
  tableName,
  primaryKey,
  rows,
  normalizeRow,
}: SupabaseSyncConfig<T, K>) {
  const normalizedRows = rows.map(normalizeRow);

  const { error: upsertError } = await supabase
    .from(tableName)
    .upsert(normalizedRows, { onConflict: String(primaryKey) });

  if (upsertError) {
    throw upsertError;
  }

  const { data: existingRows, error: existingRowsError } = await supabase
    .from(tableName)
    .select(String(primaryKey));

  if (existingRowsError) {
    throw existingRowsError;
  }

  const keepValues = new Set(normalizedRows.map((row) => row[primaryKey]));
  const deleteValues = (existingRows ?? [])
    .map((row) => (row as any)[primaryKey])
    .filter((value) => !keepValues.has(value));

  if (deleteValues.length === 0) {
    return;
  }

  const { error: deleteError } = await supabase
    .from(tableName)
    .delete()
    .in(String(primaryKey), deleteValues as never[]);

  if (deleteError) {
    throw deleteError;
  }
}
