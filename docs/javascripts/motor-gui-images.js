// Keep the callouts and their key together when a reader enlarges a screenshot.
(function () {
  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;

  function openScreenshot(event) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.currentTarget;
    const figure = link.closest("figure");
    const image = link.querySelector("img").cloneNode(false);
    const width = Number(image.getAttribute("width"));
    image.loading = "eager";
    event.preventDefault();

    const viewer = document.createElement("dialog");
    viewer.className = "gui-viewer md-typeset";
    viewer.setAttribute("aria-label", "Enlarged Motor GUI screenshot");
    viewer.style.setProperty("--gui-image-width", width + "px");
    viewer.innerHTML = `
      <form method="dialog" class="gui-viewer__tools">
        <label><input type="checkbox"> Actual size</label>
        <button type="submit" autofocus>Close</button>
      </form>
      <div class="gui-viewer__body">
        <figure class="gui-shot">
          <div class="gui-viewer__scroll" role="region" aria-label="Screenshot" tabindex="0">
            <div class="gui-shot__image"></div>
          </div>
        </figure>
      </div>`;
    const frame = viewer.querySelector(".gui-shot__image");
    frame.append(image);
    for (const mark of figure.querySelectorAll(".gui-shot__mark")) frame.append(mark.cloneNode(true));
    const caption = figure.querySelector("figcaption");
    if (caption) viewer.querySelector("figure").append(caption.cloneNode(true));

    const scroller = viewer.querySelector(".gui-viewer__scroll");
    const sizeOption = viewer.querySelector("label");
    function updateSizeOption() { sizeOption.hidden = width <= scroller.clientWidth; }

    viewer.addEventListener("click", function (click) {
      if (click.target === viewer) viewer.close();
    });
    viewer.addEventListener("close", function () {
      window.removeEventListener("resize", updateSizeOption);
      viewer.remove();
      link.focus({ preventScroll: true });
    }, { once: true });

    document.body.append(viewer);
    viewer.showModal();
    updateSizeOption();
    window.addEventListener("resize", updateSizeOption);
  }

  for (const link of document.querySelectorAll(".gui-shot__image a")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", openScreenshot);
  }
})();
