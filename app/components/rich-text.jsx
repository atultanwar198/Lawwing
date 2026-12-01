import { richBlocks } from "./content";
import styles from "./rich-text.module.css";

export default function RichText({ children }) {
  return (
    <div className={styles.prose}>
      {richBlocks(children).map((block, index) =>
        block.type === "list" ? (
          <div key={index}>
            {block.heading && <h3>{block.heading}</h3>}
            <ul>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p key={index}>
            {block.lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {lineIndex > 0 && <br />}
                {line}
              </span>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
