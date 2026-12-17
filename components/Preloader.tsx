import { PRELOADER_CSS, PRELOADER_JS, PRELOADER_SVG } from './preloader-data';

/** Approved preloader "Fortschritt": once per browser session, skipped with reduced motion or ?nopl. */
export function Preloader() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PRELOADER_CSS }} />
      <div className="srpl" data-srpl="" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PRELOADER_SVG }} />
      <script dangerouslySetInnerHTML={{ __html: PRELOADER_JS }} />
    </>
  );
}
