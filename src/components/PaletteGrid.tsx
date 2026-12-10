import { isShiny, positionText } from '../lib/data';
import type { Palette } from '../types';

interface Props {
  palette: Palette;
  /** index → літера(и). Якщо задано — інші клітинки приглушені. */
  highlight?: Map<number, string[]>;
  showLabels?: boolean;
}

export default function PaletteGrid({ palette, highlight, showLabels = false }: Props) {
  return (
    <div className="pgrid" style={{ gridTemplateColumns: `repeat(${palette.cols}, minmax(0, 1fr))` }}>
      {palette.cells.map((c, i) => {
        const letters = highlight?.get(i);
        const dim = highlight && !letters;
        return (
          <div key={i} className={`pcell${dim ? ' dim' : ''}`} title={`${c.name ? c.name + ' · ' : ''}${positionText(palette, i)} · ${c.finish}`}>
            <div className={`swatch${isShiny(c.finish) ? ' shiny' : ''}`} style={{ background: c.hex }}>
              {letters && <span className="badge">{letters.join(' ')}</span>}
            </div>
            {showLabels && (
              <div className="pcell-text">
                {c.name && <b>{c.name}</b>}
                <span>{c.finish}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
