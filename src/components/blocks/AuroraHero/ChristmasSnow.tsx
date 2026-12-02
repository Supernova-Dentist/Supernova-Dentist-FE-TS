import type { CSSProperties } from 'react';
import styles from './AuroraHero.module.css';

// Positions are percentages of the hero. Keep the densest snowfall near the edges.
const flakes = [
  [3, 12, 4], [6, 23, 2], [11, 15, 3], [18, 9, 2], [26, 17, 2], [35, 9, 3],
  [46, 13, 2], [56, 8, 3], [65, 17, 2], [73, 10, 4], [79, 22, 3], [85, 12, 3],
  [93, 17, 5], [97, 27, 2], [90, 33, 4], [98, 43, 3], [86, 45, 2], [95, 54, 5],
  [90, 61, 3], [98, 69, 3], [83, 67, 2], [92, 77, 4], [86, 84, 2], [96, 88, 2],
  [3, 36, 3], [7, 46, 2], [2, 54, 4], [11, 66, 3], [4, 74, 3], [15, 84, 2],
  [25, 78, 2], [38, 88, 3], [59, 86, 2], [70, 76, 3], [76, 91, 2], [6, 89, 2],
] as const;

export default function ChristmasSnow() {
  return (
    <>
      <input id='pause-homepage-snow' type='checkbox' className={`sr-only ${styles.snowPause}`} />
      <label htmlFor='pause-homepage-snow' className={styles.snowPauseLabel}>Pause snowfall</label>
      <div className={styles.christmasSnow} aria-hidden='true'>
        {flakes.map(([left, top, size], index) => {
          const duration = 11 + (index % 6) * 1.7;
          const style: CSSProperties & Record<`--snow-${string}`, string | number> = {
            '--snow-x': `${left}%`,
            '--snow-y': `${top}%`,
            '--snow-size': `${size}px`,
            '--snow-drift': `${index % 2 === 0 ? 36 : -26}px`,
            '--snow-opacity': 0.39 + (index % 5) * 0.1,
            '--snow-duration': `${duration}s`,
            '--snow-delay': `${-(duration * top) / 100}s`,
          };

          return <span key={`${left}-${top}`} className={styles.snowflake} style={style} />;
        })}
      </div>
    </>
  );
}
