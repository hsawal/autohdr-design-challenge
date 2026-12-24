import catalog from "./catalog.json";
import display from "./display.json";

export { catalog, display };
Object.assign(window.KIT, {catalog, display});
export const confirmHidingUploadProgress = () => true;
