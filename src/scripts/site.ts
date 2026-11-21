/**
 * Site-wide behaviour, loaded once from Layout.astro.
 *
 *   - lightbox: any `a[data-zoom]` opens its image in `dialog[data-lightbox]`
 *               instead of navigating (delegated once for the whole visit)
 *
 * The hex lattice lives in scripts/hive.ts.
 */

function openLightbox(link: HTMLAnchorElement) {
  const dialog = document.querySelector<HTMLDialogElement>(
    "dialog[data-lightbox]"
  );
  const img = dialog?.querySelector<HTMLImageElement>("[data-lightbox-img]");
  const caption = dialog?.querySelector<HTMLElement>("[data-lightbox-caption]");
  if (!dialog || !img || typeof dialog.showModal !== "function") return false;

  const inner = link.querySelector("img");
  img.src = link.href;
  img.alt = inner?.alt ?? "";
  if (caption) caption.textContent = link.dataset.caption || inner?.alt || "";
  dialog.showModal();
  return true;
}

// Capture phase, so this runs before ClientRouter's own link handling.
document.addEventListener(
  "click",
  event => {
    const target = event.target as Element | null;

    const link = target?.closest<HTMLAnchorElement>("a[data-zoom]");
    if (link) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button)
        return;
      if (openLightbox(link)) event.preventDefault();
      return;
    }

    const dialog = target?.closest<HTMLDialogElement>("dialog[data-lightbox]");
    if (!dialog) return;
    // Close on the button, or on a click outside the image (the backdrop).
    if (target?.closest("[data-lightbox-close]") || target === dialog)
      dialog.close();
  },
  true
);

document.addEventListener(
  "close",
  event => {
    const dialog = event.target as Element;
    if (!dialog.matches?.("dialog[data-lightbox]")) return;
    dialog
      .querySelector<HTMLImageElement>("[data-lightbox-img]")
      ?.removeAttribute("src");
  },
  true
);
