import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * Whitelist sanitizer for HTML produced by the admin rich text editor.
 * Everything is sanitized on write, so the storefront can render it as-is.
 */
const options: sanitizeHtml.IOptions = {
  allowedTags: [
    "h2", "h3", "h4", "p", "br", "hr", "strong", "b", "em", "i", "u", "s", "mark", "span", "sub", "sup",
    "blockquote", "code", "pre", "ul", "ol", "li", "a", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td", "colgroup", "col",
    "div", "iframe", "video", "source",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "title"],
    img: ["src", "alt", "title", "width", "height", "loading", "data-media-id"],
    video: ["src", "controls", "poster", "width", "height", "preload"],
    source: ["src", "type"],
    iframe: ["src", "width", "height", "allowfullscreen", "frameborder", "allow", "title"],
    th: ["colspan", "rowspan", "colwidth", "style"],
    td: ["colspan", "rowspan", "colwidth", "style"],
    col: ["style", "span"],
    span: ["style"],
    mark: ["data-color", "style"],
    p: ["style"],
    h2: ["style", "id"],
    h3: ["style", "id"],
    h4: ["style", "id"],
    div: ["data-youtube-video", "class"],
    "*": ["dir"],
  },
  allowedStyles: {
    "*": {
      "text-align": [/^(left|right|center|justify)$/],
      color: [/^#[0-9a-f]{3,8}$/i, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/],
      "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/],
      "min-width": [/^\d+px$/],
      width: [/^\d+px$/],
    },
  },
  allowedClasses: { div: ["video-embed"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  // only YouTube / Aparat embeds
  allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "www.aparat.com"],
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? "";
      const external = /^https?:\/\//i.test(href);
      return {
        tagName,
        attribs: external ? { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" } : { ...attribs, rel: attribs.rel ?? "" },
      };
    },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
  },
};

export function sanitizeRichText(html: string | null | undefined): string {
  if (!html) return "";
  const clean = sanitizeHtml(html, options).trim();
  // an editor with nothing typed produces "<p></p>"
  return clean.replace(/^(<p><\/p>\s*)+$/g, "");
}

export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}
