import { CATALOG_INTRO } from "../config/catalog-intro";
import s from "./CatalogBrowser.styles";
import { CatalogIntegrationLinks } from "./CatalogIntegrationLinks";
function CatalogIntro({ kind }) {
  const copy = CATALOG_INTRO[kind];
  return <header className={s.intro}>
      {
    /* A background hero video will be added here later; keep the page particles visible for now. */
  }
      <div className={s.introHeading}>
        <h1 className={s.introTitle}>
          {copy.lead}
          <br />
          <span className="text-mint">{copy.accent}</span>
        </h1>
        <CatalogIntegrationLinks kind={kind} />
      </div>
    </header>;
}
export {
  CatalogIntro
};
