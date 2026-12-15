"use client";

import * as React from "react";
import { EditorContent, mergeAttributes, Node, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import Youtube from "@tiptap/extension-youtube";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Columns3,
  Eraser,
  Film,
  Heading2,
  Heading3,
  Heading4,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Palette,
  Pilcrow,
  Quote,
  Redo2,
  Rows3,
  SquareCode,
  Strikethrough,
  Table2,
  TableCellsMerge,
  TableCellsSplit,
  Trash2,
  Underline,
  Undo2,
  MonitorPlay as YoutubeIcon,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Modal } from "./controls";
import { MediaPickerDialog } from "./media/media-picker";
import { Button, Field, Input } from "./ui";

/** <video> from the media library (sanitized on the server like everything else). */
const Video = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: null }, poster: { default: null } };
  },
  parseHTML() {
    return [{ tag: "video[src]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["video", mergeAttributes({ controls: "true", preload: "metadata" }, HTMLAttributes)];
  },
});

const COLORS = ["#1f1915", "#f4502c", "#d63d1c", "#ff9a6c", "#2f855a", "#2b6cb0", "#6b46c1", "#7b6f66"];
const HIGHLIGHTS = ["#ffe3d5", "#fff1a8", "#d9f99d", "#cffafe", "#ede9fe"];

export function RichEditor({
  value,
  onChange,
  placeholder = "متن را اینجا بنویسید…",
  minHeight = "22rem",
  invalid,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  invalid?: boolean;
}) {
  const [fullscreen, setFullscreen] = React.useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: "noopener noreferrer nofollow", target: null } },
      }),
      Image.configure({ HTMLAttributes: { loading: "lazy" } }),
      Video,
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["right", "center", "left", "justify"], defaultAlignment: "right" }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Youtube.configure({ nocookie: true, width: 640, height: 360, HTMLAttributes: { class: "video-embed" } }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content: value,
    editorProps: { attributes: { class: "rich-content rich-editor-body", dir: "rtl" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  // keep the editor in sync when the value is replaced from outside (e.g. form reset)
  React.useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if (value !== current) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  React.useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFullscreen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [fullscreen]);

  return (
    <div
      aria-invalid={invalid}
      className={cn(
        "rich-editor flex flex-col overflow-hidden rounded-xl border border-border bg-white transition focus-within:border-coral focus-within:ring-4 focus-within:ring-coral/15 aria-invalid:border-destructive/60",
        fullscreen && "fixed inset-3 z-50 shadow-[0_40px_120px_-30px_rgba(31,25,21,0.55)] md:inset-8",
      )}
    >
      {editor ? <Toolbar editor={editor} fullscreen={fullscreen} onFullscreen={() => setFullscreen((f) => !f)} /> : <div className="h-11 border-b border-border/70 bg-cream/50" />}
      <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-4", !fullscreen && "max-h-[70svh]")} style={{ minHeight }} onClick={() => editor?.chain().focus().run()}>
        <EditorContent editor={editor} />
      </div>
      {editor && <Footer editor={editor} />}
    </div>
  );
}

function Footer({ editor }: { editor: Editor }) {
  const { words, chars } = useEditorState({
    editor,
    selector: ({ editor: e }) => ({ words: e.storage.characterCount.words() as number, chars: e.storage.characterCount.characters() as number }),
  });
  return (
    <div className="flex items-center justify-end gap-3 border-t border-border/60 bg-cream/30 px-4 py-1.5 text-[0.7rem] text-muted-foreground">
      <span>{toFa(words)} کلمه</span>
      <span>{toFa(chars)} کاراکتر</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar                                                             */
/* ------------------------------------------------------------------ */

function Tool({ active, disabled, onClick, label, children }: { active?: boolean; disabled?: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-lg text-ink/70 transition hover:bg-ink/5 hover:text-ink disabled:opacity-30 [&_svg]:size-4",
        active && "bg-coral/10 text-coral hover:bg-coral/15 hover:text-coral",
      )}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-0.5 h-5 w-px shrink-0 bg-border" />;

function Toolbar({ editor, fullscreen, onFullscreen }: { editor: Editor; fullscreen: boolean; onFullscreen: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      table: e.isActive("table"),
      align: (["right", "center", "left", "justify"] as const).find((a) => e.isActive({ textAlign: a })) ?? "right",
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
      color: (e.getAttributes("textStyle").color as string | undefined) ?? null,
    }),
  });
  const [imageOpen, setImageOpen] = React.useState(false);
  const [videoOpen, setVideoOpen] = React.useState(false);
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [ytOpen, setYtOpen] = React.useState(false);
  const chain = () => editor.chain().focus();

  return (
    <div className="sticky top-0 z-10 border-b border-border/70 bg-cream/60 backdrop-blur">
      <div className="no-scrollbar flex items-center gap-0.5 overflow-x-auto px-2 py-1.5">
        <Tool label="بازگشت" disabled={!s.canUndo} onClick={() => chain().undo().run()}>
          <Undo2 />
        </Tool>
        <Tool label="انجام مجدد" disabled={!s.canRedo} onClick={() => chain().redo().run()}>
          <Redo2 />
        </Tool>
        <Sep />
        <Tool label="متن عادی" active={!s.h2 && !s.h3 && !s.h4} onClick={() => chain().setParagraph().run()}>
          <Pilcrow />
        </Tool>
        <Tool label="تیتر ۲" active={s.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
          <Heading2 />
        </Tool>
        <Tool label="تیتر ۳" active={s.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
          <Heading3 />
        </Tool>
        <Tool label="تیتر ۴" active={s.h4} onClick={() => chain().toggleHeading({ level: 4 }).run()}>
          <Heading4 />
        </Tool>
        <Sep />
        <Tool label="پررنگ" active={s.bold} onClick={() => chain().toggleBold().run()}>
          <Bold />
        </Tool>
        <Tool label="مورب" active={s.italic} onClick={() => chain().toggleItalic().run()}>
          <Italic />
        </Tool>
        <Tool label="زیرخط" active={s.underline} onClick={() => chain().toggleUnderline().run()}>
          <Underline />
        </Tool>
        <Tool label="خط‌خورده" active={s.strike} onClick={() => chain().toggleStrike().run()}>
          <Strikethrough />
        </Tool>
        <Tool label="کد" active={s.code} onClick={() => chain().toggleCode().run()}>
          <Code />
        </Tool>

        <DropdownMenu dir="rtl" modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" title="رنگ متن" aria-label="رنگ متن" onMouseDown={(e) => e.preventDefault()} className="relative grid size-8 shrink-0 place-items-center rounded-lg text-ink/70 hover:bg-ink/5">
              <Palette className="size-4" />
              <span className="absolute bottom-1 h-0.5 w-4 rounded-full" style={{ background: s.color ?? "#1f1915" }} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-auto p-2" onCloseAutoFocus={(e) => e.preventDefault()}>
            <p className="px-1 pb-1.5 text-[0.7rem] font-bold text-muted-foreground">رنگ متن</p>
            <div className="grid grid-cols-4 gap-1.5">
              {COLORS.map((c) => (
                <button key={c} type="button" aria-label={c} onClick={() => chain().setColor(c).run()} className="size-7 rounded-lg border border-black/10" style={{ background: c }} />
              ))}
            </div>
            <p className="px-1 pb-1.5 pt-2.5 text-[0.7rem] font-bold text-muted-foreground">رنگ پس‌زمینه</p>
            <div className="grid grid-cols-5 gap-1.5">
              {HIGHLIGHTS.map((c) => (
                <button key={c} type="button" aria-label={c} onClick={() => chain().toggleHighlight({ color: c }).run()} className="size-7 rounded-lg border border-black/10" style={{ background: c }} />
              ))}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => chain().unsetColor().unsetHighlight().run()}>
              <Eraser /> حذف رنگ‌ها
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tool label="هایلایت" onClick={() => chain().toggleHighlight({ color: HIGHLIGHTS[0] }).run()}>
          <Highlighter />
        </Tool>
        <Sep />
        <Tool label="راست‌چین" active={s.align === "right"} onClick={() => chain().setTextAlign("right").run()}>
          <AlignRight />
        </Tool>
        <Tool label="وسط‌چین" active={s.align === "center"} onClick={() => chain().setTextAlign("center").run()}>
          <AlignCenter />
        </Tool>
        <Tool label="چپ‌چین" active={s.align === "left"} onClick={() => chain().setTextAlign("left").run()}>
          <AlignLeft />
        </Tool>
        <Tool label="تراز دوطرفه" active={s.align === "justify"} onClick={() => chain().setTextAlign("justify").run()}>
          <AlignJustify />
        </Tool>
        <Sep />
        <Tool label="فهرست نقطه‌ای" active={s.bullet} onClick={() => chain().toggleBulletList().run()}>
          <List />
        </Tool>
        <Tool label="فهرست شماره‌دار" active={s.ordered} onClick={() => chain().toggleOrderedList().run()}>
          <ListOrdered />
        </Tool>
        <Tool label="نقل‌قول" active={s.quote} onClick={() => chain().toggleBlockquote().run()}>
          <Quote />
        </Tool>
        <Tool label="بلوک کد" active={s.codeBlock} onClick={() => chain().toggleCodeBlock().run()}>
          <SquareCode />
        </Tool>
        <Tool label="خط جداکننده" onClick={() => chain().setHorizontalRule().run()}>
          <Minus />
        </Tool>
        <Sep />
        <Tool label="لینک" active={s.link} onClick={() => setLinkOpen(true)}>
          <Link2 />
        </Tool>
        {s.link && (
          <Tool label="حذف لینک" onClick={() => chain().extendMarkRange("link").unsetLink().run()}>
            <Link2Off />
          </Tool>
        )}
        <Tool label="تصویر از رسانه" onClick={() => setImageOpen(true)}>
          <ImagePlus />
        </Tool>
        <Tool label="ویدیو از رسانه" onClick={() => setVideoOpen(true)}>
          <Film />
        </Tool>
        <Tool label="ویدیوی یوتیوب" onClick={() => setYtOpen(true)}>
          <YoutubeIcon />
        </Tool>
        <Tool label="جدول" active={s.table} onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
          <Table2 />
        </Tool>
        <Sep />
        <Tool label="پاک کردن قالب‌بندی" onClick={() => chain().unsetAllMarks().clearNodes().run()}>
          <Eraser />
        </Tool>
        <span className="flex-1" />
        <Tool label={fullscreen ? "خروج از تمام‌صفحه" : "تمام‌صفحه"} onClick={onFullscreen}>
          {fullscreen ? <Minimize2 /> : <Maximize2 />}
        </Tool>
      </div>

      {s.table && (
        <div className="no-scrollbar flex items-center gap-0.5 overflow-x-auto border-t border-border/60 bg-white/70 px-2 py-1">
          <span className="me-1 shrink-0 text-[0.7rem] font-bold text-muted-foreground">جدول:</span>
          <Tool label="افزودن سطر بالا" onClick={() => chain().addRowBefore().run()}>
            <Rows3 className="-scale-y-100" />
          </Tool>
          <Tool label="افزودن سطر پایین" onClick={() => chain().addRowAfter().run()}>
            <Rows3 />
          </Tool>
          <Tool label="افزودن ستون قبل" onClick={() => chain().addColumnBefore().run()}>
            <Columns3 />
          </Tool>
          <Tool label="افزودن ستون بعد" onClick={() => chain().addColumnAfter().run()}>
            <Columns3 className="-scale-x-100" />
          </Tool>
          <Sep />
          <Tool label="ادغام خانه‌ها" onClick={() => chain().mergeCells().run()}>
            <TableCellsMerge />
          </Tool>
          <Tool label="تقسیم خانه" onClick={() => chain().splitCell().run()}>
            <TableCellsSplit />
          </Tool>
          <Tool label="سطر عنوان" onClick={() => chain().toggleHeaderRow().run()}>
            <Heading4 />
          </Tool>
          <Sep />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => chain().deleteRow().run()} className="h-7 shrink-0 rounded-lg px-2 text-[0.7rem] font-bold text-ink/70 hover:bg-ink/5">
            حذف سطر
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => chain().deleteColumn().run()} className="h-7 shrink-0 rounded-lg px-2 text-[0.7rem] font-bold text-ink/70 hover:bg-ink/5">
            حذف ستون
          </button>
          <Tool label="حذف جدول" onClick={() => chain().deleteTable().run()}>
            <Trash2 className="text-destructive" />
          </Tool>
        </div>
      )}

      <MediaPickerDialog
        open={imageOpen}
        onOpenChange={setImageOpen}
        multiple
        accept={["image"]}
        title="درج تصویر در متن"
        onPick={(items) => {
          let c = chain();
          for (const m of items) c = c.setImage({ src: m.url, alt: m.alt ?? "", title: m.title ?? undefined });
          c.run();
        }}
      />
      <MediaPickerDialog
        open={videoOpen}
        onOpenChange={setVideoOpen}
        accept={["video"]}
        title="درج ویدیو در متن"
        onPick={(items) => items[0] && chain().insertContent({ type: "video", attrs: { src: items[0].url } }).run()}
      />
      <LinkDialog open={linkOpen} onOpenChange={setLinkOpen} editor={editor} />
      <YoutubeDialog open={ytOpen} onOpenChange={setYtOpen} editor={editor} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dialogs                                                             */
/* ------------------------------------------------------------------ */

function safeHref(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  if (/^(mailto:|tel:)/i.test(v)) return v;
  const withProto = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withProto);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function LinkDialog({ open, onOpenChange, editor }: { open: boolean; onOpenChange: (o: boolean) => void; editor: Editor }) {
  const [href, setHref] = React.useState("");
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState("");
  const [wasOpen, setWasOpen] = React.useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setHref((editor.getAttributes("link").href as string | undefined) ?? "");
      const { from, to } = editor.state.selection;
      setText(editor.state.doc.textBetween(from, to, " "));
      setError("");
    }
  }

  const apply = () => {
    const url = safeHref(href);
    if (!url) {
      setError("نشانی معتبر نیست");
      return;
    }
    const { empty } = editor.state.selection;
    const chain = editor.chain().focus();
    if (empty && !editor.isActive("link")) {
      chain.insertContent({ type: "text", text: text.trim() || url, marks: [{ type: "link", attrs: { href: url } }] }).run();
    } else {
      chain.extendMarkRange("link").setLink({ href: url }).run();
    }
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title="افزودن لینک"
      description="لینک‌های خارجی به‌صورت خودکار در زبانه‌ی جدید و با nofollow باز می‌شوند."
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            انصراف
          </Button>
          <Button onClick={apply}>ثبت لینک</Button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
      >
        <Field label="نشانی" required error={error} hint="مثال: /products یا https://example.com">
          <Input dir="ltr" value={href} onChange={(e) => setHref(e.target.value)} autoFocus placeholder="https://" />
        </Field>
        {editor.state.selection.empty && !editor.isActive("link") && (
          <Field label="متن لینک">
            <Input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} />
          </Field>
        )}
      </form>
    </Modal>
  );
}

function YoutubeDialog({ open, onOpenChange, editor }: { open: boolean; onOpenChange: (o: boolean) => void; editor: Editor }) {
  const [url, setUrl] = React.useState("");
  const [error, setError] = React.useState("");
  const apply = () => {
    if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(url.trim())) {
      setError("نشانی ویدیوی یوتیوب معتبر نیست");
      return;
    }
    editor.chain().focus().setYoutubeVideo({ src: url.trim() }).run();
    setUrl("");
    setError("");
    onOpenChange(false);
  };
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title="درج ویدیوی یوتیوب"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            انصراف
          </Button>
          <Button onClick={apply}>درج ویدیو</Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
      >
        <Field label="نشانی ویدیو" required error={error}>
          <Input dir="ltr" value={url} onChange={(e) => setUrl(e.target.value)} autoFocus placeholder="https://www.youtube.com/watch?v=…" />
        </Field>
      </form>
    </Modal>
  );
}
