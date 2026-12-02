"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import styles from "./photo-gallery.module.css";

export default function PhotoGallery({ images, showAlbums = false }) {
  const albums = [
    "All",
    ...new Set(images.map((item) => item.album).filter(Boolean)),
  ];
  const [album, setAlbum] = useState("All");
  const [selected, setSelected] = useState(null);
  const visibleImages = useMemo(
    () =>
      album === "All" ? images : images.filter((item) => item.album === album),
    [album, images],
  );

  return (
    <>
      {showAlbums && (
        <div
          className={styles.filters}
          role="group"
          aria-label="Filter by album"
        >
          {albums.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={album === item}
              onClick={() => {
                setAlbum(item);
                setSelected(null);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      {showAlbums && (
        <p className={styles.photoCount} aria-live="polite">
          <strong>{String(visibleImages.length).padStart(2, "0")}</strong>{" "}
          {visibleImages.length === 1 ? "photograph" : "photographs"}
        </p>
      )}
      <div
        className={`${styles.grid} ${showAlbums ? styles.archiveGrid : styles.eventGrid}`}
        id={showAlbums ? "gallery-grid" : undefined}
      >
        {visibleImages.map((item, index) => (
          <button
            type="button"
            className={styles.photo}
            key={item.id || item.image}
            onClick={() => setSelected(index)}
            aria-label={`Open photo: ${item.caption || "Law Wing event"}`}
          >
            <Image
              src={item.image}
              alt={item.caption || ""}
              fill
              sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 33vw"
              unoptimized
            />
            {item.caption && <span>{item.caption}</span>}
          </button>
        ))}
        {!visibleImages.length && (
          <p className={styles.empty}>No photos yet.</p>
        )}
      </div>
      {selected !== null && visibleImages[selected] && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setSelected(null);
          }}
        >
          <button
            type="button"
            className={styles.close}
            onClick={() => setSelected(null)}
            aria-label="Close photo"
            autoFocus
          >
            <X />
          </button>
          <figure>
            <Image
              src={visibleImages[selected].image}
              alt={visibleImages[selected].caption || ""}
              width={1400}
              height={1000}
              unoptimized
            />
            <figcaption>{visibleImages[selected].caption}</figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
