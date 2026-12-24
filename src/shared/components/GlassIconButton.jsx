import { cn } from "@/shared/utils/cn";
const GlassIconButton = ({
  active = false,
  className,
  children,
  type = "button",
  ...props
}) => <button
  type={type}
  className={cn(
    "grad-border flex size-9 cursor-pointer items-center justify-center rounded-10 bg-white/4 text-white/70 transition-[color,background-color,transform] duration-150 ease-out glass-shadow-2 hover:bg-white/8 hover:text-white active:scale-[0.93] disabled:cursor-not-allowed disabled:opacity-40",
    active ? "grad-mint-1 before:opacity-60" : "grad-white-1 before:opacity-20",
    className
  )}
  {...props}
>
    {children}
  </button>;
export {
  GlassIconButton
};
