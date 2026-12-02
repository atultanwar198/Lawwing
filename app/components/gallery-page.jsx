import PhotoGallery from "./photo-gallery";
import styles from "./gallery-page.module.css";

export default function GalleryPage({ items }) {
  const albumCount = new Set(items.map((item) => item.album).filter(Boolean))
    .size;

  return (
    <>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroTopline}>
            <span>Law Wing / Visual archive</span>
            <span>People · Ideas · Action</span>
          </div>
          <div className={styles.heroContent}>
            <div>
              <span className={styles.kicker}>The year in frames</span>
              <h1>
                Ideas, captured
                <br />
                <em>in motion.</em>
              </h1>
            </div>
            <p>
              A look back at the debates, people and shared moments that bring
              the Law Wing community together.
            </p>
          </div>
          <div className={styles.heroBottomline}>
            <span>Explore the archive</span>
            <span>{String(items.length).padStart(2, "0")} photographs</span>
            <span>{String(albumCount).padStart(2, "0")} albums</span>
          </div>
        </div>
      </header>

      <section className={styles.gallery} id="gallery">
        <div className={styles.galleryHeading}>
          <div>
            <span className={styles.galleryKicker}>Collected moments</span>
            <h2>Browse the archive</h2>
          </div>
          <p>Choose an album or open a photo to see it up close.</p>
        </div>
        <PhotoGallery images={items} showAlbums />
      </section>
    </>
  );
}
