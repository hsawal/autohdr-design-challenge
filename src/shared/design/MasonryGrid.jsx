import React from "react";
import { cn } from "@/shared/utils/cn";

// Responsive masonry for feed and Explore tiles, in CSS columns: 1 on phones so media spans the width,
// then 2, 3, 4 and 5 columns from 600, 900, 1200 and 1600px. Tiles keep their own aspect ratio. Order runs down each
// column, so put the best tiles first. Override with the columns prop (a number).
export function MasonryGrid({ children, columns, gap = 12, className, ...props }) {
  const style = { "--ds-gap": `${gap}px`, ...(columns ? { "--ds-cols": columns } : null) };
  return (
    <div className={cn("ds-masonry", columns && "ds-masonry--fixed", className)} style={style} {...props}>
      {React.Children.map(children, (child) => child && <div className="ds-masonry__item">{child}</div>)}
    </div>
  );
}
