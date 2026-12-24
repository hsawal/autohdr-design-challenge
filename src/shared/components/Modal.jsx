import { AnimatePresence, motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from "react";
import { cn } from "@/shared/utils/cn";
let bodyScrollLockCount = 0;
let previousBodyOverflow = "";
const Modal = ({
  children,
  className,
  contentClassName,
  onClose,
  ref,
  open: controlledOpen,
  bare,
  backdropClassName,
  dismissible = true
}) => {
  const dialogRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (!isOpen) return;
    if (bodyScrollLockCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    bodyScrollLockCount += 1;
    return () => {
      bodyScrollLockCount = Math.max(0, bodyScrollLockCount - 1);
      if (bodyScrollLockCount === 0) {
        document.body.style.overflow = previousBodyOverflow;
      }
    };
  }, [isOpen]);
  const open = useCallback(() => {
    setIsOpen(true);
    dialogRef.current?.showModal();
  }, []);
  const close = useCallback(() => {
    setIsOpen(false);
    setTimeout(() => {
      dialogRef.current?.close();
    }, 340);
  }, []);
  useEffect(() => {
    if (controlledOpen === void 0) return;
    if (controlledOpen) {
      setIsOpen(true);
      dialogRef.current?.showModal();
    } else {
      setIsOpen(false);
      setTimeout(() => {
        dialogRef.current?.close();
      }, 340);
    }
  }, [controlledOpen]);
  useImperativeHandle(
    ref,
    () => ({
      open,
      close,
      isOpen,
      get ref() {
        return dialogRef.current;
      }
    }),
    [close, isOpen, open]
  );
  return <dialog
    ref={dialogRef}
    className={cn(
      "m-auto max-h-[calc(100vh-5rem)] min-h-0 w-fit max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden border-0 bg-transparent p-0 outline-0 backdrop:bg-transparent open:flex",
      className
    )}
    onClose={(e) => {
      if (e.target !== e.currentTarget) return;
      setIsOpen(false);
      onClose?.();
    }}
    onCancel={(e) => {
      if (!dismissible) e.preventDefault();
    }}
  >
      <AnimatePresence>
        {isOpen && <motion.div
    key="backdrop"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.333, ease: [0.16, 1, 0.3, 1] }}
    className={cn(
      "fixed inset-0 bg-black/20 backdrop-blur-md",
      backdropClassName
    )}
    onClick={dismissible ? close : void 0}
  />}
        {isOpen && <motion.div
    key="panel"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.333, ease: [0.16, 1, 0.3, 1] }}
    className={cn(
      "relative z-1 flex min-h-0 flex-col",
      !bare && "grad-border overflow-x-hidden overflow-y-auto rounded-4xl grad-white-6 [--blur:40px] before:opacity-20 bg-mint/2",
      contentClassName
    )}
  >
            {children}
          </motion.div>}
      </AnimatePresence>
    </dialog>;
};
export {
  Modal
};
