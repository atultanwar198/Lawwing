import PageHeading from "./page-heading";
import PhotoGallery from "./photo-gallery";
import styles from "./gallery-page.module.css";

export default function GalleryPage({ items }) {
  return (
    <>
      <PageHeading
        kicker="Gallery"
        title="Moments from the floor"
        lede="Committee sessions, chief guests, socials and winners."
      />
      <section className={styles.gallery}>
        <PhotoGallery images={items} showAlbums />
      </section>
    </>
  );
}
