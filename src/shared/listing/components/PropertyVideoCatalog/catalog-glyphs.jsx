function EnlargeGlyph() {
  return <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
  >
      <path
    d="M7 2h3v3M5 10H2V7M10 2 7.2 4.8M2 10 4.8 7.2"
    stroke="currentColor"
    strokeWidth="1.3"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
    </svg>;
}
function PlayGlyph() {
  return <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
  >
      <path d="M2.4 2.1v7.8L10 6 2.4 2.1Z" fill="currentColor" />
    </svg>;
}
function PauseGlyph() {
  return <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
  >
      <path d="M3 2.25h2v7.5H3v-7.5Zm4 0h2v7.5H7v-7.5Z" fill="currentColor" />
    </svg>;
}
function SpeakerGlyph() {
  return <svg
    aria-hidden="true"
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
  >
      <path d="M2.2 5.1h1.7L6.6 3.2v7.6L3.9 8.9H2.2V5.1Z" fill="currentColor" />
      <path
    d="M8.4 5.2a2.1 2.1 0 0 1 0 3.6M10 4a3.7 3.7 0 0 1 0 6"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
  />
    </svg>;
}
function MutedGlyph() {
  return <svg
    aria-hidden="true"
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
  >
      <path d="M2.2 5.1h1.7L6.6 3.2v7.6L3.9 8.9H2.2V5.1Z" fill="currentColor" />
      <path
    d="m8.3 5.6 3.3 3.3M11.6 5.6 8.3 8.9"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
  />
    </svg>;
}
function CloseGlyph() {
  return <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
  >
      <path
    d="M2.5 2.5 9.5 9.5M9.5 2.5 2.5 9.5"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
  />
    </svg>;
}
export {
  CloseGlyph,
  EnlargeGlyph,
  MutedGlyph,
  PauseGlyph,
  PlayGlyph,
  SpeakerGlyph
};
