import clsx from "clsx";
import Link from "@/link";
import { useRef, useState } from "react";
import { AutoHdrLoader } from "@/shared/components/AutoHdrLoader";
import { BeforeAfterHover } from "@/shared/components/BeforeAfterHover";
import { BracketBurstHover } from "@/shared/components/BracketBurstHover";
import { GlassPillWhite } from "@/shared/components/GlassPill";
import { MobileCatalogSummary } from "@/shared/components/MobileCatalogSummary";
import { ModelExamplesPopup } from "@/shared/components/ModelSelector/ModelExamplesPopup";
import { Tooltip } from "@/shared/components/Tooltip";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { ArrowLinkIcon } from "@/shared/icons/ArrowLinkIcon";
import { ChevronRightIcon } from "@/shared/icons/ChevronRightIcon";
import { ModelCardImage } from "@/shared/listing/components/ModelCardImage";
import { ModelVariantMenu } from "@/shared/listing/components/ModelVariantMenu";
import {
  familyTitleSplit,
  gridMembers
} from "@/shared/listing/config/modelRegistry";
import { pipelineHint } from "@/shared/listing/config/pipelineHints";
import { modelCardAppearance as card } from "./model-card-appearance";
const FIRST_PARTY_CREATOR = "AutoHDR";
function ModelCard({
  family,
  tableFullWidth,
  className,
  creator,
  catalogFooter,
  catalogTag,
  mobileCatalogSummary,
  compact = false,
  autoPlayWhenVisible = false,
  showSoundControl = false,
  onSelect,
  showLabels = true,
  shape = "auto"
}) {
  const is43 = shape === "4:3";
  const isMobile = useMediaQuery("(max-width: 767px)");
  const mobileSummary = isMobile ? mobileCatalogSummary : void 0;
  const badge = catalogTag ?? mobileSummary?.tag;
  const { labels } = family;
  const members = gridMembers(family);
  const isComingSoon = Boolean(family.comingSoon);
  const creatorName = creator ?? family.creator;
  const showCreator = !catalogFooter && Boolean(creatorName) && creatorName !== FIRST_PARTY_CREATOR;
  const hasVariants = members.length > 1;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [cardHovered, setCardHovered] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const chevronBoxRef = useRef(null);
  const selected = members[selectedIndex] ?? members[0];
  const hasHover = Boolean(selected.beforeImage && selected.afterImage);
  const displayText = selected.text;
  const { base: baseTitle, variantOf } = familyTitleSplit(family);
  const selectedVariant = variantOf(selected);
  const examplesModel = examplesOpen && selected.examples?.length ? {
    id: selected.key,
    name: selected.title,
    description: displayText,
    segmentIds: [],
    thumbnail: selected.image,
    editImage: selected.image,
    rawImage: selected.image,
    examples: selected.examples
  } : null;
  const toggleDropdown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen((v) => !v);
  };
  const variantPicker = <div
    data-slot="model-card-variant-container"
    ref={chevronBoxRef}
    className={clsx("relative z-20 shrink-0", mobileSummary && "max-w-full")}
  >
      <button
    data-slot="model-card-variant"
    type="button"
    onClick={toggleDropdown}
    onMouseDown={(e) => e.stopPropagation()}
    aria-label="Choose variant"
    className={clsx(
      "grad-border isolate flex h-7 cursor-pointer items-center gap-1 rounded-full bg-white/6 outline outline-white/8 outline-offset-0 backdrop-blur-sm transition-colors hover:bg-white/12",
      mobileSummary ? "max-w-full" : "max-w-36",
      selectedVariant ? "px-2.5" : "px-1.5"
    )}
  >
        {selectedVariant && <span className="truncate body-text-14-20 text-white">
            {selectedVariant}
          </span>}
        <ChevronRightIcon
    className={clsx(
      "size-3 shrink-0 transition-transform duration-200",
      open && "rotate-90"
    )}
  />
      </button>

      <ModelVariantMenu
    anchorRef={chevronBoxRef}
    open={open}
    onClose={() => setOpen(false)}
    options={members.map((m) => variantOf(m) ?? m.title)}
    selectedIndex={selectedIndex}
    onSelect={setSelectedIndex}
  />
    </div>;
  return <div
    onMouseEnter={() => setCardHovered(true)}
    onMouseLeave={() => setCardHovered(false)}
    className={clsx(
      className,
      card.frame,
      mobileSummary && "flex flex-col",
      is43 && card.gridShape,
      !is43 && "p-1",
      !isComingSoon && card.interactive,
      hasVariants && (open ? "z-50" : "hover:z-10")
    )}
  >
      {
    /* A separate grid floor preserves 4:3 while allowing extra metadata to grow the card. */
  }
      {is43 && !compact && <div aria-hidden="true" className={card.gridFloor} />}
      <div
    className={is43 ? clsx(
      card.inset,
      card.gridInset,
      mobileSummary && "flex min-h-0 flex-1 flex-col"
    ) : "contents"}
  >
        {
    /* Full-card link: EVERY click on the card opens /edit with the selected
     model — no dead space. The real controls (variant pill, examples
     button) sit above it on z-20 and stopPropagation. Coming-soon slots
     have no destination, so they get no link at all. */
  }
        {!isComingSoon && onSelect ? <button
    type="button"
    className="absolute! inset-0 z-10 cursor-pointer rounded-[inherit]"
    onClick={onSelect}
    aria-label={selected.title}
  /> : !isComingSoon && <Link
    className="absolute inset-0 z-10 rounded-[inherit]"
    href={selected.url}
    aria-label={selected.title}
  />}
        {
    /* Thumbnail */
  }
        <div
    data-slot="model-card-media"
    className={clsx(
      card.media,
      is43 && card.gridMedia,
      mobileSummary ? "aspect-[2/1] min-h-0 flex-1 h-auto!" : tableFullWidth ? "max-sm:h-42" : "max-sm:h-25"
    )}
  >
          <div className="relative size-full overflow-hidden rounded-[inherit]">
            {isComingSoon && !selected.image ? <div className="flex size-full items-center justify-center rounded-[inherit] bg-[#0c0c0c]">
                {
    /* translate-y compensates the loader composition's baked-in
     offset (the mark sits ~8% above its canvas center),
     amplified by the 1.5 scale — lands the mark dead-center. */
  }
                <AutoHdrLoader className="h-3/4 w-3/4 translate-y-[12%] scale-150" />
              </div> : selected.bracket && !(catalogFooter && hasHover) ? <BracketBurstHover
    frames={selected.bracket}
    alt={selected.title}
    hovered={cardHovered}
    className="size-full rounded-[inherit]"
    imageClassName="rounded-[inherit] object-center"
  /> : selected.playSrc ? <ModelCardImage
    src={selected.image}
    playSrc={selected.playSrc}
    autoPlayWhenVisible={autoPlayWhenVisible}
    showSoundControl={showSoundControl}
    hovered={cardHovered}
    alt={selected.title}
    className="rounded-[inherit] object-center"
  /> : hasHover ? <BeforeAfterHover
    editImage={selected.afterImage}
    rawImage={selected.beforeImage}
    alt={selected.title}
    hovered={cardHovered}
    className="size-full rounded-[inherit]"
    imageClassName="rounded-[inherit] object-center"
  /> : <img
    className="size-full rounded-[inherit] object-cover object-center"
    src={selected.image}
    alt=""
  />}
          </div>
          {
    /* Pipeline pills, in `labels` order left-to-right — the last hugs the
                top-right corner, earlier ones extend leftward. On mobile the
                thumbnails are too narrow for pills side by side, so they stack
                top-down (right-aligned) and compact; whitespace-nowrap keeps
                hyphenated labels like "RAW-to-edit" from breaking into two lines.
    
                Above the card's own z-10 link overlay, or the pointer never reaches
                a pill and the hover copy is unreachable. Costs the pills' own area
                as a click target for the card, the same trade the Examples button
                below already makes. */
  }
          {badge ? <div className="kit-card-badge pointer-events-none absolute z-20 flex justify-end">
                <GlassPillWhite className="min-w-0! max-w-full whitespace-nowrap bg-black/15">
                  {badge}
                </GlassPillWhite>
              </div> : showLabels ? <div data-slot="model-card-labels" className={card.labels}>
              {labels.map((label) => {
    const pill = <GlassPillWhite key={label} className={card.label}>
                    {label}
                  </GlassPillWhite>;
    const hint = pipelineHint(label, labels);
    return hint ? <Tooltip key={label} content={hint} placement="bottom-end">
                    {pill}
                  </Tooltip> : pill;
  })}
            </div> : null}

          {mobileSummary && hasVariants && <div className="absolute bottom-2 left-2 z-20 max-w-[calc(100%-1rem)]">
              {variantPicker}
            </div>}

          {
    /* Examples button — above the link. Desktop-only (hover reveal);
     hidden on mobile where it ate too much of the small thumbnail. */
  }
          {selected.examples?.length ? <button
    type="button"
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      setExamplesOpen(true);
    }}
    className={clsx(
      "absolute bottom-9 left-[10px] z-20 flex cursor-pointer max-lg:hidden",
      "items-center gap-1 rounded-full border border-white/20 bg-black/50 px-2.5 py-1 backdrop-blur-sm",
      "body-text-14-20 text-white/80 hover:text-white",
      "transition-opacity duration-150 lg:opacity-0 lg:group-hover:opacity-100"
    )}
  >
              Examples
            </button> : null}
        </div>

        {mobileSummary ? <MobileCatalogSummary
    title={baseTitle ?? selected.title}
    creator={mobileSummary.creator}
    creatorLink={mobileSummary.creatorLink}
    rating={mobileSummary.rating}
    countLabel={mobileSummary.countLabel}
    price={(typeof mobileSummary.price === "function" ? mobileSummary.price(selected) : mobileSummary.price) ?? "- credits"}
  /> : hasVariants ? (
    // Name row — base family name (part of the full-card link below) + the
    // glass variant pill (the ONLY dropdown trigger); the member menu drops
    // from directly under the pill.
    <div
      data-slot="model-card-content"
      className={clsx(card.content, is43 && !compact && card.gridContent)}
    >
            <div
      data-slot="model-card-text"
      className="flex min-w-0 flex-col gap-0.5"
    >
              {
      /* On narrow grid cards the name and pill can't share a line
       without one of them truncating (the pill used to win and eat
       the name — "Ember" became "E"), so the pill wraps to its own
       line on mobile. Heroes keep the inline pill; they have room. */
    }
              <div
      className={clsx(
        "flex items-center gap-2",
        !tableFullWidth && "max-md:flex-col max-md:items-start max-md:gap-1"
      )}
    >
                <div className="flex min-w-0 max-w-full flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span
      data-slot="model-card-title"
      className={clsx(
        card.title,
        "line-clamp-1 shrink"
      )}
    >
                    {baseTitle ?? selected.title}
                  </span>
                </div>
                {variantPicker}
              </div>
              {
      /* Mobile gets 2 lines + mid-word breaks: clamp-1 drops any long
      unbreakable token wholesale (e.g. "greening/replacement"), which
      read as absurdly early truncation on narrow cards. */
    }
              {!compact && <p data-slot="model-card-copy" className={card.description}>
                  {displayText}
                </p>}
              {showCreator && <p
      data-slot="model-card-copy"
      className="body-text-16-20 text-white/50"
    >
                  Creator:{" "}
                  <span className="relative truncate font-medium text-white before:absolute before:inset-0 before:-z-1 before:bg-mint/16 before:blur-sm">
                    {creatorName}
                  </span>
                </p>}
            </div>
            {!isComingSoon && !compact && <div
      data-slot="model-card-arrow"
      className={clsx(
        "flex size-10 shrink-0 items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100",
        tableFullWidth ? "max-sm:opacity-100" : "max-lg:hidden!"
      )}
    >
                <ArrowLinkIcon className="size-full" />
              </div>}
          </div>
  ) : (
    // Single-model name row: plain title with the hover redirect arrow.
    // Sits below the thumbnail on every card size — single-model heroes
    // (first card of a slider page) share the multi-variant hero anatomy
    // instead of overlaying the title on the image.
    <div
      data-slot="model-card-content"
      className={clsx(card.content, is43 && !compact && card.gridContent)}
    >
            <div
      data-slot="model-card-text"
      className="flex min-w-0 flex-col gap-0.5"
    >
              <div className="flex min-w-0 max-w-full flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <p
      data-slot="model-card-title"
      className={clsx(
        card.title,
        "line-clamp-1"
      )}
    >
                  {selected.title}
                </p>
              </div>
              {displayText && !compact && // Same mobile 2-line treatment as the variant row above.
    <p
      data-slot="model-card-copy"
      className={clsx("mt-1", card.description)}
    >
                  {displayText}
                </p>}
              {showCreator && <p
      data-slot="model-card-copy"
      className="body-text-16-20 text-white/50"
    >
                  Creator:{" "}
                  <span className="relative truncate font-medium text-white before:absolute before:inset-0 before:-z-1 before:bg-mint/16 before:blur-sm">
                    {creatorName}
                  </span>
                </p>}
            </div>
            {!isComingSoon && !compact && <div
      data-slot="model-card-arrow"
      className={clsx(
        "flex size-10 shrink-0 items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100",
        tableFullWidth ? "max-sm:opacity-100" : "max-lg:hidden!"
      )}
    >
                <ArrowLinkIcon className="size-full" />
              </div>}
          </div>
  )}

        {!mobileSummary && (typeof catalogFooter === "function" ? catalogFooter(selected) : catalogFooter)}
        <ModelExamplesPopup
    model={examplesModel}
    onClose={() => setExamplesOpen(false)}
  />
      </div>
    </div>;
}
export {
  ModelCard
};
