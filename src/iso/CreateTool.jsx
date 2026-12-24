import { ToolLogo } from "./toolLogos";
import React, { useEffect, useMemo, useState } from "react";
import { Check, Minus, Plus, Shuffle, X } from "lucide-react";
import { DsButton, Icon, ToolGlyph, useToast } from "@/shared/design";
import { cn } from "@/shared/utils/cn";
import { CLOCK, ME, TYPES, TYPE_BY_ID, makeCreatedTool, registerTool, slug, toolHref } from "./data";
import { actions, useStore } from "./store";
import { FitImg } from "./media";
import { CATEGORIES } from "./categories";
import { ToolCard } from "./Tools";
import { ConfirmDialog } from "./Confirm";
import { prevHash, setLeaveGuard } from "./nav";

// Create tool, a light version: what the tool takes, one example in and out, then the details.
// A live spec card shows what photographers will see. Publishing adds the tool to Tools, your profile,
// its own Tool page and Activity, saved in isoroom.v1.
const BLURB_MAX = 65;
const STEPS = ["What it takes", "Example in and out", "Name and details"];

export function CreateToolPage() {
  const toast = useToast();
  const gallery = useStore((s) => s.gallery);
  const pairs = useMemo(() => gallery.filter((g) => g.before && g.src && !g.video), [gallery]);
  const [step, setStep] = useState(1);
  const [inputs, setInputs] = useState([{ name: "Original photo", description: "One clear photo with the whole room in view." }]);
  const [pick, setPick] = useState(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("photo-presets");
  const [cat, setCat] = useState(CATEGORIES["photo-presets"][0].id);
  const [cost, setCost] = useState(2);
  const [blurb, setBlurb] = useState("");
  const [seed, setSeed] = useState(0); // Shuffle reseeds the logo accent
  const [ask, setAsk] = useState(null);
  const ex = pairs.find((g) => g.id === pick) || null;
  const catDef = CATEGORIES[type].find((c) => c.id === cat) || CATEGORIES[type][0];
  const dirty = Boolean(pick || name || blurb || inputs.length > 1);
  const origin = useMemo(() => { const p = prevHash(); return p && !p.startsWith("#/create-tool") ? p : "#/tools"; }, []);
  useEffect(() => {
    if (!dirty) { setLeaveGuard(null); return; }
    setLeaveGuard((next) => { if (next.startsWith("#/create-tool")) return true; setAsk(next); return false; });
    return () => setLeaveGuard(null);
  }, [dirty]);

  const id = `my-${slug(name || "new-tool")}-${(ME.handle.length + inputs.length + cost).toString(36)}`;
  const draft = makeCreatedTool({
    id, type, name: name || "Your tool name", blurb: blurb || "What your tool does, in one line.", creator: ME.name, creatorHandle: ME.handle, cost,
    categories: [catDef.tags[0]], categoryId: catDef.id, logoSeed: seed, before: ex?.before, after: ex?.src, inputs, publishedAt: CLOCK,
  });
  const ready = [inputs.every((i) => i.name.trim()), Boolean(ex), name.trim().length >= 2 && blurb.trim().length >= 8];
  const publish = () => {
    const d = { id, type, name: name.trim(), blurb: blurb.trim(), creator: ME.name, creatorHandle: ME.handle, cost, categories: [catDef.tags[0]], categoryId: catDef.id, logoSeed: seed, before: ex.before, after: ex.src, inputs, publishedAt: CLOCK - 60000 };
    registerTool(d);
    actions.createTool(d);
    setLeaveGuard(null);
    toast(`${d.name} is live in Tools`);
    location.hash = toolHref({ type, id });
  };
  const setInput = (i, k, v) => setInputs((l) => l.map((x, n) => (n === i ? { ...x, [k]: v } : x)));

  return (
    <div className="iso-page iso-ct">
      <button type="button" className="iso-back iso-pubcancel" onClick={() => (dirty ? setAsk(origin) : (location.hash = origin))}><Icon icon={X} size={16} /><span>Cancel</span></button>
      {ask && <ConfirmDialog id="ct-cf" title="Discard this tool?" body="Nothing you filled in will be kept." onCancel={() => setAsk(null)}
        actions={[{ label: "Keep editing", variant: "ghost", onClick: () => setAsk(null) }, { label: "Discard", variant: "danger", onClick: () => { const to = ask; setAsk(null); setLeaveGuard(null); location.hash = to; } }]} />}
      <header className="iso-pagehead">
        <p className="iso-pubhead__step ds-mono">Step {step} of 3</p>
        <h1 className="iso-h1">Create a tool</h1>
        <p className="iso-sub">Turn a look you edit often into a tool other photographers can use. You earn when they do.</p>
      </header>
      <ol className="iso-ct__steps" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s}><button type="button" className="iso-ct__stepbtn" aria-current={step === i + 1 ? "step" : undefined} disabled={i + 1 > step && !ready.slice(0, i).every(Boolean)} onClick={() => setStep(i + 1)}>
            <span className="ds-mono">{i + 1 < step && ready[i] ? <Icon icon={Check} size={14} /> : i + 1}</span>{s}
          </button></li>
        ))}
      </ol>
      <div className="iso-ct__grid">
        <section className="iso-ct__form" aria-label={STEPS[step - 1]}>
          {step === 1 && (
            <>
              <h2 className="iso-h3">What photographers bring</h2>
              <p className="iso-sub">Name each input in the order your tool reads it.</p>
              <ol className="iso-ct__inputs">
                {inputs.map((x, i) => (
                  <li key={i}>
                    <span className="ds-mono iso-ct__n">{i + 1}</span>
                    <label className="iso-ct__field"><span>Input name</span><input value={x.name} onChange={(e) => setInput(i, "name", e.target.value.slice(0, 40))} /></label>
                    <label className="iso-ct__field"><span>What to shoot</span><input value={x.description} onChange={(e) => setInput(i, "description", e.target.value.slice(0, 90))} /></label>
                    {inputs.length > 1 && <button type="button" className="iso-iconbtn" aria-label={`Remove input ${i + 1}`} onClick={() => setInputs((l) => l.filter((_, n) => n !== i))}><Icon icon={Minus} /></button>}
                  </li>
                ))}
              </ol>
              {inputs.length < 5 && <button type="button" className="iso-textbtn" onClick={() => setInputs((l) => [...l, { name: `Photo ${l.length + 1}`, description: "" }])}><Icon icon={Plus} size={16} />Add an input</button>}
            </>
          )}
          {step === 2 && (
            <>
              <h2 className="iso-h3">Example in and out</h2>
              <p className="iso-sub">Pick one of your edits. Its original becomes the example input and the edit becomes the example result.</p>
              {pairs.length === 0 ? <p className="iso-sub">You need an edited photo in Your gallery first. Make one in Tools.</p> : (
                <ul className="iso-ct__pairs">
                  {pairs.map((g) => (
                    <li key={g.id}><button type="button" className="iso-ct__pair" aria-pressed={pick === g.id} onClick={() => setPick(g.id)}>
                      <span className="iso-fithost"><FitImg src={g.before} alt="" frame={3 / 2} /></span><span className="iso-fithost"><FitImg src={g.src} alt="" frame={3 / 2} /></span>
                      <span className="iso-ct__pairlbl">{g.property}</span>
                    </button></li>
                  ))}
                </ul>
              )}
            </>
          )}
          {step === 3 && (
            <>
              <h2 className="iso-h3">Name and details</h2>
              <label className="iso-ct__field"><span>Tool name</span><input value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder="Hill Country Dusk" /></label>
              <div className="iso-ct__row">
                <label className="iso-ct__field"><span>Type</span>
                  <select value={type} onChange={(e) => { setType(e.target.value); setCat(CATEGORIES[e.target.value][0].id); }}>{TYPES.map((t) => <option key={t.id} value={t.id}>{t.single}</option>)}</select>
                </label>
                <label className="iso-ct__field"><span>Category</span>
                  <select value={cat} onChange={(e) => setCat(e.target.value)}>{CATEGORIES[type].map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
                </label>
                <label className="iso-ct__field iso-ct__cost"><span>Credits per run</span><input type="number" inputMode="numeric" min={1} max={60} value={cost} onChange={(e) => setCost(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} /></label>
              </div>
              <label className="iso-ct__field"><span>One line about it</span>
                <input value={blurb} onChange={(e) => setBlurb(e.target.value.slice(0, BLURB_MAX))} placeholder="Warm dusk light with every window glowing." aria-describedby="ct-blurb-n" />
                <small id="ct-blurb-n" className="ds-mono">{blurb.length} / {BLURB_MAX}</small>
              </label>
            </>
          )}
          <div className="iso-ct__acts">
            {step > 1 && <DsButton variant="ghost" onClick={() => setStep(step - 1)}>Back</DsButton>}
            {step < 3
              ? <DsButton variant="primary" stars={false} disabled={!ready[step - 1]} onClick={() => setStep(step + 1)}>{step === 1 ? "Add an example" : "Add the details"}</DsButton>
              : <DsButton variant="primary" stars={false} disabled={!ready.every(Boolean)} onClick={publish}>Publish tool</DsButton>}
          </div>
          {step < 3 && !ready[step - 1] && <p className="iso-ct__why">{step === 1 ? "Give every input a name." : "Pick an example to continue."}</p>}
          {step === 3 && !ready[2] && <p className="iso-ct__why">Add a name and a one line description.</p>}
        </section>
        <aside className="iso-ct__preview" aria-label="Preview">
          <p className="iso-pub3__label">How it shows in Tools</p>
          <ToolCard tool={draft} />
          <p className="iso-ct__meta"><ToolGlyph type={type} size={14} />{TYPE_BY_ID[type].single} · {catDef.label}</p>
          <div className="iso-ct__logo">
            <ToolLogo tool={draft} size={56} />
            <span className="iso-ct__logotext">The logo comes from the type, category and name.</span>
            <DsButton variant="secondary" onClick={() => setSeed((n) => n + 1)} aria-label="Shuffle the logo color"><Icon icon={Shuffle} size={16} />Shuffle</DsButton>
          </div>
        </aside>
      </div>
    </div>
  );
}
