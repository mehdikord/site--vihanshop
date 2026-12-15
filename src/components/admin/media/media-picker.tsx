"use client";

import * as React from "react";
import Image from "next/image";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImagePlus, Images, RefreshCw, Star, Trash2 } from "lucide-react";
import { toMediaRef, type MediaItem, type MediaRef } from "@/lib/admin-types";
import { toFa } from "@/lib/format";
import type { MediaKind } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Modal } from "../controls";
import { Button } from "../ui";
import { MediaBrowser } from "./media-browser";

/* ------------------------------------------------------------------ */
/* Picker dialog                                                       */
/* ------------------------------------------------------------------ */

export function MediaPickerDialog({
  open,
  onOpenChange,
  onPick,
  multiple = false,
  accept = ["image"],
  title,
  max,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (items: MediaItem[]) => void;
  multiple?: boolean;
  accept?: MediaKind[];
  title?: string;
  /** maximum number of files that can be picked at once */
  max?: number;
}) {
  const [picked, setPicked] = React.useState<MediaItem[]>([]);
  const tooMany = max !== undefined && picked.length > max;

  const confirm = (items: MediaItem[]) => {
    if (!items.length) return;
    onPick(max !== undefined ? items.slice(0, max) : items);
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={(o) => {
        if (!o) setPicked([]);
        onOpenChange(o);
      }}
      size="full"
      className="h-[min(92svh,52rem)]"
      title={title ?? (multiple ? "انتخاب فایل‌ها از رسانه" : "انتخاب فایل از رسانه")}
      description={multiple ? "می‌توانید چند فایل انتخاب کنید یا فایل جدید آپلود کنید." : "روی فایل کلیک کنید (دابل‌کلیک برای انتخاب سریع) یا فایل جدید آپلود کنید."}
      footer={
        <>
          <span className={cn("me-auto text-xs font-semibold", tooMany ? "text-destructive" : "text-muted-foreground")}>
            {picked.length ? `${toFa(picked.length)} فایل انتخاب شده` : "هنوز فایلی انتخاب نشده"}
            {tooMany && ` — حداکثر ${toFa(max!)} فایل`}
          </span>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            انصراف
          </Button>
          <Button disabled={!picked.length || tooMany} onClick={() => confirm(picked)}>
            انتخاب {picked.length > 1 ? `${toFa(picked.length)} فایل` : ""}
          </Button>
        </>
      }
    >
      {open && <MediaBrowser mode="pick" multiple={multiple} accept={accept} onSelectionChange={setPicked} onConfirm={confirm} className="h-full" />}
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Single image field                                                  */
/* ------------------------------------------------------------------ */

export function ImageField({
  value,
  onChange,
  aspect = "aspect-[4/3]",
  placeholder = "انتخاب تصویر",
  className,
  invalid,
}: {
  value: MediaRef | null;
  onChange: (value: MediaRef | null) => void;
  aspect?: string;
  placeholder?: string;
  className?: string;
  invalid?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className={className}>
      {value ? (
        <div className={cn("group relative overflow-hidden rounded-xl border border-border bg-sand/40", aspect)}>
          <Image src={value.url} alt={value.alt ?? ""} fill sizes="320px" className="object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-ink/70 to-transparent p-2 pt-8 opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100">
            <span className="truncate text-[0.65rem] font-bold text-white" dir="ltr">
              {value.fileName}
            </span>
            <span className="flex gap-1">
              <Button size="icon-sm" variant="outline" onClick={() => setOpen(true)} aria-label="تغییر تصویر" title="تغییر تصویر">
                <RefreshCw />
              </Button>
              <Button size="icon-sm" variant="danger" className="bg-white" onClick={() => onChange(null)} aria-label="حذف تصویر" title="حذف تصویر">
                <Trash2 />
              </Button>
            </span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-invalid={invalid || undefined}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-white text-muted-foreground transition hover:border-coral/50 hover:bg-coral/[0.03] hover:text-coral data-invalid:border-destructive/60",
            aspect,
          )}
        >
          <ImagePlus className="size-7" strokeWidth={1.5} />
          <span className="text-xs font-bold">{placeholder}</span>
        </button>
      )}
      <MediaPickerDialog open={open} onOpenChange={setOpen} onPick={(items) => items[0] && onChange(toMediaRef(items[0]))} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sortable gallery                                                    */
/* ------------------------------------------------------------------ */

function SortableImage({ item, index, onRemove }: { item: MediaRef; index: number; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("group relative aspect-square overflow-hidden rounded-xl border border-border bg-sand/40", isDragging && "z-10 shadow-2xl ring-2 ring-coral")}
    >
      <Image src={item.url} alt={item.alt ?? ""} fill sizes="200px" className="object-cover" />
      {index === 0 && (
        <span className="absolute start-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-coral px-2 py-0.5 text-[0.6rem] font-black text-white shadow">
          <Star className="size-3 fill-current" /> تصویر اصلی
        </span>
      )}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="جابه‌جایی تصویر"
        className="absolute end-1.5 top-1.5 grid size-7 cursor-grab place-items-center rounded-lg bg-white/90 text-ink shadow-sm opacity-0 transition focus-visible:opacity-100 group-hover:opacity-100 active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label="حذف از گالری"
        className="absolute bottom-1.5 end-1.5 grid size-7 place-items-center rounded-lg bg-white/90 text-destructive shadow-sm opacity-0 transition hover:bg-destructive hover:text-white focus-visible:opacity-100 group-hover:opacity-100"
      >
        <Trash2 className="size-3.5" />
      </button>
    </li>
  );
}

export function GalleryField({ value, onChange, max = 20, invalid }: { value: MediaRef[]; onChange: (value: MediaRef[]) => void; max?: number; invalid?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = value.findIndex((v) => v.id === e.active.id);
    const to = value.findIndex((v) => v.id === e.over!.id);
    if (from >= 0 && to >= 0) onChange(arrayMove(value, from, to));
  };

  const remaining = max - value.length;

  return (
    <div>
      {value.length === 0 ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-invalid={invalid || undefined}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-white py-10 text-muted-foreground transition hover:border-coral/50 hover:bg-coral/[0.03] hover:text-coral data-invalid:border-destructive/60"
        >
          <Images className="size-8" strokeWidth={1.5} />
          <span className="text-sm font-bold">افزودن تصاویر محصول</span>
          <span className="text-xs">از رسانه انتخاب یا آپلود کنید؛ اولین تصویر، تصویر اصلی است</span>
        </button>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={value.map((v) => v.id)} strategy={rectSortingStrategy}>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2.5">
              {value.map((item, i) => (
                <SortableImage key={item.id} item={item} index={i} onRemove={() => onChange(value.filter((v) => v.id !== item.id))} />
              ))}
              {remaining > 0 && (
                <li>
                  <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border bg-white text-muted-foreground transition hover:border-coral/50 hover:text-coral"
                  >
                    <ImagePlus className="size-6" strokeWidth={1.5} />
                    <span className="text-[0.7rem] font-bold">افزودن</span>
                  </button>
                </li>
              )}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        multiple
        max={remaining}
        title="افزودن تصاویر به گالری"
        onPick={(items) => {
          const existing = new Set(value.map((v) => v.id));
          onChange([...value, ...items.filter((i) => !existing.has(i.id)).map(toMediaRef)].slice(0, max));
        }}
      />
    </div>
  );
}
