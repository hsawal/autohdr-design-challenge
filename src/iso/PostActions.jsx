import React, { useRef, useState } from "react";
import { Bookmark, Heart, MessageCircle, Send, Star } from "lucide-react";
import { Icon, PickerTray, useReactionFx, useToast } from "@/shared/design";
import { cn } from "@/shared/utils/cn";
import { compact } from "./data";
import { actions, commentCount, likesOf, ratingOf, useStore } from "./store";
import { Rating } from "./ui";

// The rate picker: five 24px stars, left-aligned, with the average and count in grey.
// Hover previews the fill. A pick pops the star, then closes.
function RatePicker({ value, avg, count, onPick }) {
  const [hover, setHover] = useState(0);
  const [popped, setPopped] = useState(0);
  const lit = hover || popped || value;
  return (
    <div className="iso-ratepick">
      <div className="iso-ratepick__stars" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className="iso-ratepick__star" data-lit={n <= lit || undefined} data-pop={popped === n || undefined}
            onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)}
            onClick={(e) => { setPopped(n); onPick(n, e.currentTarget); }}>
            <Icon icon={Star} size={24} />
          </button>
        ))}
      </div>
      <p className="iso-ratepick__meta"><span className="ds-mono">{avg.toFixed(1)}</span> avg · <span className="ds-mono">{count.toLocaleString("en-US")}</span> {count === 1 ? "rating" : "ratings"}</p>
    </div>
  );
}

// One row of equal pills: Like, ★ rating, Comments, Shares, Saves. Used wherever a post shows its actions
// as a block (the Post page panel). The rating pill keeps showing the average; after you rate it turns
// mint ("yours") and its tooltip says what you gave.
export function PostPills({ post, onComments, onShare, className }) {
  const state = useStore();
  const toast = useToast();
  const fx = useReactionFx();
  const likeRef = useRef(null);
  const rateRef = useRef(null);
  const liked = !!state.liked[post.id];
  const saved = !!state.saved?.[post.id];
  const mine = state.rated[post.id] || 0;
  const rating = ratingOf(post, state);
  const avg = rating.value.toFixed(1);
  const tip = mine ? `You rated ${mine} · Avg ${avg}` : `Rate this post · Avg ${avg}`;
  const like = () => { if (!liked) fx.like?.(likeRef.current); actions.toggleLike(post.id); };
  return (
    <div className={cn("iso-pills", className)}>
      <button ref={likeRef} type="button" className="iso-pill" aria-pressed={liked} aria-label={`${liked ? "Liked" : "Like"}, ${likesOf(post, state)}`} onClick={like}>
        <Icon icon={Heart} size={18} /><span className="ds-mono">{compact(likesOf(post, state))}</span>
      </button>
      <PickerTray title="Rate this post" fit trigger={({ ref, props, open }) => (
        <button ref={(el) => { ref(el); rateRef.current = el; }} type="button" className="iso-pill" data-mine={mine > 0 || undefined} aria-expanded={open} aria-haspopup="dialog" title={tip} aria-label={`${tip}. ${rating.count} ratings`} {...props}>
          <Rating value={rating.value} size="md" className="iso-pill__rating" label={`${avg} average`} />
        </button>
      )}>
        {({ close }) => (
          <RatePicker value={mine} avg={rating.value} count={rating.count} onPick={(n, starEl) => {
            actions.rate(post.id, n);
            fx.rate?.(starEl, n, rateRef.current);
            toast(`You rated this ${n} star${n > 1 ? "s" : ""}`);
            setTimeout(close, 220);
          }} />
        )}
      </PickerTray>
      <button type="button" className="iso-pill" aria-label={`Comments, ${commentCount(post, state)}`} onClick={onComments}>
        <Icon icon={MessageCircle} size={18} /><span className="ds-mono">{compact(commentCount(post, state))}</span>
      </button>
      <button type="button" className="iso-pill" aria-label={`Share, ${post.shares || 0}`} onClick={onShare}>
        <Icon icon={Send} size={18} /><span className="ds-mono">{compact(post.shares || 0)}</span>
      </button>
      <button type="button" className="iso-pill" aria-pressed={saved} aria-label={`${saved ? "Saved" : "Save"}, ${(post.saves || 0) + (saved ? 1 : 0)}`} onClick={() => actions.toggleSave(post.id)}>
        <Icon icon={Bookmark} size={18} /><span className="ds-mono">{compact((post.saves || 0) + (saved ? 1 : 0))}</span>
      </button>
    </div>
  );
}
