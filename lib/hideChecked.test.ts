import { describe, expect, it } from 'vitest';
import { readHideCheckedFallback, writeHideCheckedFallback } from '@/lib/hideChecked';
import { isMissingHideCheckedColumn } from '@/lib/db/taskWrite';
import { taskFromRow, taskToRow, type TaskRow } from '@/lib/supabase/mappers';

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

function row(overrides: Partial<TaskRow> = {}): TaskRow {
  return {
    id: 'task-1',
    title: 'Opvolgen',
    description: null,
    day_key: 'ma',
    daypart: null,
    rank: 1000,
    goal_id: null,
    urgent: null,
    important: null,
    estimate_min: null,
    labels: [],
    done: false,
    completed_at: null,
    due_date: null,
    checklist: [
      { id: 'stap-1', text: 'Open', done: false, rank: 1000 },
      { id: 'stap-2', text: 'Klaar', done: true, rank: 2000 },
    ],
    comments: [],
    from_previous_week: false,
    week_of: '2026-10-12',
    created_at: '2026-10-12T10:00:00.000Z',
    updated_at: '2026-10-12T10:00:00.000Z',
    ...overrides,
  };
}

describe('afgevinkte items verborgen houden', () => {
  it('bewaart de keuze per taak en laat een andere taak staan', () => {
    const store = memory();
    writeHideCheckedFallback('kaart-a', true, store);
    writeHideCheckedFallback('kaart-b', true, store);
    writeHideCheckedFallback('kaart-b', false, store);
    expect(readHideCheckedFallback('kaart-a', store)).toBe(true);
    expect(readHideCheckedFallback('kaart-b', store)).toBe(false);
  });

  it('leest hide_checked van de server en laat de checklist-ids staan', () => {
    const loaded = taskFromRow(row({ hide_checked: true }));
    expect(loaded.hideChecked).toBe(true);
    expect(loaded.checklist.map((item) => item.id)).toEqual(['stap-1', 'stap-2']);
    expect(taskToRow(loaded).hide_checked).toBe(true);

    const visible = taskFromRow(row({ hide_checked: false }));
    expect(visible.hideChecked).toBe(false);
    expect(taskToRow(visible).hide_checked).toBe(false);
  });

  it('valt terug op dit apparaat zolang de kolom ontbreekt', () => {
    const store = memory();
    writeHideCheckedFallback('task-1', true, store);
    const original = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store });
    try {
      expect(taskFromRow(row()).hideChecked).toBe(true);
    } finally {
      if (original) Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: original });
      else delete (globalThis as { localStorage?: unknown }).localStorage;
    }
  });

  it('herkent een ontbrekende hide_checked-kolom', () => {
    expect(isMissingHideCheckedColumn(
      new Error("Could not find the 'hide_checked' column of 'tasks' in the schema cache"),
    )).toBe(true);
    expect(isMissingHideCheckedColumn(new Error('network down'))).toBe(false);
  });
});
