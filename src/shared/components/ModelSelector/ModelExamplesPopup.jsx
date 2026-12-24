import Image from "@/image";
import { useEffect } from "react";
import { Button } from "@/shared/components/Button";
import { ComparisonCard } from "@/shared/components/ComparisonCard/ComparisonCard";
import { Modal } from "@/shared/components/Modal";
import { useModal } from "@/shared/hooks/useModal";
import { CloseIcon } from "@/shared/icons/CloseIcon";
const ModelExamplesPopup = ({
  model,
  onClose
}) => {
  const ref = useModal();
  useEffect(() => {
    if (!ref.current) return;
    if (model) {
      ref.current.open();
    } else {
      ref.current.close();
    }
  }, [model, ref]);
  return <Modal
    ref={ref}
    onClose={onClose}
    className="w-200"
    contentClassName="overflow-y-hidden"
  >
      <div className="flex h-[min(46rem,calc(100dvh-5rem))] min-h-0 flex-col gap-6 bg-white/4 p-4 md:p-6">
        <div className="flex shrink-0 items-start justify-between gap-6">
          <div className="flex min-w-0 flex-col gap-2">
            <h2 className="text-xl font-medium text-white md:text-2xl">
              {model?.displayName ?? model?.name}
            </h2>
            {model?.description && <p className="max-w-4xl body-text-14-20 text-white/70 md:body-text-16-20">
                {model.description}
              </p>}
          </div>
          <Button
    variant="outline"
    size="icon"
    className="shrink-0 before:opacity-50"
    aria-label="Close examples"
    onClick={onClose}
  >
            <CloseIcon />
          </Button>
        </div>

        {
    /* auto-rows-max + items-start: the tiles size themselves from
     `aspect-[4/3]`, so each row track must be exactly that tall. Left to
     grid's default stretch, the tracks are sized against the capped
     container height instead — once the set overflows (4+ rows) the tracks
     compress below the tiles and the photos paint over each other. */
  }
        <div className="grid min-h-0 auto-rows-max grid-cols-1 items-start gap-3 overflow-y-auto overscroll-contain md:grid-cols-2 xl:grid-cols-3">
          {model?.examples.map((example, index) => <div
    key={example.id}
    className="relative aspect-[4/3] w-full overflow-hidden rounded-20 grad-border grad-spin grad-white-7 before:opacity-20"
  >
              {example.rawImage ? <ComparisonCard
    before={example.rawImage}
    after={example.image}
    variant="gallery"
    ariaLabel={`${model.displayName ?? model.name}, example ${index + 1}: before and after`}
  /> : <Image
    src={example.image}
    alt={example.caption ?? model.name}
    fill
    sizes="(min-width: 1280px) 450px, (min-width: 768px) 50vw, 100vw"
    className="object-cover"
  />}
            </div>)}
        </div>
      </div>
    </Modal>;
};
export {
  ModelExamplesPopup
};
