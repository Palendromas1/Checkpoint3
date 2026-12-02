export default function Avatar({ foto, alt = '', grande }) {
  return (
    <span className={grande ? 'avatar grande' : 'avatar'}>
      {foto?.startsWith('data:image/') ? (
        <img src={foto} alt={alt} width="256" height="256" />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="8" r="4.2" />
          <path d="M3.5 21c.6-4.6 4-7 8.5-7s7.9 2.4 8.5 7z" />
        </svg>
      )}
    </span>
  )
}
