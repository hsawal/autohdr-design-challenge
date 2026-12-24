"use client";
import Lottie from "lottie-react";
import animationData from "@/shared/animations/autohdr-loader.json";
function AutoHdrLoader({ className }) {
  return <Lottie animationData={animationData} loop autoplay className={className} />;
}
export {
  AutoHdrLoader
};
