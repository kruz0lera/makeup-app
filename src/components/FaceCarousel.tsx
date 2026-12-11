import { useRef, useState } from 'react';
import { useStored } from '../lib/storage';
import type { FaceLook } from '../types';
import FaceDiagram, { type FaceView } from './FaceDiagram';

const SLIDES: { view: FaceView; title: string }[] = [
  { view: 'front', title: 'Анфас' },
  { view: 'three', title: '3/4: повніша сторона до вас' },
  { view: 'zoom', title: 'Крупно: повніша сторона' },
];

/** Ракурси схеми обличчя — гортаються свайпом або крапками; стрілки тушування вмикаються перемикачем. */
export default function FaceCarousel({ look }: { look: FaceLook }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [arrows, setArrows] = useStored<boolean>('faceArrows', true);
  const go = (n: number) => ref.current?.scrollTo({ left: n * ref.current.clientWidth, behavior: 'smooth' });

  return (
    <div className="carousel">
      <div
        className="carousel-track"
        ref={ref}
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {SLIDES.map((s) => (
          <figure key={s.view} className="carousel-slide">
            <FaceDiagram look={look} view={s.view} arrows={arrows} />
            <figcaption>{s.title}</figcaption>
          </figure>
        ))}
      </div>
      <div className="carousel-bar">
        <div className="carousel-dots" role="tablist" aria-label="Ракурси схеми">
          {SLIDES.map((s, n) => (
            <button
              key={s.view}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={s.title}
              className={n === i ? 'on' : ''}
              onClick={() => go(n)}
            />
          ))}
        </div>
        <label className="switch">
          <input type="checkbox" checked={arrows} onChange={(e) => setArrows(e.target.checked)} />
          стрілки тушування
        </label>
      </div>
    </div>
  );
}
