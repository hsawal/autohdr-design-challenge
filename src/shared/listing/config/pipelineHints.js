const HINTS = {
  raw: "Takes unedited photos, a single frame or a full bracket set, and produces a polished, stylized edit.",
  edit: "Can be used on already-edited photos to apply a specific edit or stylistic transformation.",
  both: "Works on unedited or already-edited photos, with the same result."
};
const RAW_PILLS = ["RAW-to-edit", "Flagship HDR", "Legacy"];
const EDIT_PILLS = ["edit-to-edit", "Twilight", "Staging", "AutoRemove"];
function pipelineHint(label, labels = [label]) {
  const isRawPill = RAW_PILLS.includes(label);
  if (!isRawPill && !EDIT_PILLS.includes(label)) return null;
  const doesRaw = labels.some((l) => RAW_PILLS.includes(l));
  const doesEdit = labels.some((l) => EDIT_PILLS.includes(l));
  if (doesRaw && doesEdit) return HINTS.both;
  return isRawPill ? HINTS.raw : HINTS.edit;
}
export {
  pipelineHint
};
