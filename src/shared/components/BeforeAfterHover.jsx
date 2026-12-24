import { SplitWipe } from "@/shared/design/SplitWipe";
import { cn } from "@/shared/utils/cn";
// Before and after that follows the pointer (see shared/design/SplitWipe). Same props as before.
// With hovered={true} the split shows at the middle.
const BeforeAfterHover = ({
  editImage,
  rawImage,
  alt,
  className,
  imageClassName,
  hovered: hoveredProp,
  unoptimized
}) => {
  const fit = /contain/.test(imageClassName || "") ? "contain" : "cover";
  return <SplitWipe
    className={cn("relative overflow-hidden", className)}
    style={{ aspectRatio: "auto" }}
    show={hoveredProp}
    before={rawImage}
    after={editImage}
    alt={`${alt} after`}
    fit={fit}
    ratio={undefined}
  />;
};
export {
  BeforeAfterHover
};
