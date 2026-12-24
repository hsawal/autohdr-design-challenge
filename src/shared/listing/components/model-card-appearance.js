const modelCardAppearance = {
  frame: "relative rounded-3xl bg-white/4 backdrop-blur-md before:u-border-gradient-[linear-gradient(240deg,transparent,rgba(255,255,255,0.2))] group transition-colors duration-200",
  gridShape: "md:grid",
  gridFloor: "pointer-events-none hidden md:col-start-1 md:row-start-1 md:block md:aspect-[4/3] md:self-start",
  inset: "min-w-0 p-1",
  gridInset: "md:col-start-1 md:row-start-1 md:flex md:flex-col",
  interactive: "cursor-pointer hover:bg-white/12",
  media: "relative h-38.5 overflow-hidden rounded-20",
  gridMedia: "md:aspect-[2/1] md:h-auto md:shrink-0",
  content: "flex w-full items-center justify-between gap-1 px-3 pb-1.5 pt-2",
  gridContent: "md:min-h-22 md:flex-1 md:items-start",
  title: "min-w-0 body-text-18-24 coming-soon-title",
  description: "line-clamp-1 body-text-16-20 text-white/60 max-md:line-clamp-2 max-md:[overflow-wrap:anywhere]",
  labels: "absolute top-3 right-3 z-20 flex items-center gap-1.5 empty:hidden max-md:flex-col max-md:items-end max-md:gap-1",
  label: "min-w-0! px-4! whitespace-nowrap max-md:h-6 max-md:px-2.5!",
  grid: "grid w-full grid-cols-3 gap-6 max-md:grid-cols-2 max-md:gap-2"
};
export {
  modelCardAppearance
};
