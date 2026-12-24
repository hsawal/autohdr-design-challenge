function commonWordPrefix(titles) {
  const words = titles.map((t) => t.trim().split(/\s+/));
  const first = words[0];
  if (!first) return null;
  let len = 0;
  while (len < first.length && words.every((w) => w.length > len + 1 && w[len] === first[len])) {
    len += 1;
  }
  return len > 0 ? first.slice(0, len).join(" ") : null;
}
function familyTitleSplit(fam) {
  const base = fam.displayTitle ?? (fam.members.length > 1 ? commonWordPrefix(fam.members.map((m) => m.title)) : null);
  const variantOf = (member) => {
    if (member.variantLabel) return member.variantLabel;
    if (!base) return null;
    if (member.title.startsWith(base)) {
      const rest = member.title.slice(base.length).trim();
      if (rest) return rest;
    }
    return member.title;
  };
  return { base, variantOf };
}
function gridMembers(fam) {
  const seen = /* @__PURE__ */ new Set();
  const members = fam.members.filter((m) => {
    if (m.popupOnly) return false;
    if (!m.linkKey) return true;
    if (seen.has(m.linkKey)) return false;
    seen.add(m.linkKey);
    return true;
  });
  return members;
}
export {
  familyTitleSplit,
  gridMembers
};
