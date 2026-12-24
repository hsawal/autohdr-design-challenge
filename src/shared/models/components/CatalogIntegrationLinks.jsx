import Image from "@/image";
import { TraceBorder } from "@/shared/components/TraceBorder/TraceBorder";
import { ClaudeIcon } from "@/shared/icons/ClaudeIcon";
import { OpenAiIcon } from "@/shared/icons/OpenAiIcon";
import { SocialYTIcon } from "@/shared/icons/socials/SocialYTIcon";
import {
  CATALOG_BREAKDOWNS,
  VIDEO_PRESET_PLUGIN
} from "../config/catalog-intro";
import s from "./CatalogIntegrationLinks.styles";
const AGENT_SETUP = "https://www.autohdr.com/api?tab=claude";

function MobileAgentLinks() {
  return (
    <div className={s.mobileAgents}>
      <a target="_blank" rel="noopener noreferrer" href={AGENT_SETUP} className={s.agentLink}>
        <span className={s.label}>Use in your</span>
        AI Agent
      </a>
      <a target="_blank" rel="noopener noreferrer" href={AGENT_SETUP} aria-label="Set up Claude">
        <ClaudeIcon />
      </a>
      <a target="_blank" rel="noopener noreferrer" href="https://www.autohdr.com/api?tab=chatgpt" aria-label="Set up ChatGPT">
        <OpenAiIcon />
      </a>
      <a target="_blank" rel="noopener noreferrer" href="https://www.autohdr.com/api?tab=grok" aria-label="Set up Grok Bot">
        <Image
          src="./chrome/grok.svg"
          alt=""
          width={20}
          height={20}
        />
      </a>
    </div>
  );
}

function CatalogIntegrationLinks({ kind }) {
  const breakdown = CATALOG_BREAKDOWNS[kind];
  return <nav className={s.links} aria-label="Use AutoHDR in your tools">
      <span className={s.label}>Use in your</span>
      <div className={s.options}>
        <MobileAgentLinks />
        <a
    className={s.desktop}
    role="link" aria-disabled="true" tabIndex={0}
    aria-label="Use in my AI Agent"
  >
          <TraceBorder className={s.hoverTrace} />
          AI Agent
        </a>
        <span className={s.divider} aria-hidden="true">
          |
        </span>
        <a className={s.desktop} role="link" aria-disabled="true" tabIndex={0} aria-label="Integrate in my platform">
          <TraceBorder className={s.hoverTrace} />
          Platform
        </a>
        {kind === "video" && <>
            <span className={s.divider} aria-hidden="true">
              |
            </span>
            <a
    role="link" aria-disabled="true" tabIndex={0}
    target="_blank"
    rel="noopener noreferrer"
  >
              <TraceBorder className={s.hoverTrace} />
              <Image
    src={VIDEO_PRESET_PLUGIN.icon}
    alt={VIDEO_PRESET_PLUGIN.label}
    width={24}
    height={24}
  />
            </a>
          </>}
      </div>
      {breakdown && <a
    className={s.breakdown}
    role="link" aria-disabled="true" tabIndex={0}
    target="_blank"
    rel="noopener noreferrer"
  >
          <TraceBorder className={s.hoverTrace} />
          <SocialYTIcon />
          {breakdown.label}
        </a>}
    </nav>;
}
export {
  CatalogIntegrationLinks
};
