import "server-only";
import sanitizeHtml from "sanitize-html";

/** Limpia el HTML escrito por docentes antes de guardarlo o enviarlo al navegador. */
export function sanitizarHtml(html: string | null | undefined): string {
  if (!html) return "";
  return sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img", "h1", "h2", "h3", "h4", "figure", "figcaption", "mark", "u", "s", "sup", "sub",
    ],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      "*": ["class", "style"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
    },
    allowedStyles: {
      "*": {
        color: [/^#[0-9a-f]{3,8}$/i, /^rgb\([\d\s,%.]+\)$/i],
        "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgb\([\d\s,%.]+\)$/i],
        "text-align": [/^(left|right|center|justify)$/],
        "font-weight": [/^\d{3}$|^bold$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
    },
  });
}
