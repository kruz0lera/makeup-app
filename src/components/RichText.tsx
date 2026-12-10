import { Fragment } from 'react';
import { REF_RE } from '../lib/data';
import CellRef from './CellRef';

/** Текст із посиланнями "paletteId:index" → кружечок кольору з позицією. */
export default function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(REF_RE).map((part, i) =>
        i % 2 === 1 ? <CellRef key={i} refStr={part} short /> : <Fragment key={i}>{part}</Fragment>
      )}
    </>
  );
}
