import { StaticComparisonBand } from "@/detail";
import clsx from "clsx";
import { useMemo, useRef, useState } from "react";
import { BeforeAfterCarousel } from "@/app/edit/_components/BeforeAfterCarousel/BeforeAfterCarousel";
import { ShowcaseIntro } from "@/app/edit/_components/ShowcaseIntro/ShowcaseIntro";
import { useFitToColumn } from "@/app/edit/_hooks/useFitToColumn";
import { GlassTabs } from "@/shared/components/GlassTabs";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import s from "./ModelShowcase.styles";
const afterFor = (after, style, base) => style === base ? after : after.replace("-after.", `-after-${style}.`);
function ModelShowcase({
  showcase,
  visible = true,
  className
}) {
  const ComparisonBand = nativeCarousel ? BeforeAfterCarousel : StaticComparisonBand;
  const base = showcase.substyles?.base;
  const [substyle, setSubstyle] = useState(base);
  const pairs = useMemo(
    () => !substyle || !base || substyle === base ? showcase.pairs : showcase.pairs.map((p) => ({
      ...p,
      after: afterFor(p.after, substyle, base)
    })),
    [base, showcase.pairs, substyle]
  );
  const ref = useRef(null);
  const isDesktop = useMediaQuery("(min-width: 1194px)");
  useFitToColumn(ref, isDesktop);
  return <div
    ref={ref}
    className={clsx(s.showcase, className)}
    data-visible={visible || void 0}
  >
      <ShowcaseIntro
    heading={showcase.heading}
    subheading1={showcase.subheading1}
    subheading2={showcase.subheading2}
    sources={showcase.sources}
    poster={showcase.poster}
    className={s.block}
  />
      {showcase.substyles && <GlassTabs
    variant="mint"
    className={clsx("p-1", s.styles)}
    itemClassName="px-3"
    options={showcase.substyles.options.map((name) => ({
      value: name,
      label: name[0].toUpperCase() + name.slice(1)
    }))}
    value={substyle ?? showcase.substyles.base}
    onChange={(v) => setSubstyle(v)}
  />}
      <ComparisonBand
    pairs={pairs}
    leadId={showcase.leadId}
    className={s.band}
  />
    </div>;
}
const nativeCarousel = location.protocol !== "file:" && !!document.createElement("canvas").getContext("webgl2");
export {
  ModelShowcase
};
