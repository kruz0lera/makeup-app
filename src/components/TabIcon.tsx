/** Мінімалістичні іконки вкладок (суцільні форми, колір — currentColor). */
export type TabIconName = 'eyes' | 'face' | 'palettes' | 'pencils' | 'base';

export default function TabIcon({ name }: { name: TabIconName }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" className="tab-icon">
      {name === 'eyes' && <path d="M1.5 12C5.8 3.6 18.2 3.6 22.5 12C18.2 20.4 5.8 20.4 1.5 12Z" fill="currentColor" />}
      {name === 'face' && (
        // овал обличчя з вирізаною чотирикутною зіркою (evenodd робить зірку «діркою»)
        <path
          d="M12 2.5C16.6 2.5 19 6.3 19 11.6C19 17.2 15.8 21.5 12 21.5C8.2 21.5 5 17.2 5 11.6C5 6.3 7.4 2.5 12 2.5Z M12 5.6C12.6 9.6 13.7 11.4 16.7 12C13.7 12.6 12.6 14.4 12 18.4C11.4 14.4 10.3 12.6 7.3 12C10.3 11.4 11.4 9.6 12 5.6Z"
          fill="currentColor"
          fillRule="evenodd"
        />
      )}
      {name === 'palettes' && (
        <g fill="currentColor">
          <circle cx="7.6" cy="7.6" r="4.4" />
          <circle cx="16.4" cy="7.6" r="4.4" />
          <circle cx="7.6" cy="16.4" r="4.4" />
          <circle cx="16.4" cy="16.4" r="4.4" />
        </g>
      )}
      {name === 'pencils' && (
        <path
          d="M2.5 15.5C5.5 11.5 9.5 6.5 11.8 8.6C13.6 10.3 8.6 15.4 10.8 16.6C12.8 17.7 14 12.2 16 12.8C17.6 13.3 16.2 16.6 18 16.6C19.2 16.6 20.4 15.4 21.5 14.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {name === 'base' && (
        <path d="M12 1.5C12.7 8.4 15.6 11.3 22.5 12C15.6 12.7 12.7 15.6 12 22.5C11.3 15.6 8.4 12.7 1.5 12C8.4 11.3 11.3 8.4 12 1.5Z" fill="currentColor" />
      )}
    </svg>
  );
}
