/**
 * Shared page-scroll lock. Several overlays (intro loader, launch popup) can hold it at
 * once; scrolling comes back only when the last one releases, so they never undo each
 * other's lock.
 *
 *   useEffect(() => lockBodyScroll(), []);   // the returned function releases it
 */
let holders = 0;

export function lockBodyScroll(): () => void {
  if (holders++ === 0) document.body.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--holders === 0) document.body.style.overflow = "";
  };
}
