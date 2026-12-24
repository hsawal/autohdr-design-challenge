import { useLayoutEffect, useState } from "react";
function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  useLayoutEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}
export {
  useMediaQuery
};
