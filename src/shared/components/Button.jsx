"use client";
import { cva } from "class-variance-authority";
import { useRouter } from "@/routing";
import * as React from "react";
import { cn } from "@/shared/utils/cn";
const GLASS_SURFACE_CLASS = "grad-border text-white glass-shadow-2 grad-glass-7 [--angle:-50deg] [background:linear-gradient(rgba(255,255,255,0.04),rgba(255,255,255,0.04)),linear-gradient(-7deg,rgba(255,255,255,0.06)_5%,rgba(0,0,0,0.04))] before:opacity-35 hover:bg-white/6";
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-3 whitespace-nowrap [transition:150ms_ease] [transition-property:opacity,outline,color,border,background,transform] active:scale-[0.97] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 rounded-4xl font-medium cursor-pointer ",
  {
    variants: {
      variant: {
        whiteWithBorder: cn(
          "relative bg-white text-black shadow-xs before:pointer-events-none before:absolute before:-inset-0.5 before:-z-1 before:rounded-4xl before:bg-white/8 hover:text-mint disabled:opacity-32"
        ),
        white: cn(
          "relative border-white/8 bg-white text-black transition duration-300 hover:text-mint disabled:opacity-32"
        ),
        greyBlue: cn(
          "grad-border bg-grey-blue/24 grad-white-5 before:opacity-20 after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:bg-white/6"
        ),
        dark: cn(
          "grad-border text-white drop-shadow-[-1px_0_2px_rgba(255,255,255,0.3)] grad-white-3 [background:linear-gradient(150deg,rgba(255,255,255,0.2),rgba(0,0,0,0)_70%),black] before:z-1 before:p-0.5 before:opacity-100 before:[--angle:160deg]"
        ),
        outline: cn(
          "grad-spin grad-border bg-white/4 text-white grad-white-1 before:p-0.5 before:opacity-20 hover:bg-white/12 disabled:opacity-50"
        ),
        glass: GLASS_SURFACE_CLASS,
        stars: cn(
          "btn-stars relative text-mint glass-shadow-2 grad-glass-7 [--angle:-50deg] [background:rgba(48,212,241,0.08)] before:u-border-gradient-[linear-gradient(170deg,rgba(48,212,241,0.08)_20%,rgba(48,212,241,0.4),rgba(48,212,241,0.08)_80%)] before:p-0.5! hover:bg-white/6"
        )
      },
      size: {
        big: "h-14 px-6 py-2 body-text-18-24",
        default: "h-13 px-6 py-2 body-text-18-24",
        md: "py-2 px-6 h-12 body-text-16-20 ",
        sm: "px-6 py-2 h-11 body-text-14-20 tracking-2",
        xs: "px-6 py-2 h-9 body-text-14-20 tracking-2",
        icon: cn("size-9 shrink-0 rounded-4xl grad-white-5 md:size-10")
      }
    },
    defaultVariants: {
      variant: "white",
      size: "default"
    }
  }
);
const isInternalHref = (href) => href.startsWith("/") && !href.startsWith("//");
const Button = React.forwardRef(
  ({ className, variant, size, children, as: Tag = "button", ...props }, ref) => {
    const router = useRouter();
    const handleClick = (ev) => {
      const routable = Tag === "a" && props.href && isInternalHref(props.href) && !props.target && ev.button === 0 && !(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey);
      if (routable) {
        ev.preventDefault();
        router.push(props.href);
      }
      props.onClick?.(ev);
    };
    return <Tag
      type={Tag === "button" ? "button" : void 0}
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
      onClick={handleClick}
    >
        {variant === "stars" ? <>
            <span className="btn-stars__field" aria-hidden="true" />
            <span className="btn-stars__content">{children}</span>
          </> : children}
      </Tag>;
  }
);
Button.displayName = "Button";
export {
  Button,
  GLASS_SURFACE_CLASS,
  buttonVariants
};
