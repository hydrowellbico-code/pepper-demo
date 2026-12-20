import "server-only";
import { capturedPages, readSection } from "@/lib/sections";

/**
 * CONTENT: the Digioh app embed ("Low Impact Javascript" app block of the live theme) that renders the size quiz on
 * /pages/size-quiz and /pages/size-quiz-results. The runtime is served locally (public/apps/digioh, built by
 * scripts/build_digioh.py from the files downloaded from forms.wearpepper.com); its network calls are answered in the
 * browser (scripts/digioh_shim.js), so nothing is sent anywhere.
 */
export const DIGIOH_LOADER =
  "<!--START Digioh Low Impact Javascript-->\n\n<script async type='text/javascript' src='/apps/digioh/w37htfhcq2/vendor/ffc34625-b178-44ee-ac4e-bbe28f8bef39/lightbox_speed.js'></script>\n\n<!--END Digioh Low Impact Javascript-->";

/** <main> content of a captured page followed by the Digioh loader. */
export function mainWithDigioh(key: string): string {
  const page = capturedPages[key];
  return page.sections.map((s) => readSection(s.file)).join("") + DIGIOH_LOADER;
}
