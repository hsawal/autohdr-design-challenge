import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef
} from "react";
import * as THREE from "three";
import {
  BADGE_SEGMENTS_X,
  BADGE_SIDE_RATIO,
  BADGE_TOP_RATIO,
  BADGE_Z_OFFSET,
  BEND_RADIUS_MULTIPLIER,
  CAMERA_DISTANCE_MULTIPLIER,
  fragmentShader,
  HANDLE_RADIUS_RATIO,
  MOBILE_BADGE_SEGMENTS_X,
  MOBILE_BEND_RADIUS_MULTIPLIER,
  MOBILE_BREAKPOINT,
  MOBILE_CAMERA_DISTANCE_MULTIPLIER,
  MOBILE_CARD_VISIBILITY_MARGIN_RATIO,
  MOBILE_SEGMENTS_X,
  MOBILE_SEGMENTS_Y,
  SEGMENTS_X,
  SEGMENTS_Y,
  vertexShader
} from "@/shared/components/CurvedComparisonCarousel/carousel-constants";
import {
  clampPct,
  createBadgeTexture,
  createBentCardGeometry,
  disposeObject,
  toTextureUrl,
  updateBentCardGeometry
} from "@/shared/components/CurvedComparisonCarousel/carousel-helpers";
const useCarouselScene = ({
  canvasRef,
  cards,
  positions,
  sliderOffset,
  layoutRef,
  showBeforeBadge = false,
  showHandle = false,
  showComparison = true,
  photoLabel,
  badgeScale = 1
}) => {
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const meshesRef = useRef([]);
  const materialsRef = useRef([]);
  const badgeMeshesRef = useRef([]);
  const badgeTextureCacheRef = useRef([]);
  const positionsRef = useRef(positions);
  const cardsRef = useRef(cards);
  const cardSrcsRef = useRef([]);
  const sliderOffsetRef = useRef(sliderOffset);
  const sceneSizeRef = useRef({ height: 0, width: 0 });
  const syncLayoutFrameRef = useRef(null);
  const renderScene = useCallback(() => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
  }, []);
  const syncMaterialPosition = useCallback(
    (index, positionPct) => {
      const material = materialsRef.current[index];
      if (!material) return;
      material.uniforms.uSplit.value = clampPct(positionPct) / 100;
      renderScene();
    },
    [renderScene]
  );
  useEffect(() => {
    positionsRef.current = positions;
    positions.forEach((positionPct, index) => {
      syncMaterialPosition(index, positionPct);
    });
  }, [positions, syncMaterialPosition]);
  const syncSceneLayout = useCallback(() => {
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const renderer = rendererRef.current;
    const layout = layoutRef.current;
    if (!canvas || !scene || !camera || !renderer || !layout) return;
    const canvasRect = canvas.getBoundingClientRect();
    if (!canvasRect.width || !canvasRect.height) return;
    const isMobileViewport = canvasRect.width <= MOBILE_BREAKPOINT;
    const sceneWidth = Math.round(canvasRect.width);
    const sceneHeight = Math.round(canvasRect.height);
    const didSceneSizeChange = sceneSizeRef.current.width !== sceneWidth || sceneSizeRef.current.height !== sceneHeight;
    if (didSceneSizeChange) {
      sceneSizeRef.current = { height: sceneHeight, width: sceneWidth };
      renderer.setSize(canvasRect.width, canvasRect.height, false);
      camera.aspect = canvasRect.width / canvasRect.height;
      camera.position.set(
        0,
        0,
        canvasRect.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * (isMobileViewport ? MOBILE_CAMERA_DISTANCE_MULTIPLIER : CAMERA_DISTANCE_MULTIPLIER)
      );
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }
    const cardEls = Array.from(layout.children);
    const layoutLeft = layout.offsetLeft + sliderOffsetRef.current;
    const layoutTop = layout.offsetTop;
    const radius = Math.max(canvasRect.width, canvasRect.height) * (isMobileViewport ? MOBILE_BEND_RADIUS_MULTIPLIER : BEND_RADIUS_MULTIPLIER);
    const visibilityMargin = canvasRect.width * MOBILE_CARD_VISIBILITY_MARGIN_RATIO;
    const loader = new THREE.TextureLoader();
    const syncBadge = ({
      cardRect,
      index,
      side,
      text,
      isVisible
    }) => {
      const badgeIndex = side === "left" ? 0 : side === "right" ? 1 : 2;
      if (!showComparison && (side !== "center" || !photoLabel)) {
        const existingBadge = badgeMeshesRef.current[index]?.[badgeIndex];
        if (existingBadge) existingBadge.visible = false;
        return;
      }
      const cachedBadge = badgeTextureCacheRef.current[index]?.[badgeIndex];
      const canReuseBadge = cachedBadge && cachedBadge.text === text && cachedBadge.scale === badgeScale && Math.abs(cachedBadge.cardWidth - cardRect.width) < 1 && Math.abs(cachedBadge.cardHeight - cardRect.height) < 1;
      const badge = canReuseBadge && cachedBadge ? cachedBadge : createBadgeTexture(text, cardRect.width, cardRect.height, {
        scale: badgeScale,
        // Supersample past the display's own ratio: the ends of the
        // ribbon magnify the badge, so 1:1 with the screen is not enough.
        pixelRatio: Math.min(Math.max(2, window.devicePixelRatio * 2), 4),
        anisotropy: rendererRef.current?.capabilities.getMaxAnisotropy() ?? 1
      });
      if (!badge) return;
      if (!canReuseBadge) {
        cachedBadge?.texture.dispose();
        badgeTextureCacheRef.current[index] ??= [];
        badgeTextureCacheRef.current[index][badgeIndex] = {
          ...badge,
          cardHeight: cardRect.height,
          cardWidth: cardRect.width,
          text,
          scale: badgeScale
        };
      }
      const sideInset = cardRect.width * BADGE_SIDE_RATIO;
      const topInset = cardRect.height * BADGE_TOP_RATIO;
      const labelSlotWidth = cardRect.width / (showComparison && showBeforeBadge ? 2 : 1);
      const fitScale = badgeScale > 1 ? Math.min(1, (labelSlotWidth - sideInset * 2) / badge.width) : 1;
      const badgeWidth = badge.width * fitScale;
      const badgeHeight = badge.height * fitScale;
      const badgeCenterX = side === "center" ? cardRect.left + cardRect.width / 2 : side === "left" ? cardRect.left + sideInset + badgeWidth / 2 : cardRect.right - sideInset - badgeWidth / 2;
      const badgeCenterY = cardRect.top + topInset + badgeHeight / 2;
      const centerX = badgeCenterX - (canvasRect.left + canvasRect.width / 2);
      const centerY = canvasRect.top + canvasRect.height / 2 - badgeCenterY;
      const badgeShape = {
        width: badgeWidth,
        height: badgeHeight,
        centerX,
        centerY,
        centerZ: BADGE_Z_OFFSET,
        radius,
        segmentsX: isMobileViewport ? MOBILE_BADGE_SEGMENTS_X : BADGE_SEGMENTS_X,
        segmentsY: 1
      };
      const existingBadgeMesh = badgeMeshesRef.current[index]?.[badgeIndex];
      if (existingBadgeMesh) {
        if (!updateBentCardGeometry(existingBadgeMesh.geometry, badgeShape)) {
          existingBadgeMesh.geometry.dispose();
          existingBadgeMesh.geometry = createBentCardGeometry(badgeShape);
        }
        if (existingBadgeMesh.material.map !== badge.texture) {
          existingBadgeMesh.material.map = badge.texture;
        }
        existingBadgeMesh.visible = isVisible;
        existingBadgeMesh.material.needsUpdate = true;
        return;
      }
      const geometry = createBentCardGeometry(badgeShape);
      const material = new THREE.MeshBasicMaterial({
        depthWrite: false,
        map: badge.texture,
        side: THREE.DoubleSide,
        transparent: true
      });
      const badgeMesh = new THREE.Mesh(geometry, material);
      badgeMesh.renderOrder = 2;
      badgeMesh.visible = isVisible;
      scene.add(badgeMesh);
      badgeMeshesRef.current[index] ??= [];
      badgeMeshesRef.current[index][badgeIndex] = badgeMesh;
    };
    const cards2 = cardsRef.current;
    cards2.forEach((card, index) => {
      const cardEl = cardEls[index];
      if (!cardEl) return;
      const cardWidth = cardEl.offsetWidth;
      const cardHeight = cardEl.offsetHeight;
      if (!cardWidth || !cardHeight) return;
      const cardLeft = canvasRect.left + layoutLeft + cardEl.offsetLeft;
      const cardTop = canvasRect.top + layoutTop + cardEl.offsetTop;
      const cardRect = {
        height: cardHeight,
        left: cardLeft,
        right: cardLeft + cardWidth,
        top: cardTop,
        width: cardWidth
      };
      const isVisible = cardRect.right >= canvasRect.left - visibilityMargin && cardRect.left <= canvasRect.right + visibilityMargin;
      const existingMesh = meshesRef.current[index];
      const existingBadgeMeshes = badgeMeshesRef.current[index];
      if (!isVisible) {
        if (existingMesh) {
          existingMesh.visible = false;
        }
        existingBadgeMeshes?.forEach((badgeMesh) => {
          badgeMesh.visible = false;
        });
        return;
      }
      const centerX = cardRect.left + cardRect.width / 2 - (canvasRect.left + canvasRect.width / 2);
      const centerY = canvasRect.top + canvasRect.height / 2 - (cardRect.top + cardRect.height / 2);
      const cardShape = {
        width: cardRect.width,
        height: cardRect.height,
        centerX,
        centerY,
        radius,
        segmentsX: isMobileViewport ? MOBILE_SEGMENTS_X : SEGMENTS_X,
        segmentsY: isMobileViewport ? MOBILE_SEGMENTS_Y : SEGMENTS_Y
      };
      if (existingMesh) {
        if (!updateBentCardGeometry(existingMesh.geometry, cardShape)) {
          existingMesh.geometry.dispose();
          existingMesh.geometry = createBentCardGeometry(cardShape);
        }
        existingMesh.visible = true;
        const material2 = materialsRef.current[index];
        if (material2) {
          material2.uniforms.uShowComparison.value = showComparison ? 1 : 0;
          material2.uniforms.uDividerWidth.value = Math.max(25e-4, 2 / cardRect.width);
          material2.uniforms.uAspect.value = cardRect.width / cardRect.height;
          material2.uniforms.uHandleRadius.value = showHandle ? HANDLE_RADIUS_RATIO : 0;
        }
        syncBadge({
          cardRect,
          index,
          side: showComparison ? "right" : "center",
          text: showComparison ? card.name : photoLabel ?? "",
          isVisible: true
        });
        if (showBeforeBadge && card.beforeName) {
          syncBadge({
            cardRect,
            index,
            side: "left",
            text: card.beforeName,
            isVisible: true
          });
        }
        return;
      }
      const beforeMap = loader.load(toTextureUrl(card.before), renderScene);
      const afterMap = !showComparison && card.before === card.after ? beforeMap : loader.load(toTextureUrl(card.after), renderScene);
      beforeMap.colorSpace = THREE.NoColorSpace;
      afterMap.colorSpace = THREE.NoColorSpace;
      const material = new THREE.ShaderMaterial({
        fragmentShader,
        side: THREE.DoubleSide,
        transparent: true,
        uniforms: {
          uShowComparison: { value: showComparison ? 1 : 0 },
          uBeforeMap: { value: beforeMap },
          uAfterMap: { value: afterMap },
          uSplit: { value: (positionsRef.current[index] ?? 50) / 100 },
          uDividerWidth: { value: Math.max(25e-4, 2 / cardRect.width) },
          uAspect: { value: cardRect.width / cardRect.height },
          uHandleRadius: { value: showHandle ? HANDLE_RADIUS_RATIO : 0 }
        },
        vertexShader
      });
      const mesh = new THREE.Mesh(createBentCardGeometry(cardShape), material);
      mesh.userData.index = index;
      mesh.visible = true;
      scene.add(mesh);
      meshesRef.current[index] = mesh;
      materialsRef.current[index] = material;
      cardSrcsRef.current[index] = { after: card.after, before: card.before };
      syncBadge({
        cardRect,
        index,
        side: showComparison ? "right" : "center",
        text: showComparison ? card.name : photoLabel ?? "",
        isVisible: true
      });
      if (showBeforeBadge && card.beforeName) {
        syncBadge({
          cardRect,
          index,
          side: "left",
          text: card.beforeName,
          isVisible: true
        });
      }
    });
    meshesRef.current.forEach((mesh, index) => {
      if (index < cards2.length) return;
      scene.remove(mesh);
      disposeObject(mesh);
    });
    meshesRef.current.length = cards2.length;
    materialsRef.current.length = cards2.length;
    cardSrcsRef.current.length = cards2.length;
    badgeMeshesRef.current.forEach((badgeMeshes, index) => {
      if (index < cards2.length) return;
      badgeMeshes.forEach((badgeMesh) => {
        scene.remove(badgeMesh);
        disposeObject(badgeMesh);
      });
    });
    badgeMeshesRef.current.length = cards2.length;
    badgeTextureCacheRef.current.length = cards2.length;
    renderScene();
  }, [canvasRef, layoutRef, renderScene, showBeforeBadge, showHandle, showComparison, photoLabel, badgeScale]);
  useEffect(() => {
    cardsRef.current = cards;
    const loader = new THREE.TextureLoader();
    cards.forEach((card, index) => {
      const material = materialsRef.current[index];
      const bound = cardSrcsRef.current[index];
      if (!material || !bound) return;
      ["before", "after"].forEach((side) => {
        if (bound[side] === card[side]) return;
        const uniform = side === "before" ? material.uniforms.uBeforeMap : material.uniforms.uAfterMap;
        loader.load(toTextureUrl(card[side]), (texture) => {
          texture.colorSpace = THREE.NoColorSpace;
          const previous = uniform.value;
          uniform.value = texture;
          previous?.dispose();
          renderScene();
        });
        bound[side] = card[side];
      });
    });
    syncSceneLayout();
  }, [cards, renderScene, syncSceneLayout]);
  const scheduleSceneLayoutSync = useCallback(() => {
    if (syncLayoutFrameRef.current !== null) return;
    syncLayoutFrameRef.current = requestAnimationFrame(() => {
      syncLayoutFrameRef.current = null;
      syncSceneLayout();
    });
  }, [syncSceneLayout]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let lastObservedWidth = 0;
    let lastObservedHeight = 0;
    const handleLayoutResize = () => {
      const canvasRect = canvas.getBoundingClientRect();
      const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
      const widthChanged = Math.abs(canvasRect.width - lastObservedWidth) > 1;
      const heightChanged = Math.abs(canvasRect.height - lastObservedHeight) > 1;
      lastObservedWidth = canvasRect.width;
      lastObservedHeight = canvasRect.height;
      if (isCoarsePointer && heightChanged && !widthChanged && canvasRect.height > 0) {
        return;
      }
      syncSceneLayout();
    };
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 1, 5e3);
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      canvas
    });
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    sceneRef.current = scene;
    cameraRef.current = camera;
    const resizeObserver = new ResizeObserver(handleLayoutResize);
    resizeObserver.observe(canvas);
    if (layoutRef.current) {
      resizeObserver.observe(layoutRef.current);
    }
    handleLayoutResize();
    window.addEventListener("resize", handleLayoutResize);
    const initialSyncFrame = requestAnimationFrame(handleLayoutResize);
    return () => {
      cancelAnimationFrame(initialSyncFrame);
      window.removeEventListener("resize", handleLayoutResize);
      resizeObserver.disconnect();
      if (syncLayoutFrameRef.current !== null) {
        cancelAnimationFrame(syncLayoutFrameRef.current);
        syncLayoutFrameRef.current = null;
      }
      meshesRef.current.forEach((mesh) => {
        scene.remove(mesh);
        disposeObject(mesh);
      });
      badgeMeshesRef.current.forEach((badgeMeshes) => {
        badgeMeshes.forEach((badgeMesh) => {
          scene.remove(badgeMesh);
          disposeObject(badgeMesh);
        });
      });
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      meshesRef.current = [];
      materialsRef.current = [];
      badgeMeshesRef.current = [];
      badgeTextureCacheRef.current = [];
      sceneSizeRef.current = { height: 0, width: 0 };
    };
  }, [canvasRef, layoutRef, syncSceneLayout]);
  useLayoutEffect(() => {
    sliderOffsetRef.current = sliderOffset;
    if (showComparison) scheduleSceneLayoutSync();
    else syncSceneLayout();
  }, [sliderOffset, showComparison, scheduleSceneLayoutSync, syncSceneLayout]);
  return { cameraRef, meshesRef, positionsRef, syncMaterialPosition };
};
export {
  useCarouselScene
};
