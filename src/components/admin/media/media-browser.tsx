"use client";

import * as React from "react";
import Image from "next/image";
import {
  ArrowDownUp,
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  FileText,
  Film,
  Folder,
  FolderInput,
  FolderPlus,
  Loader2,
  MoreVertical,
  Music,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  browseMediaAction,
  createFolderAction,
  deleteFolderAction,
  deleteMediaAction,
  folderOptionsAction,
  mediaUsageAction,
  moveMediaAction,
  renameFolderAction,
  updateMediaAction,
} from "@/app/admins/(panel)/media/actions";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { MediaFolderItem, MediaItem, MediaListing } from "@/lib/admin-types";
import { faDateTime, toFa } from "@/lib/format";
import { MEDIA_ACCEPT, MEDIA_EXTENSIONS, MEDIA_MAX_SIZE, extensionOf, formatBytes, slugifySegment, type MediaKind } from "@/lib/media";
import { cn } from "@/lib/utils";
import { ConfirmDialog, Modal, useAction } from "../controls";
import { Button, Field, Input, NativeSelect, Textarea, inputClass } from "../ui";

/* ------------------------------------------------------------------ */
/* Types & helpers                                                     */
/* ------------------------------------------------------------------ */

type Query = { folderId: number | null; q: string; type: MediaKind | ""; sort: "newest" | "oldest" | "name" | "size" };

type Upload = { key: string; name: string; progress: number; status: "queued" | "uploading" | "done" | "error"; error?: string };

const kindLabels: Record<MediaKind, string> = { image: "تصویر", video: "ویدیو", audio: "صوت", document: "سند" };
const kindIcons: Record<Exclude<MediaKind, "image">, React.ElementType> = { video: Film, audio: Music, document: FileText };

const emptyListing: MediaListing = { folder: null, crumbs: [{ id: null, name: "رسانه" }], folders: [], items: [], total: 0, page: 1, pageCount: 1 };

/** XHR upload so the progress bar is real. */
function uploadFile(file: File, folderId: number | null, onProgress: (p: number) => void): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const body = new FormData();
    body.append("file", file);
    if (folderId) body.append("folderId", String(folderId));
    xhr.open("POST", "/api/admin/media/upload");
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      const res = xhr.response as { ok: boolean; message?: string; media?: MediaItem } | null;
      if (xhr.status >= 200 && xhr.status < 300 && res?.ok && res.media) resolve(res.media);
      else reject(new Error(res?.message ?? "آپلود ناموفق بود"));
    };
    xhr.onerror = () => reject(new Error("ارتباط با سرور قطع شد"));
    xhr.send(body);
  });
}

/* ------------------------------------------------------------------ */
/* Browser                                                             */
/* ------------------------------------------------------------------ */

export type MediaBrowserProps = {
  mode: "manage" | "pick";
  initial?: MediaListing;
  initialFolderId?: number | null;
  /** pick mode: allow choosing several files */
  multiple?: boolean;
  /** restrict the kinds that can be listed / uploaded / picked */
  accept?: MediaKind[];
  /** pick mode: called whenever the selection changes */
  onSelectionChange?: (items: MediaItem[]) => void;
  /** pick mode: double click on a file confirms immediately */
  onConfirm?: (items: MediaItem[]) => void;
  className?: string;
};

export function MediaBrowser({ mode, initial, initialFolderId = null, multiple = false, accept, onSelectionChange, onConfirm, className }: MediaBrowserProps) {
  const manage = mode === "manage";
  const onlyKind = accept?.length === 1 ? accept[0] : "";
  const [query, setQuery] = React.useState<Query>({ folderId: initial?.folder?.id ?? initialFolderId, q: "", type: onlyKind, sort: "newest" });
  const [listing, setListing] = React.useState<MediaListing>(initial ?? emptyListing);
  const [loading, startLoading] = React.useTransition();
  const [loaded, setLoaded] = React.useState(!!initial);
  const [selected, setSelected] = React.useState<Map<number, MediaItem>>(new Map());
  const [activeId, setActiveId] = React.useState<number | null>(null);
  const [uploads, setUploads] = React.useState<Upload[]>([]);
  const [dragging, setDragging] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const fileInput = React.useRef<HTMLInputElement>(null);
  const searchTimer = React.useRef<number | undefined>(undefined);
  const dragDepth = React.useRef(0);

  const active = activeId ? (listing.items.find((m) => m.id === activeId) ?? selected.get(activeId) ?? null) : null;
  const acceptAttr = accept?.length ? Object.entries(MEDIA_EXTENSIONS).filter(([, v]) => accept.includes(v.kind)).map(([e]) => `.${e}`).join(",") : MEDIA_ACCEPT;

  /* ---------- loading ---------- */

  const load = React.useCallback((next: Query, page = 1, append = false) => {
    startLoading(async () => {
      const res = await browseMediaAction({ folderId: next.folderId ?? "", q: next.q, type: next.type, sort: next.sort, page });
      if (!res.ok || !res.data) {
        toast.error(res.ok ? "بارگذاری رسانه ناموفق بود" : res.message);
        return;
      }
      const data = res.data;
      setListing((prev) => (append ? { ...data, items: [...prev.items, ...data.items.filter((i) => !prev.items.some((p) => p.id === i.id))] } : data));
      setLoaded(true);
    });
  }, []);

  // pick mode fetches on open; manage mode gets server-rendered data
  React.useEffect(() => {
    if (!initial) load(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => () => window.clearTimeout(searchTimer.current), []);

  const navigate = (patch: Partial<Query>) => {
    const next = { ...query, ...patch };
    setQuery(next);
    setActiveId(null);
    if (manage) setSelected(new Map());
    load(next);
    if (manage && "folderId" in patch) {
      const url = new URL(window.location.href);
      if (next.folderId) url.searchParams.set("folder", String(next.folderId));
      else url.searchParams.delete("folder");
      window.history.replaceState(window.history.state, "", url);
    }
  };

  const reload = () => load(query);

  /* ---------- selection ---------- */

  const emit = (map: Map<number, MediaItem>) => {
    setSelected(map);
    onSelectionChange?.([...map.values()]);
  };

  const toggle = (item: MediaItem) => {
    if (!manage && accept?.length && !accept.includes(item.type)) {
      toast.error(`در این بخش فقط ${accept.map((k) => kindLabels[k]).join(" یا ")} قابل انتخاب است`);
      return;
    }
    const map = new Map(multiple || manage ? selected : []);
    if (selected.has(item.id)) map.delete(item.id);
    else map.set(item.id, item);
    emit(map);
  };

  const onTileClick = (item: MediaItem) => {
    setActiveId(item.id);
    if (!manage) toggle(item);
  };

  /* ---------- uploads ---------- */

  const startUploads = async (files: File[]) => {
    const valid: { file: File; key: string }[] = [];
    for (const file of files) {
      const ext = extensionOf(file.name);
      const info = MEDIA_EXTENSIONS[ext];
      if (!info) {
        toast.error(`«${file.name}»: فرمت ${ext || "نامشخص"} مجاز نیست`);
        continue;
      }
      if (accept?.length && !accept.includes(info.kind)) {
        toast.error(`«${file.name}»: در این بخش فقط ${accept.map((k) => kindLabels[k]).join(" یا ")} مجاز است`);
        continue;
      }
      if (file.size > MEDIA_MAX_SIZE[info.kind]) {
        toast.error(`«${file.name}»: حجم فایل بیش از ${formatBytes(MEDIA_MAX_SIZE[info.kind])} است`);
        continue;
      }
      valid.push({ file, key: `${Date.now()}-${Math.random().toString(36).slice(2)}` });
    }
    if (!valid.length) return;

    setUploads((u) => [...u, ...valid.map(({ file, key }) => ({ key, name: file.name, progress: 0, status: "queued" as const }))]);
    const patch = (key: string, data: Partial<Upload>) => setUploads((u) => u.map((x) => (x.key === key ? { ...x, ...data } : x)));
    const folderId = query.folderId;
    const uploaded: MediaItem[] = [];

    // 3 parallel uploads
    const queue = [...valid];
    const worker = async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        patch(job.key, { status: "uploading" });
        try {
          const media = await uploadFile(job.file, folderId, (progress) => patch(job.key, { progress }));
          patch(job.key, { status: "done", progress: 100 });
          uploaded.push(media);
          setListing((l) => (l.folder?.id ?? null) === folderId && !query.q ? { ...l, items: [media, ...l.items], total: l.total + 1 } : l);
        } catch (error) {
          patch(job.key, { status: "error", error: error instanceof Error ? error.message : "خطا" });
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);

    if (uploaded.length) {
      toast.success(`${toFa(uploaded.length)} فایل آپلود شد`);
      if (!manage) {
        // newly uploaded files are selected right away
        const map = new Map(multiple ? selected : []);
        for (const m of multiple ? uploaded : uploaded.slice(-1)) map.set(m.id, m);
        emit(map);
        setActiveId(uploaded[uploaded.length - 1].id);
      }
    }
    // keep failed rows visible, clear finished ones after a moment
    window.setTimeout(() => setUploads((u) => u.filter((x) => x.status === "error" || x.status === "uploading" || x.status === "queued")), 2500);
  };

  /* ---------- drag & drop ---------- */

  const dropHandlers = {
    onDragEnter: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      dragDepth.current++;
      setDragging(true);
    },
    onDragOver: (e: React.DragEvent) => {
      if (e.dataTransfer.types.includes("Files")) e.preventDefault();
    },
    onDragLeave: () => {
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (!dragDepth.current) setDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      const files = [...e.dataTransfer.files];
      if (files.length) void startUploads(files);
    },
  };

  /* ---------- dialogs ---------- */

  const [folderDialog, setFolderDialog] = React.useState<{ mode: "create" } | { mode: "rename"; folder: MediaFolderItem } | null>(null);
  const [deleteFolder, setDeleteFolder] = React.useState<MediaFolderItem | null>(null);
  const [moveOpen, setMoveOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState<number[] | null>(null);
  const folderAction = useAction();
  const deleteAction = useAction();

  const selectedIds = [...selected.keys()];

  return (
    <div className={cn("relative flex min-h-0 flex-col", className)} {...dropHandlers}>
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <nav data-tour={manage ? "media-path" : undefined} aria-label="مسیر پوشه" className="flex min-w-0 flex-1 items-center gap-1 text-sm">
          {listing.crumbs.map((c, i) => {
            const last = i === listing.crumbs.length - 1 && !query.q;
            return (
              <React.Fragment key={c.id ?? "root"}>
                {i > 0 && <ChevronLeft className="size-3.5 shrink-0 text-muted-foreground" />}
                <button
                  type="button"
                  disabled={last}
                  onClick={() => navigate({ folderId: c.id, q: "" })}
                  className={cn("truncate rounded-lg px-2 py-1 font-bold transition", last ? "text-ink" : "text-muted-foreground hover:bg-ink/5 hover:text-ink")}
                >
                  {c.name}
                </button>
              </React.Fragment>
            );
          })}
          {query.q && (
            <>
              <ChevronLeft className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate px-2 font-bold text-ink">جستجو: «{query.q}»</span>
            </>
          )}
          {loading && <Loader2 className="ms-1 size-4 animate-spin text-muted-foreground" />}
        </nav>

        <div data-tour={manage ? "media-search" : undefined} className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              const v = e.target.value;
              setSearch(v);
              window.clearTimeout(searchTimer.current);
              searchTimer.current = window.setTimeout(() => navigate({ q: v.trim() }), 350);
            }}
            placeholder="جستجو در همه فایل‌ها…"
            aria-label="جستجو در فایل‌ها"
            className={cn(inputClass, "h-9 ps-9 text-xs")}
          />
        </div>

        {!onlyKind && (
          <NativeSelect tour={manage ? "media-type" : undefined} aria-label="نوع فایل" value={query.type} onChange={(e) => navigate({ type: e.target.value as Query["type"] })} className="h-9 w-auto text-xs">
            <option value="">همه انواع</option>
            {(accept ?? (Object.keys(kindLabels) as MediaKind[])).map((k) => (
              <option key={k} value={k}>
                {kindLabels[k]}
              </option>
            ))}
          </NativeSelect>
        )}
        <NativeSelect tour={manage ? "media-sort" : undefined} aria-label="مرتب‌سازی" value={query.sort} onChange={(e) => navigate({ sort: e.target.value as Query["sort"] })} className="h-9 w-auto text-xs">
          <option value="newest">جدیدترین</option>
          <option value="oldest">قدیمی‌ترین</option>
          <option value="name">نام فایل</option>
          <option value="size">حجم</option>
        </NativeSelect>
        <Button tour={manage ? "media-reload" : undefined} variant="ghost" size="icon-sm" onClick={reload} aria-label="بارگذاری مجدد" title="بارگذاری مجدد">
          <RefreshCw className={cn(loading && "animate-spin")} />
        </Button>
        {!query.q && (
          <Button tour={manage ? "new-folder" : undefined} variant="outline" size="sm" className="h-9" onClick={() => setFolderDialog({ mode: "create" })}>
            <FolderPlus /> پوشه جدید
          </Button>
        )}
        <Button tour={manage ? "media-upload" : undefined} size="sm" className="h-9" onClick={() => fileInput.current?.click()}>
          <UploadCloud /> آپلود فایل
        </Button>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept={acceptAttr}
          className="hidden"
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            if (files.length) void startUploads(files);
          }}
        />
      </div>

      {/* bulk bar */}
      {manage && selectedIds.length > 0 && (
        <div data-tour="media-bulk" className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-ink px-3 py-2 text-sm text-white">
          <span className="font-bold">{toFa(selectedIds.length)} فایل انتخاب شده</span>
          <span className="flex-1" />
          <Button size="sm" variant="ghost" className="text-white hover:bg-white/10 hover:text-white" onClick={() => setMoveOpen(true)}>
            <FolderInput /> انتقال
          </Button>
          <Button size="sm" variant="ghost" className="text-white hover:bg-destructive hover:text-white" onClick={() => setDeleteOpen(selectedIds)}>
            <Trash2 /> حذف
          </Button>
          <Button size="icon-sm" variant="ghost" className="text-white hover:bg-white/10 hover:text-white" aria-label="لغو انتخاب" onClick={() => emit(new Map())}>
            <X />
          </Button>
        </div>
      )}

      {/* uploads */}
      {uploads.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {uploads.map((u) => (
            <li key={u.key} className="flex items-center gap-3 rounded-xl border border-border bg-white px-3 py-2 text-xs">
              {u.status === "done" ? (
                <Check className="size-4 shrink-0 text-emerald-600" />
              ) : u.status === "error" ? (
                <X className="size-4 shrink-0 text-destructive" />
              ) : (
                <Loader2 className="size-4 shrink-0 animate-spin text-coral" />
              )}
              <span className="min-w-0 flex-1 truncate font-semibold text-ink" dir="auto">
                {u.name}
              </span>
              {u.status === "error" ? (
                <>
                  <span className="text-destructive">{u.error}</span>
                  <button type="button" className="text-muted-foreground hover:text-ink" aria-label="بستن" onClick={() => setUploads((x) => x.filter((y) => y.key !== u.key))}>
                    <X className="size-3.5" />
                  </button>
                </>
              ) : (
                <span className="flex w-32 items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <span className="block h-full rounded-full bg-coral transition-[width]" style={{ width: `${u.progress}%` }} />
                  </span>
                  <span className="w-8 text-end tabular-nums text-muted-foreground">{toFa(u.progress)}٪</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* content */}
      <div className="mt-3 flex min-h-0 flex-1 gap-4">
        <div data-tour={manage ? "media-list" : undefined} className={cn("min-h-0 min-w-0 flex-1 overflow-y-auto transition-opacity", loading && "opacity-60")}>
          {!loaded ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="aspect-square animate-pulse rounded-2xl bg-ink/[0.05]" />
              ))}
            </div>
          ) : listing.folders.length === 0 && listing.items.length === 0 ? (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex h-full min-h-64 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-white/60 p-8 text-center transition hover:border-coral/50 hover:bg-coral/[0.03]"
            >
              <span className="grid size-14 place-items-center rounded-2xl bg-coral/10 text-coral">
                <UploadCloud className="size-7" />
              </span>
              <span className="mt-4 text-sm font-extrabold text-ink">{query.q ? "فایلی با این مشخصات پیدا نشد" : "این پوشه خالی است"}</span>
              <span className="mt-1 text-xs text-muted-foreground">فایل‌ها را اینجا رها کنید یا برای انتخاب کلیک کنید</span>
            </button>
          ) : (
            <>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
                {listing.folders.map((f, i) => (
                  <FolderTile
                    tour={manage && i === 0 ? "media-folder" : undefined}
                    key={`f-${f.id}`}
                    folder={f}
                    onOpen={() => {
                      setSearch("");
                      navigate({ folderId: f.id, q: "" });
                    }}
                    onRename={() => setFolderDialog({ mode: "rename", folder: f })}
                    onDelete={() => setDeleteFolder(f)}
                  />
                ))}
                {listing.items.map((m, i) => (
                  <FileTile
                    tour={manage && i === 0 ? "media-file" : undefined}
                    key={m.id}
                    item={m}
                    manage={manage}
                    selected={selected.has(m.id)}
                    active={activeId === m.id}
                    disabled={!manage && !!accept?.length && !accept.includes(m.type)}
                    onClick={() => onTileClick(m)}
                    onToggle={() => toggle(m)}
                    onDoubleClick={() => {
                      if (manage || !onConfirm) return;
                      if (accept?.length && !accept.includes(m.type)) return;
                      const items = multiple ? [...new Map(selected).set(m.id, m).values()] : [m];
                      onConfirm(items);
                    }}
                  />
                ))}
              </div>
              {listing.page < listing.pageCount && (
                <div className="mt-5 flex justify-center">
                  <Button tour={manage ? "media-more" : undefined} variant="outline" size="sm" disabled={loading} onClick={() => load(query, listing.page + 1, true)}>
                    {loading && <Loader2 className="animate-spin" />}
                    نمایش موارد بیشتر ({toFa(listing.total - listing.items.length)} فایل دیگر)
                  </Button>
                </div>
              )}
              <p className="mt-4 text-center text-[0.7rem] text-muted-foreground">
                {toFa(listing.total)} فایل{listing.folders.length ? ` و ${toFa(listing.folders.length)} پوشه` : ""} · برای آپلود، فایل‌ها را روی این بخش رها کنید
              </p>
            </>
          )}
        </div>

        {active && (
          <DetailsPanel
            key={active.id}
            item={active}
            manage={manage}
            onClose={() => setActiveId(null)}
            onSaved={(m) => {
              setListing((l) => ({ ...l, items: l.items.map((x) => (x.id === m.id ? m : x)) }));
              if (selected.has(m.id)) emit(new Map(selected).set(m.id, m));
            }}
            onDelete={() => setDeleteOpen([active.id])}
          />
        )}
      </div>

      {/* drop overlay */}
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center rounded-2xl border-2 border-dashed border-coral bg-coral/[0.06] backdrop-blur-[1px]">
          <div className="flex flex-col items-center gap-2 text-coral">
            <UploadCloud className="size-10" />
            <span className="text-sm font-extrabold">رها کنید تا در «{listing.crumbs.at(-1)?.name}» آپلود شود</span>
          </div>
        </div>
      )}

      {/* folder create / rename */}
      <FolderDialog
        manage={manage}
        state={folderDialog}
        pending={folderAction.pending}
        errors={folderAction.errors}
        onClose={() => {
          setFolderDialog(null);
          folderAction.setErrors({});
        }}
        onSubmit={(name, slug) => {
          if (!folderDialog) return;
          folderAction.run(
            () => (folderDialog.mode === "create" ? createFolderAction({ parentId: query.folderId ?? "", name, slug }) : renameFolderAction({ id: folderDialog.folder.id, name })),
            {
              onSuccess: () => {
                setFolderDialog(null);
                reload();
              },
            },
          );
        }}
      />

      <ConfirmDialog
        open={!!deleteFolder}
        onOpenChange={(o) => !o && setDeleteFolder(null)}
        title={`حذف پوشه «${deleteFolder?.name ?? ""}»؟`}
        description="فقط پوشه‌های خالی قابل حذف هستند."
        pending={deleteAction.pending}
        onConfirm={() =>
          deleteFolder &&
          deleteAction.run(() => deleteFolderAction(deleteFolder.id), {
            onSuccess: () => {
              setDeleteFolder(null);
              reload();
            },
          })
        }
      />

      <ConfirmDialog
        open={!!deleteOpen}
        onOpenChange={(o) => !o && setDeleteOpen(null)}
        title={deleteOpen && deleteOpen.length > 1 ? `حذف ${toFa(deleteOpen.length)} فایل؟` : "حذف این فایل؟"}
        description="فایل از فضای ذخیره‌سازی حذف می‌شود و قابل بازگشت نیست. فایل‌هایی که در محصولات یا مطالب استفاده شده‌اند حذف نمی‌شوند."
        pending={deleteAction.pending}
        onConfirm={() =>
          deleteOpen &&
          deleteAction.run(() => deleteMediaAction(deleteOpen), {
            onSuccess: () => {
              const ids = new Set(deleteOpen);
              setDeleteOpen(null);
              setActiveId((a) => (a && ids.has(a) ? null : a));
              emit(new Map([...selected].filter(([id]) => !ids.has(id))));
              reload();
            },
          })
        }
      />

      <MoveDialog
        open={moveOpen}
        count={selectedIds.length}
        currentFolderId={query.folderId}
        onClose={() => setMoveOpen(false)}
        onMoved={() => {
          setMoveOpen(false);
          emit(new Map());
          reload();
        }}
        ids={selectedIds}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tiles                                                               */
/* ------------------------------------------------------------------ */

function FolderTile({ tour, folder, onOpen, onRename, onDelete }: { tour?: string; folder: MediaFolderItem; onOpen: () => void; onRename: () => void; onDelete: () => void }) {
  return (
    <div data-tour={tour} className="group relative">
      <button
        type="button"
        onClick={onOpen}
        className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-white p-3 text-center transition hover:-translate-y-0.5 hover:border-coral/40 hover:shadow-[0_12px_30px_-18px_rgba(31,25,21,0.45)]"
      >
        <span className="relative">
          <Folder className="size-12 fill-apricot/40 text-apricot" strokeWidth={1.4} />
        </span>
        <span className="line-clamp-2 text-xs font-extrabold text-ink">{folder.name}</span>
        <span className="text-[0.65rem] text-muted-foreground">
          {toFa(folder.filesCount)} فایل{folder.foldersCount ? ` · ${toFa(folder.foldersCount)} پوشه` : ""}
        </span>
      </button>
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`گزینه‌های پوشه ${folder.name}`}
            className="absolute end-1.5 top-1.5 grid size-7 place-items-center rounded-lg text-muted-foreground opacity-0 transition hover:bg-ink/5 hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100"
          >
            <MoreVertical className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
          <DropdownMenuItem onSelect={onRename}>
            <Pencil /> تغییر نام
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={onDelete}>
            <Trash2 /> حذف پوشه
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function MediaPreview({ item, className, sizes = "160px" }: { item: Pick<MediaItem, "url" | "type" | "extension" | "alt" | "fileName">; className?: string; sizes?: string }) {
  if (item.type === "image") {
    return (
      <span className={cn("relative block overflow-hidden bg-[repeating-conic-gradient(#f1ebe3_0_25%,#fff_0_50%)] bg-[length:16px_16px]", className)}>
        <Image src={item.url} alt={item.alt ?? ""} fill sizes={sizes} className="object-cover" unoptimized={item.extension === "gif"} />
      </span>
    );
  }
  const Icon = kindIcons[item.type];
  return (
    <span className={cn("flex flex-col items-center justify-center gap-1.5 bg-sand/60 text-ink/60", className)}>
      <Icon className="size-8" strokeWidth={1.5} />
      <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[0.6rem] font-black uppercase tracking-wider">{item.extension}</span>
    </span>
  );
}

function FileTile({
  tour,
  item,
  manage,
  selected,
  active,
  disabled,
  onClick,
  onToggle,
  onDoubleClick,
}: {
  tour?: string;
  item: MediaItem;
  manage: boolean;
  selected: boolean;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
  onToggle: () => void;
  onDoubleClick: () => void;
}) {
  return (
    <div data-tour={tour} className={cn("group relative", disabled && "opacity-40")}>
      <button
        type="button"
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        aria-pressed={selected}
        title={item.fileName}
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-2xl border bg-white text-start transition",
          selected ? "border-coral ring-2 ring-coral" : active ? "border-ink/40 ring-2 ring-ink/15" : "border-border hover:border-ink/25",
        )}
      >
        <MediaPreview item={item} className="aspect-square w-full" />
        <span className="flex items-center gap-1.5 px-2.5 py-2">
          <span className="min-w-0 flex-1 truncate text-[0.7rem] font-bold text-ink" dir="ltr">
            {item.fileName}
          </span>
        </span>
      </button>
      {/* selection checkbox (bulk actions in manage mode) */}
      {(manage || selected) && (
        <button
          type="button"
          role="checkbox"
          aria-checked={selected}
          aria-label={selected ? "لغو انتخاب" : "انتخاب"}
          onClick={onToggle}
          className={cn(
            "absolute start-2 top-2 grid size-6 place-items-center rounded-lg border-2 shadow-sm transition",
            selected ? "border-coral bg-coral text-white" : "border-white bg-white/80 text-transparent opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
          )}
        >
          <Check className="size-3.5" strokeWidth={3} />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Details panel                                                       */
/* ------------------------------------------------------------------ */

function DetailsPanel({
  item,
  manage,
  onClose,
  onSaved,
  onDelete,
}: {
  item: MediaItem;
  manage: boolean;
  onClose: () => void;
  onSaved: (m: MediaItem) => void;
  onDelete: () => void;
}) {
  const [title, setTitle] = React.useState(item.title ?? "");
  const [alt, setAlt] = React.useState(item.alt ?? "");
  const [fileName, setFileName] = React.useState(item.fileName.replace(/\.[^.]+$/, ""));
  const [uses, setUses] = React.useState<{ kind: string; label: string; href: string }[] | null>(null);
  const save = useAction();

  React.useEffect(() => {
    if (!manage) return;
    let alive = true;
    mediaUsageAction(item.id).then((u) => alive && setUses(u));
    return () => {
      alive = false;
    };
  }, [item.id, manage]);

  const fullUrl = typeof window === "undefined" ? item.url : new URL(item.url, window.location.origin).toString();
  const dirty = title !== (item.title ?? "") || alt !== (item.alt ?? "") || (manage && fileName !== item.fileName.replace(/\.[^.]+$/, ""));

  return (
    <aside className="hidden w-72 shrink-0 flex-col overflow-y-auto rounded-2xl border border-border bg-white md:flex xl:w-80">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <h3 className="text-sm font-extrabold text-ink">جزئیات فایل</h3>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="بستن جزئیات">
          <X />
        </Button>
      </div>
      <div className="p-4">
        {item.type === "video" ? (
          <video src={item.url} controls preload="metadata" className="aspect-video w-full rounded-xl bg-ink" />
        ) : item.type === "audio" ? (
          <audio src={item.url} controls preload="none" className="w-full" />
        ) : (
          <MediaPreview item={item} className="aspect-[4/3] w-full rounded-xl" sizes="320px" />
        )}

        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs">
          <dt className="text-muted-foreground">نوع</dt>
          <dd className="font-semibold text-ink">
            {kindLabels[item.type]} · <span className="uppercase">{item.extension}</span>
          </dd>
          <dt className="text-muted-foreground">حجم</dt>
          <dd className="font-semibold text-ink" dir="ltr">
            {formatBytes(item.size)}
          </dd>
          {item.width && item.height && (
            <>
              <dt className="text-muted-foreground">ابعاد</dt>
              <dd className="font-semibold text-ink" dir="ltr">
                {item.width} × {item.height}
              </dd>
            </>
          )}
          <dt className="text-muted-foreground">آپلود</dt>
          <dd className="font-semibold text-ink">{faDateTime(item.createdAt)}</dd>
          <dt className="text-muted-foreground">نام اصلی</dt>
          <dd className="truncate font-semibold text-ink" dir="auto" title={item.originalName}>
            {item.originalName}
          </dd>
        </dl>

        <div className="mt-4 flex items-center gap-1.5 rounded-xl bg-cream/70 p-1.5 ps-3">
          <span className="min-w-0 flex-1 truncate text-[0.7rem] text-ink/70" dir="ltr" title={fullUrl}>
            {item.url}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="کپی نشانی"
            title="کپی نشانی"
            onClick={() => navigator.clipboard.writeText(fullUrl).then(() => toast.success("نشانی فایل کپی شد"))}
          >
            <Copy />
          </Button>
          <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label="باز کردن فایل" title="باز کردن فایل" className="grid size-8 place-items-center rounded-lg text-ink/70 hover:bg-ink/5 hover:text-ink">
            <ExternalLink className="size-4" />
          </a>
        </div>

        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            save.run(() => updateMediaAction({ id: item.id, title, alt, ...(manage && { fileName }) }), { onSuccess: (m) => m && onSaved(m) });
          }}
        >
          {item.type === "image" && (
            <Field label="متن جایگزین (alt)" hint="برای سئو و دسترسی‌پذیری؛ تصویر را در یک جمله توصیف کنید." error={save.errors.alt}>
              <Textarea value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={255} className="min-h-16 text-xs" />
            </Field>
          )}
          <Field label="عنوان" error={save.errors.title}>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} className="h-9 text-xs" />
          </Field>
          {manage && (
            <Field label="نام فایل در نشانی" hint="با تغییر نام، نشانی فایل در متن محصولات و مطالب هم به‌روز می‌شود." error={save.errors.fileName}>
              <div className="flex items-center gap-1" dir="ltr">
                <Input value={fileName} onChange={(e) => setFileName(e.target.value)} onBlur={() => setFileName((v) => slugifySegment(v, 80) || v)} maxLength={80} className="h-9 text-xs" />
                <span className="text-xs text-muted-foreground">.{item.extension}</span>
              </div>
            </Field>
          )}
          <Button type="submit" size="sm" className="w-full" disabled={!dirty || save.pending}>
            {save.pending && <Loader2 className="animate-spin" />}
            ذخیره تغییرات
          </Button>
        </form>

        {manage && (
          <div className="mt-5 border-t border-border/70 pt-4">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-ink">
              <ArrowDownUp className="size-3.5" /> محل‌های استفاده
            </p>
            {uses === null ? (
              <p className="mt-2 text-xs text-muted-foreground">در حال بررسی…</p>
            ) : uses.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">این فایل هنوز جایی استفاده نشده است.</p>
            ) : (
              <ul className="mt-2 space-y-1">
                {uses.map((u, i) => (
                  <li key={i}>
                    <a href={u.href} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-ink/5">
                      <span className="rounded-md bg-ink/5 px-1.5 py-0.5 text-[0.65rem] font-bold text-muted-foreground">{u.kind}</span>
                      <span className="truncate font-semibold text-ink">{u.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="danger" size="sm" className="mt-4 w-full" onClick={onDelete} disabled={!!uses?.length}>
              <Trash2 /> حذف فایل
            </Button>
            {!!uses?.length && <p className="mt-1.5 text-center text-[0.65rem] text-muted-foreground">فایل در حال استفاده قابل حذف نیست</p>}
          </div>
        )}
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Dialogs                                                             */
/* ------------------------------------------------------------------ */

function FolderDialog({
  manage,
  state,
  pending,
  errors,
  onClose,
  onSubmit,
}: {
  manage: boolean;
  state: { mode: "create" } | { mode: "rename"; folder: MediaFolderItem } | null;
  pending: boolean;
  errors: Record<string, string>;
  onClose: () => void;
  onSubmit: (name: string, slug: string) => void;
}) {
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [prev, setPrev] = React.useState(state);

  // reset fields whenever the dialog is opened for a different target
  if (state !== prev) {
    setPrev(state);
    setName(state?.mode === "rename" ? state.folder.name : "");
    setSlug(state?.mode === "rename" ? state.folder.slug : "");
    setSlugTouched(false);
  }

  const creating = state?.mode === "create";
  const effectiveSlug = slugTouched ? slug : slugifySegment(name);

  return (
    <Modal
      open={!!state}
      onOpenChange={(o) => !o && onClose()}
      size="sm"
      title={creating ? "پوشه جدید" : "تغییر نام پوشه"}
      description={creating ? "نشانی پوشه بخشی از نشانی فایل‌های داخل آن خواهد بود." : "فقط نام نمایشی تغییر می‌کند؛ نشانی فایل‌ها ثابت می‌ماند."}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form="folder-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {creating ? "ساخت پوشه" : "ذخیره"}
          </Button>
        </>
      }
    >
      <form
        id="folder-form"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(name.trim(), effectiveSlug);
        }}
      >
        <Field tour={manage && creating ? "folder-name" : undefined} label="نام پوشه" required error={errors.name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus placeholder="مثلاً تصاویر محصولات" />
        </Field>
        {creating && (
          <Field tour={manage ? "folder-slug" : undefined} label="نشانی (انگلیسی)" required error={errors.slug} hint="فقط حروف کوچک انگلیسی، عدد و خط تیره">
            <Input
              dir="ltr"
              value={effectiveSlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
              }}
              maxLength={60}
              placeholder="product-images"
            />
          </Field>
        )}
      </form>
    </Modal>
  );
}

function MoveDialog({
  open,
  ids,
  count,
  currentFolderId,
  onClose,
  onMoved,
}: {
  open: boolean;
  ids: number[];
  count: number;
  currentFolderId: number | null;
  onClose: () => void;
  onMoved: () => void;
}) {
  const [options, setOptions] = React.useState<{ id: number; label: string; path: string; depth: number }[] | null>(null);
  const [target, setTarget] = React.useState<string>("");
  const move = useAction();

  React.useEffect(() => {
    if (!open) return;
    let alive = true;
    folderOptionsAction().then((o) => alive && setOptions(o));
    return () => {
      alive = false;
    };
  }, [open]);

  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && onClose()}
      size="sm"
      title={`انتقال ${toFa(count)} فایل`}
      description="نشانی فایل‌ها تغییر می‌کند و در متن محصولات و مطالب به‌صورت خودکار به‌روز می‌شود."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={move.pending}>
            انصراف
          </Button>
          <Button
            disabled={move.pending || target === String(currentFolderId ?? "")}
            onClick={() => move.run(() => moveMediaAction({ ids, folderId: target }), { onSuccess: onMoved })}
          >
            {move.pending && <Loader2 className="animate-spin" />}
            انتقال
          </Button>
        </>
      }
    >
      <Field label="پوشه مقصد">
        <NativeSelect value={target} onChange={(e) => setTarget(e.target.value)} disabled={!options}>
          <option value="">ریشه (رسانه)</option>
          {options?.map((o) => (
            <option key={o.id} value={o.id}>
              {"  ".repeat(o.depth)}
              {o.label} — /{o.path}
            </option>
          ))}
        </NativeSelect>
      </Field>
    </Modal>
  );
}
