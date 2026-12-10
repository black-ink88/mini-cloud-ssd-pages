for (const frame of document.querySelectorAll(".article-figure iframe")) {
  let observer;

  function fitFigure() {
    const figureDocument = frame.contentDocument;
    if (!figureDocument?.body || figureDocument.URL === "about:blank") return;

    observer?.disconnect();
    const body = figureDocument.body;
    const fit = () => {
      const height = Math.ceil(Math.max(body.scrollHeight, body.getBoundingClientRect().height));
      if (height > 0) frame.style.height = height + "px";
    };

    observer = new ResizeObserver(fit);
    observer.observe(body);
    fit();
  }

  frame.addEventListener("load", fitFigure);
  if (frame.contentDocument?.readyState === "complete") fitFigure();
}
