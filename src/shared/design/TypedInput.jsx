import React, { useId, useMemo } from "react";
import * as Switch from "@radix-ui/react-switch";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { Link2, MapPin, Minus, Pause, Play, Plus } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "./icons";
import { pad2 } from "./UploadSlot";

// Same shell as the upload slot. kind: text | address | link | number | toggle | choice | audio.
// Controlled: pass value and onChange(value). Nothing is sent anywhere.
export function TypedInput({
  kind = "text",
  index,
  label,
  help,
  error,
  valid,
  value,
  onChange,
  placeholder,
  options = [],
  min = 0,
  max = 99,
  step = 1,
  unit,
  audio,
  className,
}) {
  const id = useId();
  const state = error ? "error" : valid ? "valid" : "idle";
  const helpText = error || help;
  const Label = kind === "number" || kind === "choice" ? "span" : "label";

  return (
    <div className={cn("ds-field", className)} data-state={state} data-kind={kind}>
      <div className="ds-field__head">
        {index != null && <span className="ds-field__num ds-mono">{pad2(index)}</span>}
        <Label htmlFor={Label === "label" ? id : undefined} id={`${id}-label`}>{label}</Label>
      </div>

      {(kind === "text" || kind === "address" || kind === "link") && (
        <div className="ds-field__row">
          {kind === "address" && <Icon icon={MapPin} />}
          {kind === "link" && <Icon icon={Link2} />}
          <input
            id={id}
            className="ds-field__input"
            type={kind === "link" ? "url" : "text"}
            inputMode={kind === "link" ? "url" : undefined}
            autoComplete={kind === "address" ? "street-address" : kind === "link" ? "url" : "off"}
            enterKeyHint="done"
            spellCheck={false}
            placeholder={placeholder}
            value={value ?? ""}
            onChange={(e) => onChange?.(e.target.value)}
            aria-invalid={Boolean(error) || undefined}
          />
        </div>
      )}

      {kind === "number" && (
        <div className="ds-stepper" role="group" aria-labelledby={`${id}-label`}>
          <button
            type="button"
            className="ds-stepper__btn"
            aria-label={`Decrease ${label}`}
            disabled={value <= min}
            onClick={() => onChange?.(Math.max(min, value - step))}
          >
            <Icon icon={Minus} />
          </button>
          <span id={id} className="ds-stepper__value ds-mono" aria-live="polite">
            {value}{unit ? ` ${unit}` : ""}
          </span>
          <button
            type="button"
            className="ds-stepper__btn"
            aria-label={`Increase ${label}`}
            disabled={value >= max}
            onClick={() => onChange?.(Math.min(max, value + step))}
          >
            <Icon icon={Plus} />
          </button>
        </div>
      )}

      {kind === "toggle" && (
        <div className="ds-field__row" style={{ justifyContent: "space-between" }}>
          <span>{value ? "Yes" : "No"}</span>
          <Switch.Root id={id} className="ds-switch" checked={Boolean(value)} onCheckedChange={onChange}>
            <Switch.Thumb className="ds-switch__thumb" />
          </Switch.Root>
        </div>
      )}

      {kind === "choice" && (
        <RadioGroup.Root
          className="ds-choice"
          value={value}
          onValueChange={onChange}
          aria-labelledby={`${id}-label`}
        >
          {options.map((o) => (
            <RadioGroup.Item key={o.value} value={o.value} className="ds-choice__item">
              {o.label}
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
      )}

      {kind === "audio" && <AudioRow id={id} audio={audio} playing={Boolean(value)} onToggle={() => onChange?.(!value)} />}

      {helpText && <span className="ds-field__help" data-error={Boolean(error)}>{helpText}</span>}
    </div>
  );
}

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Decorative waveform. Playback itself belongs to the page that owns the audio.
function AudioRow({ id, audio = {}, playing, onToggle }) {
  const bars = useMemo(() => Array.from({ length: 32 }, (_, i) => 18 + Math.round(Math.abs(Math.sin(i * 1.7) * 70 + Math.cos(i * 0.6) * 20))), []);
  return (
    <div className="ds-audio" data-playing={playing}>
      <button
        id={id}
        type="button"
        className="ds-audio__play"
        aria-pressed={playing}
        aria-label={playing ? `Pause ${audio.name ?? "track"}` : `Play ${audio.name ?? "track"}`}
        onClick={onToggle}
      >
        <Icon icon={playing ? Pause : Play} />
      </button>
      <div className="ds-audio__bars" aria-hidden="true">
        {bars.map((h, i) => (
          <span key={i} className="ds-audio__bar" style={{ height: `${h}%`, animationDelay: `${(i % 8) * 60}ms` }} />
        ))}
      </div>
      <span className="ds-audio__time ds-mono">{audio.name ? `${audio.name} ` : ""}{mmss(audio.duration ?? 0)}</span>
    </div>
  );
}
