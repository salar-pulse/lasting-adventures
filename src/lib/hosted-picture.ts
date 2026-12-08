import "server-only";

import hostedPictures from "@/content/hosted-pictures.json";
import { pictureFileName } from "@/lib/picture-file";

const hostedNames = new Set(hostedPictures);
const marker = "/wp-content/uploads/";

const documents: Record<string, string> = {
  "2022/02/airportpublictransit.pdf": "/documents/airport-public-transit.pdf",
  "2022/02/lasting-adventures-registration-form.pdf": "/documents/registration-form.pdf",
};

function localUpload(uploadsPath: string) {
  const clean = uploadsPath.replace(/&amp;/g, "&").replace(/\/+$/, "").split("?")[0] ?? "";
  const doc = documents[clean.toLowerCase()];
  if (doc) return doc;
  const name = pictureFileName(clean);
  if (name && hostedNames.has(name)) return `/pictures/${name}`;
  return "";
}

/** Point a saved address at the file on this server. Drop addresses that still name the old uploads folder. */
export function hostedPictureUrl(url: string) {
  const start = url.indexOf(marker);
  if (start === -1) return url;
  return localUpload(url.slice(start + marker.length));
}

/** Remove old upload addresses from page HTML, using the copy on this server when one exists. */
export function hostedPictureHtml(html: string) {
  if (!html.includes("wp-content")) return html;
  let next = html.replace(/(?:https?:)?\/\/[^"'\\\s>]*\/wp-content\/uploads\/([^"'\\\s>]+)/gi, (_full, uploadsPath: string) => localUpload(uploadsPath));
  next = next.replace(/(?<=["'])\/wp-content\/uploads\/([^"'\\\s>]+)/gi, (_full, uploadsPath: string) => localUpload(uploadsPath));
  next = next.replace(/<img\b[^>]*\bsrc=["']\s*["'][^>]*>/gi, "");
  next = next.replace(/<a\b[^>]*\bhref=["']\s*["'][^>]*>([\s\S]*?)<\/a>/gi, "$1");
  return next;
}
