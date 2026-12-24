import { ModelCardImage } from "@/shared/listing/components/ModelCardImage";
import { MutedGlyph } from "@/shared/listing/components/PropertyVideoCatalog/catalog-glyphs";
import { FALLBACK_CARD_IMAGE } from "../config/catalog-card";
import s from "./CatalogBrowser.styles";
function CatalogCategoryCard({
  label,
  asset,
  onSelect
}) {
  return <button type="button" className={s.categoryCard} onClick={onSelect}>
      <ModelCardImage
    src={asset?.poster || asset?.after || FALLBACK_CARD_IMAGE}
    playSrc={asset?.video}
    autoPlayWhenVisible
    alt=""
  />
      {asset?.kind === "templates" && asset.video && (
        <i
          aria-hidden="true"
          className="pointer-events-none grad-border absolute! top-2 right-2 z-20 flex size-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm glass-shadow-2 grad-white-1 before:opacity-20 [&_svg]:size-5"
        >
          <MutedGlyph />
        </i>
      )}
      <span>{label}</span>
    </button>;
}
export {
  CatalogCategoryCard
};
