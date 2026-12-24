import clsx from "clsx";
import s from "./GlassBadge.styles";
const GlassBadge = ({
  text,
  children,
  className,
  style,
  as: Tag = "span",
  onClick
}) => {
  return <Tag
    className={clsx(
      className,
      s.badge,
      "grad-move grad-border back-blur flex items-center gap-2 rounded-4xl py-2 pr-3 pl-4 glass-shadow-3 grad-glass-7 [--blur:20px] before:opacity-40",
      // Only look clickable when it actually does something; plain label tags
      // (edit-to-edit, raw-to-edit, etc.) keep the default arrow cursor.
      onClick && "cursor-pointer"
    )}
    style={style}
    onClick={onClick}
  >
      {text || children}
    </Tag>;
};
export {
  GlassBadge
};
