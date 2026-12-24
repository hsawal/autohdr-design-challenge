import { useEffect, useRef } from "react";
import { GlassTabs } from "@/shared/components/GlassTabs";
import { NEW_MODEL_CATEGORIES } from "../config/new-models-navigation";
import s from "./CatalogBrowser.styles";
import { CatalogSort } from "./CatalogSort";
function CatalogCategoryToolbar({
  kind,
  category,
  onCategory,
  sort,
  onSort
}) {
  const categoryRef = useRef(null);
  useEffect(() => {
    const selected = categoryRef.current?.querySelector(
      'button[aria-pressed="true"]'
    );
    const strip = selected?.parentElement;
    if (!selected || !strip) return;
    const button = selected.getBoundingClientRect();
    const viewport = strip.getBoundingClientRect();
    strip.scrollBy({
      left: (button.left + button.right - viewport.left - viewport.right) / 2,
      behavior: "smooth"
    });
  }, [kind, category]);
  return <div className={s.categoryRow} ref={categoryRef} data-sidebar-no-drag>
      <GlassTabs
    variant="mint"
    className={`${s.categoryTabs} p-1 shrink`}
    itemClassName="px-3"
    options={NEW_MODEL_CATEGORIES[kind].map((option) => ({
      value: option.value,
      label: <span className={s.categoryLabel}>{option.label}</span>
    }))}
    value={category}
    onChange={onCategory}
  />
      <CatalogSort value={sort} onChange={onSort} className={s.sortControl} />
    </div>;
}
export {
  CatalogCategoryToolbar
};
