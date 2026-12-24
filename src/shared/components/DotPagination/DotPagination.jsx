import clsx from "clsx";
import s from "./DotPagination.styles";
const DotPagination = ({ items, activeItemIndex, type = "horizontal" }) => {
  return <div
    className={clsx(
      s.pagination,
      type === "vertical" && s.vertical,
      type === "horizontal" && s.horizontal
    )}
  >
      {items.map((_item, idx) => <div
    key={idx}
    className={clsx(s.paginationItem, activeItemIndex === idx && s.active)}
  />)}
    </div>;
};
export {
  DotPagination
};
