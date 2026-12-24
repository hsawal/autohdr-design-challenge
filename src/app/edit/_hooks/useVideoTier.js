import { useEffect, useState } from "react";
import {
  FHD_QUERY,
  HD_QUERY,
  SD_QUERY
} from "@/app/edit/_config/showcases";
const TIER_QUERIES = [
  ["sd", SD_QUERY],
  ["hd", HD_QUERY],
  ["fhd", FHD_QUERY]
];
function pickTier() {
  for (const [tier, query] of TIER_QUERIES) {
    if (window.matchMedia(query).matches) return tier;
  }
  return "hd";
}
function useVideoTier() {
  const [tier, setTier] = useState(null);
  useEffect(() => {
    setTier(pickTier());
  }, []);
  return tier;
}
export {
  useVideoTier
};
