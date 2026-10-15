import { CloudScene } from "./CloudScene";
import { HeroCopy } from "./HeroCopy";
import styles from "./claro.module.css";

export function ClaroHero() {
  return (
    <CloudScene
      labelledBy="claro-hero-title"
      preload
      hint={
        <>
          <span className={styles.scrollHintBar} />
          <span className={styles.hintLabel}>Baja y mira las nubes</span>
        </>
      }
    >
      <HeroCopy titleId="claro-hero-title" />
    </CloudScene>
  );
}
