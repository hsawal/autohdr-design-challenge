import { cn } from "@/shared/utils/cn";
import s from "./TraceBorder.styles";
const SPIN_MS = 8e3;
const SPIN_EPOCH = Date.now();
const syncSpin = (el) => {
  if (!el) return;
  const offset = (Date.now() - SPIN_EPOCH) % SPIN_MS / 1e3;
  el.style.animationDelay = `-${offset}s`;
};
const TraceBorder = ({
  active,
  once,
  hold,
  variant = "teal",
  syncPhase,
  className
}) => {
  return <span
    aria-hidden
    className={cn(
      s.beam,
      variant === "white" ? s.white : variant === "red" ? s.red : s.teal,
      active && s.active,
      once && s.once,
      hold && s.hold,
      className
    )}
  >
      <span ref={syncPhase ? syncSpin : void 0} className={s.ring} />
    </span>;
};
export {
  TraceBorder
};
