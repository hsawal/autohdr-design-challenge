import React from "react";
import data from "./sample-data.json";

// Real data for the #/design-system showcase, generated from this project's data.js, catalog.json and
// assets by sample-data.gen.cjs. No placeholder art or text.
export const DATA = data;
export const FS = data.fiveShot; // Five Shot Sunlit Architecture Montage and its five inputs
export const PHOTOS = FS.inputs.map((i) => i.src);
export const LABELS = FS.inputs.map((i) => i.name);

// Upload slots in the shape MentionField and PromptInput expect.
export const SLOTS = FS.inputs.map((i, n) => ({ id: `slot-${n}`, index: n + 1, label: i.name, description: i.description, thumb: i.src, alt: i.alt }));

// "Pick from your shoots": the real shoots, original photos.
export const SHOOTS = data.shoots.map((s) => ({ id: s.id, name: s.name, photos: s.assets.map((a) => ({ src: a.before, alt: `${s.name}, before editing` })) }));

// Edited results with their shoot, author and tool.
export const ALL_ASSETS = data.shoots.flatMap((s) => s.assets.map((a) => ({ ...a, shoot: s.name, author: s.author })));

// A raw to edit pair from assets/images/models/raw-to-edit-cards.
export const PAIR = { ...data.pairs[0], name: "Aura" };

export function Section({ id, title, note, children }) {
  return (
    <section className="dsx__section" aria-labelledby={`dsx-${id}`}>
      <h2 id={`dsx-${id}`} className="dsx__h2">{title}</h2>
      {note && <p className="dsx__note">{note}</p>}
      {children}
    </section>
  );
}
