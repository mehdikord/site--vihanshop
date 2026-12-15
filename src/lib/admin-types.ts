/** Serializable shapes passed from admin Server Components / Actions to client components. */

import type { MediaKind } from "./media";

export type MediaItem = {
  id: number;
  url: string;
  path: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  extension: string;
  type: MediaKind;
  size: number;
  width: number | null;
  height: number | null;
  title: string | null;
  alt: string | null;
  folderId: number | null;
  createdAt: string;
};

export type MediaFolderItem = {
  id: number;
  name: string;
  slug: string;
  path: string;
  parentId: number | null;
  filesCount: number;
  foldersCount: number;
};

export type MediaCrumb = { id: number | null; name: string };

export type MediaListing = {
  folder: MediaFolderItem | null;
  crumbs: MediaCrumb[];
  folders: MediaFolderItem[];
  items: MediaItem[];
  total: number;
  page: number;
  pageCount: number;
};

/** A media reference held by a form (image fields, galleries). */
export type MediaRef = Pick<MediaItem, "id" | "url" | "alt" | "width" | "height" | "type" | "fileName">;

export const toMediaRef = (m: MediaItem | MediaRef): MediaRef => ({
  id: m.id,
  url: m.url,
  alt: m.alt,
  width: m.width,
  height: m.height,
  type: m.type,
  fileName: m.fileName,
});
