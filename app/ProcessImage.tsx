"use client";

import { useRef, useState, type MouseEvent } from "react";

type ProcessImageProps = {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  className?: string;
  eager?: boolean;
};

export function ProcessImage({ src, srcSet, sizes, alt, caption, width, height, className = "", eager = false }: ProcessImageProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);

  function openImage(event: MouseEvent<HTMLAnchorElement>) {
    // Keep the image link usable without JavaScript and with modifier-clicks.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setExpanded(true);
    dialog.current?.showModal();
  }

  return (
    <figure className={`process-image ${className}`}>
      <a href={src} target="_blank" rel="noreferrer" aria-haspopup="dialog" aria-label={`Enlarge image: ${alt}`} onClick={openImage}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} srcSet={srcSet} sizes={sizes} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async" />
        <span className="process-image-expand" aria-hidden="true">↗</span>
      </a>
      <figcaption>{caption}</figcaption>
      <dialog ref={dialog} className="process-lightbox" aria-label={alt} onClose={() => setExpanded(false)}>
        <div className="process-lightbox-bar">
          <span>AVOKODO / PROCESS</span>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close image viewer">Close <span aria-hidden="true">×</span></button>
        </div>
        <div className="process-lightbox-image">
          {expanded ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={alt} width={width} height={height} />
          ) : null}
        </div>
        <div className="process-lightbox-footer">
          <p>{caption}</p>
          <a href={src} target="_blank" rel="noreferrer">Open full size <span aria-hidden="true">↗</span><span className="process-visually-hidden"> (opens in a new tab)</span></a>
        </div>
      </dialog>
    </figure>
  );
}
