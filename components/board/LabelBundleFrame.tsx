'use client';

import { useDndContext } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, GripVertical } from 'lucide-react';
import { useRef, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import type { LabelDef, Task } from '@/lib/types';
import { bundleDropId, labelBundleDragId, tint, type LabelBundle } from '@/lib/labelBundle';
import { cn } from '@/lib/utils';

function frameStyle(color: string | undefined): CSSProperties | undefined {
  if (!color?.startsWith('#')) return undefined;
  return {
    backgroundColor: tint(color, 0.16),
    borderColor: tint(color, 0.55),
  };
}

/** Kleurblok om een labelgroep. Tijdens het slepen één compact vak, zoals een kaart. */
export function LabelBundleFrame({
  bundle,
  tasks,
  label,
  open,
  onToggle,
  overlay = false,
  children,
}: {
  bundle: LabelBundle;
  tasks: Task[];
  label: LabelDef | undefined;
  open: boolean;
  onToggle: () => void;
  /** Alleen het voorbeeld tijdens het slepen. */
  overlay?: boolean;
  children: ReactNode;
}) {
  const name = label?.name ?? 'Bundel';
  const done = tasks.filter((task) => task.done).length;
  const dragId = labelBundleDragId(bundle.id);
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: overlay ? `${dragId}:preview` : dragId,
    disabled: overlay ? { draggable: true, droppable: true } : false,
  });
  const { active, over } = useDndContext();
  const activeId = active ? String(active.id) : '';
  const overId = over ? String(over.id) : '';
  const hot =
    activeId.length > 0 &&
    activeId !== dragId &&
    !bundle.taskIds.includes(activeId) &&
    (overId === dragId || overId === bundleDropId(bundle.id) || tasks.some((task) => task.id === overId));
  const press = useRef<{ x: number; y: number } | null>(null);
  const expanded = open && !isDragging;

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    press.current = { x: event.clientX, y: event.clientY };
    listeners?.onPointerDown?.(event);
  }

  function onHeaderClick(event: MouseEvent<HTMLButtonElement>) {
    const start = press.current;
    press.current = null;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) return;
    onToggle();
  }

  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      className={cn(
        'flex flex-col gap-1.5 rounded-card border border-green-200 bg-green-50 p-1.5 dark:border-green-700/50',
        isDragging && 'min-h-[76px] opacity-40',
        overlay && 'min-h-[76px] shadow-soft-lg',
      )}
      style={overlay ? frameStyle(label?.color) : {
        ...frameStyle(label?.color),
        transform: CSS.Transform.toString(transform),
        transition,
        ...(hot && label?.color ? { outline: `2px solid ${label.color}`, outlineOffset: 2 } : {}),
      }}
      aria-label={label ? `Gebundeld op ${name}` : 'Gebundelde taken'}
    >
      <button
        type="button"
        ref={overlay ? undefined : setActivatorNodeRef}
        aria-expanded={expanded}
        aria-label={expanded ? `${name} inklappen` : `${name} uitklappen`}
        title="Versleep de bundel"
        className="flex w-full items-center gap-1.5 rounded-[8px] px-1 py-0.5 text-left cursor-grab touch-none active:cursor-grabbing"
        {...(overlay ? {} : attributes)}
        {...(overlay ? {} : listeners)}
        onPointerDown={overlay ? undefined : onPointerDown}
        onClick={onHeaderClick}
      >
        <GripVertical size={14} strokeWidth={2} className="shrink-0 text-muted" aria-hidden />
        <ChevronDown
          size={14}
          strokeWidth={2}
          className={cn('shrink-0 text-muted transition-transform duration-150', !expanded && '-rotate-90')}
        />
        {label && (
          <span className="h-2 w-2 shrink-0 rounded-pill" style={{ backgroundColor: label.color }} />
        )}
        <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-txt">{name}</span>
        <span className="shrink-0 text-[11px] tabular-nums text-muted">
          {done}/{tasks.length}
        </span>
      </button>
      {expanded && <div className="flex flex-col gap-1.5">{children}</div>}
    </div>
  );
}
