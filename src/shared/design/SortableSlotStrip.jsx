import React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { Icon } from "./icons";
import { UploadSlot } from "./UploadSlot";

function SortableSlot({ item, position, onPick }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <li
      ref={setNodeRef}
      className="ds-strip__item"
      data-dragging={isDragging}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <UploadSlot
        index={position}
        label={item.label}
        hint={item.hint}
        example={item.example}
        value={item.value}
        alt={item.alt}
        status={item.status}
        error={item.error}
        onPick={() => onPick?.(item)}
      />
      {/* Drag handle sits bottom right, in the thumb zone, away from the face-safe corner. */}
      <button
        ref={setActivatorNodeRef}
        type="button"
        className="ds-strip__handle"
        aria-label={`Reorder ${item.label}`}
        {...attributes}
        {...listeners}
      >
        <Icon icon={GripVertical} size={16} />
      </button>
    </li>
  );
}

// Reorder upload slots. Slot numbers follow position, so the number always matches the order
// the photos will play in. Drag the handle, or focus it and use Space then arrow keys.
export function SortableSlotStrip({ items, onReorder, onPick, label = "Photo order" }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const ids = items.map((i) => i.id);
  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    onReorder?.(arrayMove(items, ids.indexOf(active.id), ids.indexOf(over.id)));
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={horizontalListSortingStrategy}>
        <ul className="ds-strip" aria-label={label} style={{ listStyle: "none", marginBlock: 0 }}>
          {items.map((item, i) => (
            <SortableSlot key={item.id} item={item} position={i + 1} onPick={onPick} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
