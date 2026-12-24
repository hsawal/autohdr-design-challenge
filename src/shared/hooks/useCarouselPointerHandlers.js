import { useCallback, useRef } from "react";
import * as THREE from "three";
import {
  COMPARE_HIT_RANGE_PCT,
  MOBILE_BREAKPOINT,
  MOBILE_COMPARE_HIT_RANGE_PCT,
  SLIDER_DRAG_INTENT_PX
} from "@/shared/components/CurvedComparisonCarousel/carousel-constants";
import { clampPct } from "@/shared/components/CurvedComparisonCarousel/carousel-helpers";
const useCarouselPointerHandlers = ({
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
  comparableIndex,
  onCardClick
}) => {
  const raycasterRef = useRef(new THREE.Raycaster());
  const pointerRef = useRef(new THREE.Vector2());
  const boundsRef = useRef(new THREE.Box3());
  const cornerRef = useRef(new THREE.Vector3());
  const activePointerRef = useRef(null);
  const getIntersection = useCallback(
    (event, objects) => {
      const canvas = canvasRef.current;
      const camera = cameraRef.current;
      if (!canvas || !camera) return null;
      const hitObjects = objects ?? meshesRef.current.filter((mesh) => mesh?.visible);
      if (!hitObjects.length) return null;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = (event.clientX - rect.left) / rect.width * 2 - 1;
      pointerRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycasterRef.current.setFromCamera(pointerRef.current, camera);
      return raycasterRef.current.intersectObjects(hitObjects, false)[0] ?? null;
    },
    [cameraRef, canvasRef, meshesRef]
  );
  const getHitPosition = useCallback(
    (event, objects) => {
      const intersection = getIntersection(event, objects);
      const uv = intersection?.uv;
      const mesh = intersection?.object;
      if (!uv || !mesh) return null;
      return {
        index: mesh.userData.index,
        positionPct: clampPct(uv.x * 100)
      };
    },
    [getIntersection]
  );
  const getProjectedPosition = useCallback(
    (event, mesh) => {
      const canvas = canvasRef.current;
      const camera = cameraRef.current;
      if (!canvas || !camera || !mesh) return null;
      const bounds = boundsRef.current.setFromObject(mesh);
      if (bounds.isEmpty()) return null;
      const rect = canvas.getBoundingClientRect();
      let left = Number.POSITIVE_INFINITY;
      let right = Number.NEGATIVE_INFINITY;
      for (let corner = 0; corner < 8; corner += 1) {
        cornerRef.current.set(
          corner & 1 ? bounds.max.x : bounds.min.x,
          corner & 2 ? bounds.max.y : bounds.min.y,
          corner & 4 ? bounds.max.z : bounds.min.z
        );
        const projected = cornerRef.current.project(camera);
        const clientX = rect.left + (projected.x + 1) / 2 * rect.width;
        left = Math.min(left, clientX);
        right = Math.max(right, clientX);
      }
      if (right - left <= 0) return null;
      return clampPct((event.clientX - left) / (right - left) * 100);
    },
    [cameraRef, canvasRef]
  );
  const startSliderDrag = useCallback((event) => {
    activePointerRef.current = {
      pointerId: event.pointerId,
      mode: "slider-pending",
      startClientX: event.clientX,
      startClientY: event.clientY,
      lastClientX: event.clientX
    };
  }, []);
  const activateSliderDrag = useCallback(
    (event) => {
      const activePointer = activePointerRef.current;
      if (activePointer?.mode !== "slider-pending") return;
      onSliderDragStart();
      event.currentTarget.setPointerCapture(event.pointerId);
      activePointerRef.current = {
        pointerId: event.pointerId,
        mode: "slider",
        lastClientX: event.clientX
      };
    },
    [onSliderDragStart]
  );
  const handlePointerDown = useCallback(
    (event) => {
      const hit = getHitPosition(event);
      if (!hit) {
        startSliderDrag(event);
        return;
      }
      if (comparableIndex !== void 0 && hit.index !== comparableIndex) {
        startSliderDrag(event);
        return;
      }
      const currentPosition = positionsRef.current[hit.index] ?? 50;
      const canvasWidth = event.currentTarget.getBoundingClientRect().width;
      const compareHitRange = canvasWidth <= MOBILE_BREAKPOINT ? MOBILE_COMPARE_HIT_RANGE_PCT : COMPARE_HIT_RANGE_PCT;
      const isCompareHandleHit = Math.abs(hit.positionPct - currentPosition) <= compareHitRange;
      if (!isCompareHandleHit) {
        startSliderDrag(event);
        return;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
      activePointerRef.current = {
        pointerId: event.pointerId,
        mode: "compare",
        index: hit.index
      };
      syncMaterialPosition(hit.index, hit.positionPct);
      onCardPointerDown(hit.index, hit.positionPct);
    },
    [
      comparableIndex,
      getHitPosition,
      onCardPointerDown,
      positionsRef,
      startSliderDrag,
      syncMaterialPosition
    ]
  );
  const handlePointerMove = useCallback(
    (event) => {
      const activePointer = activePointerRef.current;
      if (!activePointer || activePointer.pointerId !== event.pointerId) return;
      if (activePointer.mode === "slider-pending") {
        const deltaX = event.clientX - activePointer.startClientX;
        const deltaY = event.clientY - activePointer.startClientY;
        if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) >= SLIDER_DRAG_INTENT_PX) {
          activePointerRef.current = null;
          return;
        }
        if (Math.abs(deltaX) >= SLIDER_DRAG_INTENT_PX && Math.abs(deltaX) > Math.abs(deltaY)) {
          activateSliderDrag(event);
          onSliderDrag(deltaX);
        }
        return;
      }
      if (activePointer.mode === "slider") {
        const deltaX = event.clientX - activePointer.lastClientX;
        activePointer.lastClientX = event.clientX;
        onSliderDrag(deltaX);
        return;
      }
      const activeMesh = meshesRef.current[activePointer.index];
      const hit = getHitPosition(event, activeMesh ? [activeMesh] : void 0);
      const positionPct = hit ? hit.positionPct : getProjectedPosition(event, activeMesh);
      if (positionPct === null) return;
      syncMaterialPosition(activePointer.index, positionPct);
      onCardPointerMove(activePointer.index, positionPct);
    },
    [
      activateSliderDrag,
      getHitPosition,
      getProjectedPosition,
      meshesRef,
      onCardPointerMove,
      onSliderDrag,
      syncMaterialPosition
    ]
  );
  const handlePointerUp = useCallback(
    (event) => {
      const activePointer = activePointerRef.current;
      if (!activePointer || activePointer.pointerId !== event.pointerId) return;
      activePointerRef.current = null;
      if (activePointer.mode === "compare") {
        onCardPointerUp(activePointer.index);
      } else if (activePointer.mode === "slider") {
        onSliderDragEnd();
      } else if (event.type !== "pointercancel" && onCardClick) {
        const hit = getHitPosition(event);
        if (hit) onCardClick(hit.index);
      }
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
      }
    },
    [getHitPosition, onCardClick, onCardPointerUp, onSliderDragEnd]
  );
  return { handlePointerDown, handlePointerMove, handlePointerUp };
};
export {
  useCarouselPointerHandlers
};
