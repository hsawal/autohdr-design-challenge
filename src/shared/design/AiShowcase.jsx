import React, { useEffect, useRef, useState } from "react";
import { DsButton, GenerateButton, GenerationLoading, MediaCard, CreditChip, UploadSlot, ToolGlyph, useToast, Icon } from "./index";
import {
  PromptInput, PromptInputBody, PromptInputTextarea, PromptInputHeader, PromptInputFooter, PromptInputTools,
  PromptInputSubmit, PromptInputAttachments, PromptInputAttachment, PromptInputSlotPicker,
  Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile, useSimulatedSteps,
  Reasoning, ReasoningTrigger, ReasoningContent, Shimmer, Suggestions, Suggestion, AiImage, ResultActions,
} from "./ai";
import { Section, DATA, FS, SLOTS, PHOTOS } from "./showcaseData";

// Showcase for the AI Elements ports. Every result here is scripted. There is no model and no network call.

const KIND = {
  models: { tab: "photo-models", type: "photo-model" },
  photo: { tab: "photo-presets", type: "photo-preset" },
  video: { tab: "video-presets", type: "video-preset" },
  templates: { tab: "video-templates", type: "video-template" },
};
const tool = (id) => DATA.tools.find((t) => t.id === id);
const toolHref = (t) => `#/${KIND[t.kind].tab}/${t.id}`;

function MiniSlots({ flash }) {
  return (
    <div className="dsx__mini" style={{ marginTop: 12 }}>
      {SLOTS.map((s) => (
        <div id={`dsx-ai-${s.id}`} key={s.id} data-flash={flash === s.id} className="ds-slot-wrap">
          <UploadSlot index={s.index} label={s.label} value={s.thumb} status="valid" />
        </div>
      ))}
    </div>
  );
}
function useFlash() {
  const [flash, setFlash] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const point = (id) => {
    setFlash(id);
    document.getElementById(`dsx-ai-${id}`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash(null), 1200);
  };
  return [flash, point];
}

// ---------- Prompt input ----------
function PromptDemo() {
  const [flash, point] = useFlash();
  const [sent, setSent] = useState(null);
  const [status, setStatus] = useState();
  return (
    <Section id="prompt" title="Prompt input" note="For tools that take an address, a catalog link or notes. Type @ for a photo, or attach a slot.">
      <PromptInput
        slots={SLOTS}
        onPointSlot={point}
        onSubmit={async (message) => {
          setStatus("submitted");
          await new Promise((r) => setTimeout(r, 700));
          setStatus(undefined);
          setSent({ text: message.text, attachments: message.files.map((f) => f.filename) });
        }}
      >
        <PromptInputHeader>
          <PromptInputAttachments>{(file) => <PromptInputAttachment key={file.id} data={file} />}</PromptInputAttachments>
        </PromptInputHeader>
        <PromptInputBody>
          <PromptInputTextarea placeholder="Add an address, a catalog link or notes. Type @ for a photo." />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools><PromptInputSlotPicker /></PromptInputTools>
          <PromptInputSubmit status={status} disabled={status === "submitted"} />
        </PromptInputFooter>
      </PromptInput>
      <MiniSlots flash={flash} />
      {sent && <pre className="dsx__pre ds-mono">{JSON.stringify(sent, null, 1)}</pre>}
    </Section>
  );
}

// ---------- Task, loading, result, actions ----------
const STEPS = [
  `Reading ${FS.inputs.length} photos`,
  "Matching the sun path",
  `Rendering ${FS.output.timeline.length} shots`,
  "Adding music",
];

function Timeline() {
  const total = FS.output.durationSeconds;
  return (
    <div className="dsx__timeline" role="img" aria-label={`Timeline, ${total.toFixed(1)} seconds`}>
      {FS.output.timeline.map((seg) => {
        const input = FS.inputs[seg.inputIndex];
        const len = seg.endSeconds - seg.startSeconds;
        return (
          <span key={seg.inputIndex} className="dsx__seg" style={{ flexGrow: len }} title={`${input.name}, ${seg.startSeconds.toFixed(1)} to ${seg.endSeconds.toFixed(1)} seconds`}>
            <span className="ds-mono">{String(seg.inputIndex + 1).padStart(2, "0")}</span>
            <span className="dsx__seg-t ds-mono">{len.toFixed(1)}s</span>
          </span>
        );
      })}
    </div>
  );
}

function RunDemo() {
  const toast = useToast();
  const [feedback, setFeedback] = useState(null);
  const { statuses, running, finished, run, reset } = useSimulatedSteps(STEPS, { interval: 900 });
  const done = statuses.filter((s) => s === "done").length;
  const progress = finished ? 1 : (done + (running ? 0.5 : 0)) / STEPS.length;
  const state = finished ? "done" : "loading";
  const idle = !running && !finished;
  return (
    <Section id="run" title="Task, loading and result actions" note={`Run a simulated ${FS.name}. Steps tick done in order.`}>
      <div className="dsx__drop">
        <div className="dsx__row" style={{ marginBottom: 12 }}>
          <GenerateButton cost={8} busy={running} onClick={() => { setFeedback(null); run(); }} disabled={running} />
          {finished && <DsButton variant="ghost" onClick={reset}>Reset</DsButton>}
        </div>

        {idle ? (
          <MediaCard video={FS.output.src} poster={FS.output.poster} alt={`${FS.name}, tool creator’s example`} tool={{ type: FS.type, name: FS.name }} toolBy={FS.creator} />
        ) : finished ? (
          <MediaCard video={FS.output.src} poster={FS.output.poster} alt={`${FS.name} result`} />
        ) : (
          <GenerationLoading input={PHOTOS[0]} result={FS.output.poster} state={state} progress={progress} label="Generating" />
        )}

        <div style={{ marginTop: 16 }}>
          <Task defaultOpen>
            <TaskTrigger title="Generation steps" meta={`${done}/${STEPS.length}`} />
            <TaskContent>
              {STEPS.map((s, i) => (
                <TaskItem key={s} status={statuses[i]}>
                  {s}
                  {i === 0 && statuses[i] !== "pending" && (
                    <span className="dsx__files">{FS.inputs.map((x) => <TaskItemFile key={x.name}>{x.name}</TaskItemFile>)}</span>
                  )}
                </TaskItem>
              ))}
            </TaskContent>
          </Task>
        </div>

        <p className="dsx__note" style={{ margin: "16px 0 8px" }}>Timeline from the example, {FS.output.durationSeconds.toFixed(1)} seconds.</p>
        <Timeline />

        {finished && (
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            <ResultActions
              feedback={feedback}
              onFeedback={setFeedback}
              onRegenerate={() => { setFeedback(null); run(); }}
              onShare={() => toast("Posted to feed")}
              onDownload={() => toast("Saved to your shoot")}
            />
            <CreditChip tool={{ type: FS.type, id: FS.catalogId, name: FS.name }} creator={FS.creator} from="post-002" />
          </div>
        )}
      </div>
    </Section>
  );
}

// ---------- Reasoning ----------
function WhyDemo() {
  const slot = (n) => FS.inputs[n];
  const fit = slot(1);
  const wrong = slot(0);
  return (
    <Section id="reasoning" title="Reasoning" note="Collapsed until asked. One or two lines.">
      <div className="dsx__why">
        <div className="dsx__why-item">
          <img src={fit.src} alt={fit.alt} />
          <div>
            <p className="dsx__why-h">{fit.alt} in {fit.name}</p>
            <Reasoning>
              <ReasoningTrigger />
              <ReasoningContent>{`Good fit. ${fit.description}`}</ReasoningContent>
            </Reasoning>
          </div>
        </div>
        <div className="dsx__why-item">
          <img src={slot(3).src} alt={slot(3).alt} />
          <div>
            <p className="dsx__why-h">{slot(3).alt} in {wrong.name}</p>
            <Reasoning>
              <ReasoningTrigger />
              <ReasoningContent>{`Not a match. ${wrong.name} needs this: ${wrong.description}`}</ReasoningContent>
            </Reasoning>
          </div>
        </div>
      </div>
    </Section>
  );
}

// ---------- Suggestion ----------
function SuggestDemo() {
  const picks = ["preset-melt-blue-hour", "model-twilight-golden", "clip-five-shot-sunlit-architecture-montage", "preset-pink-silk"].map(tool).filter(Boolean);
  const [last, setLast] = useState("");
  return (
    <Section id="suggestion" title="Suggestion" note="Try this look, and quick prompts.">
      <p className="ds-ask__label">Try this look</p>
      <Suggestions>
        {picks.map((t) => (
          <Suggestion key={t.id} kind="tool" suggestion={t.title} href={toolHref(t)} icon={undefined}>
            <ToolGlyph type={KIND[t.kind].type} />{t.title}
          </Suggestion>
        ))}
      </Suggestions>
      <p className="ds-ask__label" style={{ marginTop: 16 }}>Quick prompts</p>
      <Suggestions>
        {QUICK.map((q) => <Suggestion key={q} suggestion={q} onClick={setLast} />)}
      </Suggestions>
      {last && <p className="dsx__note ds-mono" style={{ marginTop: 8 }}>{last}</p>}
    </Section>
  );
}

// ---------- Image and actions ----------
function ImageDemo() {
  const toast = useToast();
  const [fb, setFb] = useState(null);
  const t = tool("preset-pink-silk");
  return (
    <Section id="image" title="Image and actions" note="Hover to see the before. On touch it plays while on screen.">
      <div className="dsx__drop">
        <AiImage src={t.after} before={t.before} alt={`${t.title} result`} />
        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
          <ResultActions feedback={fb} onFeedback={setFb} counts={{ up: 12, down: 1 }}
            onRegenerate={() => toast("Queued again")} onShare={() => toast("Posted to feed")} onDownload={() => toast("Saved to your shoot")} />
          <CreditChip tool={{ type: KIND[t.kind].type, id: t.id, name: t.title }} creator={t.creator} />
        </div>
      </div>
    </Section>
  );
}

// ---------- Ask ISO Room ----------
const QUICK = ["Twilight with a lit pool", "Warm sunlit rooms", "Cinematic tour with music", "Soft clouds after rain"];

// Scripted keyword match. No AI.
const RULES = [
  { keys: ["twilight", "dusk", "pool", "lit", "glow", "evening", "night"], need: 2, reason: "Twilight needs a daytime exterior with the sky in view. A lit pool reads best in a wide shot.", tools: ["preset-melt-blue-hour", "model-twilight-golden", "clip-pool-pullback-and-whip"] },
  { keys: ["sun", "window", "warm", "room", "interior", "light"], need: 1, reason: "Window light is the look. Use rooms where sun lands on a sofa or a table.", tools: ["clip-five-shot-sunlit-architecture-montage", "model-lisa", "preset-golden-edge"] },
  { keys: ["tour", "video", "music", "cinematic", "walkthrough"], need: 1, reason: "A tour needs a full set of shots from one shoot. Pick a template or a preset for a few key rooms.", tools: ["film-sunrise-autumn", "clip-five-shot-sunlit-architecture-montage", "clip-pool-terrace-lifestyle"] },
  { keys: ["cloud", "sky", "rain", "overcast", "grey", "gray"], need: 1, reason: "Only the sky changes here. Use an exterior with open sky above the roofline.", tools: ["preset-melt-afternoon-rain", "preset-cloud-streak-architecture", "preset-skyfall"] },
];
const FALLBACK = { reason: "No exact match. These are the top rated tools right now.", tools: [...DATA.tools].filter((t) => t.rating).sort((a, b) => b.rating - a.rating).slice(0, 3).map((t) => t.id) };

function match(text) {
  const q = text.toLowerCase();
  let best = null;
  let bestHits = 0;
  for (const r of RULES) {
    const hits = r.keys.filter((k) => q.includes(k)).length;
    if (hits >= r.need && hits > bestHits) { best = r; bestHits = hits; }
  }
  return best ?? FALLBACK;
}

function AskIsoRoom() {
  const [flash, point] = useFlash();
  const [status, setStatus] = useState();
  const [reply, setReply] = useState(null); // { q, reason, tools }
  const [thinking, setThinking] = useState(false);
  const ask = async (text, files = []) => {
    if (!text.trim() && !files.length) return;
    setStatus("submitted");
    setThinking(true);
    setReply(null);
    await new Promise((r) => setTimeout(r, 1100));
    const m = match(text);
    const picks = m.tools.map(tool).filter(Boolean).slice(0, 3);
    const using = files.length ? ` Using ${files.map((f) => f.filename).join(" and ")}.` : "";
    setReply({ q: text, reason: m.reason + using, tools: picks });
    setThinking(false);
    setStatus(undefined);
  };
  return (
    <Section id="iso-room" title="Ask ISO Room" note="Describe a look. A scripted match picks real tools from the catalog. No AI runs here.">
      <div className="ds-ask">
        <PromptInput slots={SLOTS} onPointSlot={point} onSubmit={(m) => ask(m.text, m.files)}>
          <PromptInputHeader>
            <PromptInputAttachments>{(file) => <PromptInputAttachment key={file.id} data={file} />}</PromptInputAttachments>
          </PromptInputHeader>
          <PromptInputBody>
            <PromptInputTextarea placeholder="Describe a look, like twilight with a lit pool" />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools><PromptInputSlotPicker /></PromptInputTools>
            <PromptInputSubmit status={status} disabled={status === "submitted"} />
          </PromptInputFooter>
        </PromptInput>
        <Suggestions>
          {QUICK.map((q) => <Suggestion key={q} suggestion={q} onClick={(t) => ask(t)} />)}
        </Suggestions>

        <div className="ds-ask__reply" aria-live="polite">
          {(thinking || reply) && (
            <Reasoning key={reply?.q ?? "thinking"} isStreaming={thinking} defaultOpen>
              <ReasoningTrigger getThinkingMessage={(streaming) => (streaming ? <Shimmer duration={1}>Matching tools</Shimmer> : <span>Why these picks</span>)} />
              {reply && <ReasoningContent>{reply.reason}</ReasoningContent>}
            </Reasoning>
          )}
          {reply && (
            <>
              <p className="ds-ask__label">Try this look</p>
              <Suggestions>
                {reply.tools.map((t) => (
                  <Suggestion key={t.id} kind="tool" suggestion={t.title} href={toolHref(t)}>
                    <ToolGlyph type={KIND[t.kind].type} />{t.title}
                  </Suggestion>
                ))}
              </Suggestions>
            </>
          )}
        </div>
      </div>
      <MiniSlots flash={flash} />
    </Section>
  );
}

export function AiShowcase() {
  return (
    <>
      <PromptDemo />
      <RunDemo />
      <WhyDemo />
      <SuggestDemo />
      <ImageDemo />
      <AskIsoRoom />
    </>
  );
}
