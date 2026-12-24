import { useEffect, useRef } from "react";
const useModal = (props) => {
  const ref = useRef(null);
  useEffect(() => {
    const modal = ref.current?.ref;
    const onClose = props?.onClose;
    if (!modal || !onClose) return;
    modal.addEventListener("close", onClose);
    return () => modal.removeEventListener("close", onClose);
  }, [props]);
  return ref;
};
export {
  useModal
};
