import { useEffect, useRef, useState } from "react";
import { useCarouselPointerHandlers } from "@/shared/hooks/useCarouselPointerHandlers";
import { useCarouselScene } from "@/shared/hooks/useCarouselScene";
const CurvedComparisonCarousel = ({
  cards,
  positions,
  sliderOffset,
  layoutRef,
  canvasRef: canvasRefProp,
  showBeforeBadge,
  showHandle,
  showComparison = true,
  photoLabel,
  badgeScale = 1,
  onCardClick,
  comparableIndex,
  className,
  onCardPointerDown,
  onCardPointerMove,
  onCardPointerUp,
  onSliderDragStart,
  onSliderDrag,
  onSliderDragEnd
}) => {
  const [canUseCustomCursor, setCanUseCustomCursor] = useState(false);
  const ownCanvasRef = useRef(null);
  const canvasRef = canvasRefProp ?? ownCanvasRef;
  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const syncCursor = () => setCanUseCustomCursor(mediaQuery.matches);
    syncCursor();
    mediaQuery.addEventListener("change", syncCursor);
    return () => {
      mediaQuery.removeEventListener("change", syncCursor);
    };
  }, []);
  const { cameraRef, meshesRef, positionsRef, syncMaterialPosition } = useCarouselScene({
    canvasRef,
    cards,
    positions,
    sliderOffset,
    layoutRef,
    showBeforeBadge,
    showHandle,
    showComparison,
    photoLabel,
    badgeScale
  });
  const { handlePointerDown, handlePointerMove, handlePointerUp } = useCarouselPointerHandlers({
    canvasRef,
    cameraRef,
    meshesRef,
    positionsRef,
    syncMaterialPosition,
    onCardPointerDown,
    onCardPointerMove,
    onCardPointerUp,
    onSliderDragStart,
    onSliderDrag,
    onSliderDragEnd,
    comparableIndex: showComparison ? comparableIndex : -1,
    onCardClick
  });
  return <canvas
    ref={canvasRef}
    {...canUseCustomCursor && showComparison ? { "data-custom-cursor": true } : {}}
    className={className}
    onPointerDown={handlePointerDown}
    onPointerMove={handlePointerMove}
    onPointerUp={handlePointerUp}
    onPointerCancel={handlePointerUp}
    aria-label={showComparison ? "Curved before and after comparison carousel" : "Input photos"}
  />;
};
export {
  CurvedComparisonCarousel
};
