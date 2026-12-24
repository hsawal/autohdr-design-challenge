const SEGMENTS_X = 72;
const SEGMENTS_Y = 8;
const MOBILE_SEGMENTS_X = 44;
const MOBILE_SEGMENTS_Y = 6;
const BADGE_SEGMENTS_X = 10;
const MOBILE_BADGE_SEGMENTS_X = 6;
const BEND_RADIUS_MULTIPLIER = 1.5;
const COMPARE_HIT_RANGE_PCT = 8;
const MOBILE_COMPARE_HIT_RANGE_PCT = 5;
const CAMERA_DISTANCE_MULTIPLIER = 1.25;
const BADGE_TOP_RATIO = 12.8 / 380;
const BADGE_SIDE_RATIO = 12.8 / 695;
const BADGE_FONT_RATIO = 15.68 / 695;
const BADGE_PADDING_X_RATIO = 17.92 / 695;
const BADGE_PADDING_Y_RATIO = 8.96 / 380;
const BADGE_Z_OFFSET = 4;
const HANDLE_RADIUS_RATIO = 10.59 / 2 / 252.375;
const MOBILE_BREAKPOINT = 768;
const MOBILE_BEND_RADIUS_MULTIPLIER = 3.25;
const MOBILE_CAMERA_DISTANCE_MULTIPLIER = 1.42;
const MOBILE_CARD_VISIBILITY_MARGIN_RATIO = 0.32;
const SLIDER_DRAG_INTENT_PX = 10;
const vertexShader = `
   varying vec2 vUv;

   void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
   }
`;
const fragmentShader = `
   uniform sampler2D uBeforeMap;
   uniform sampler2D uAfterMap;
   uniform float uSplit;
   uniform float uShowComparison;
   uniform float uDividerWidth;
   // Card width / height. UV is 0..1 on both axes, so without this the handle
   // would come out as an ellipse stretched by the card's aspect.
   uniform float uAspect;
   // Handle radius in UV-y units. Zero draws no handle, which is the default
   // and keeps the marketing carousel exactly as it was.
   uniform float uHandleRadius;

   varying vec2 vUv;

   void main() {
      vec4 beforeColor = texture2D(uBeforeMap, vUv);
      vec4 afterColor = texture2D(uAfterMap, vUv);
      vec4 color = mix(beforeColor, afterColor, step(uSplit, vUv.x));

      float divider = uShowComparison * (1.0 - smoothstep(0.0, uDividerWidth, abs(vUv.x - uSplit)));
      color.rgb = mix(color.rgb, vec3(1.0), divider);
      color.a = max(color.a, divider);

      if (uShowComparison > 0.0 && uHandleRadius > 0.0) {
         vec2 toCentre = vec2((vUv.x - uSplit) * uAspect, vUv.y - 0.5);
         // Edge is a fraction of the radius rather than fwidth(): derivatives
         // need an extension on WebGL1, and a shader that fails to compile
         // takes the whole canvas with it.
         float edge = uHandleRadius * 0.18;
         float handle = 1.0 - smoothstep(
            uHandleRadius - edge,
            uHandleRadius + edge,
            length(toCentre)
         );
         color.rgb = mix(color.rgb, vec3(1.0), handle);
         color.a = max(color.a, handle);
      }

      gl_FragColor = color;
   }
`;
export {
  BADGE_FONT_RATIO,
  BADGE_PADDING_X_RATIO,
  BADGE_PADDING_Y_RATIO,
  BADGE_SEGMENTS_X,
  BADGE_SIDE_RATIO,
  BADGE_TOP_RATIO,
  BADGE_Z_OFFSET,
  BEND_RADIUS_MULTIPLIER,
  CAMERA_DISTANCE_MULTIPLIER,
  COMPARE_HIT_RANGE_PCT,
  HANDLE_RADIUS_RATIO,
  MOBILE_BADGE_SEGMENTS_X,
  MOBILE_BEND_RADIUS_MULTIPLIER,
  MOBILE_BREAKPOINT,
  MOBILE_CAMERA_DISTANCE_MULTIPLIER,
  MOBILE_CARD_VISIBILITY_MARGIN_RATIO,
  MOBILE_COMPARE_HIT_RANGE_PCT,
  MOBILE_SEGMENTS_X,
  MOBILE_SEGMENTS_Y,
  SEGMENTS_X,
  SEGMENTS_Y,
  SLIDER_DRAG_INTENT_PX,
  fragmentShader,
  vertexShader
};
