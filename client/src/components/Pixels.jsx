// Original 24-unit pixel sprites. The keys match the eight seeded categories.
const icons = {
  1: (
    <>
      <path fill="#7972fa" d="M1 3h22v15H14v2h4v2H6v-2h4v-2H1z" />
      <path fill="#c4c5ff" d="M1 3h22v13H1zM10 18h4v2h-4zM6 20h12v1H6z" />
      <path fill="#262051" d="M3 5h18v10H3z" />
      <path fill="#4e7af2" d="M4 6h16v8H4z" />
      <path fill="#70eaff" d="M4 6h9v1h-2v1H9v1H8v2H6v1H4zM14 10h2V8h2v2h2v1h-2v2h-2v-2h-2z" />
      <path fill="white" d="M5 7h3v1H6v2H5zM19 16h2v1h-2z" />
    </>
  ),
  2: (
    <>
      <path fill="#5096f9" d="M4 5h5v2h6V5h5v2h2v5h1v7h-2v2h-3v-2h-2v-3H8v3H6v2H3v-2H1v-7h1V7h2z" />
      <path fill="#b7dcff" d="M4 5h5v2h6V5h5v2h2v6h-1v2h-3v-2H6v2H3v2H1v-5h1V7h2z" />
      <path fill="#265197" d="M5 7h2v2h2v2H7v2H5v-2H3V9h2zM9 13h2v2H9zM13 13h2v2h-2zM10 8h4v2h-4z" />
      <path fill="#e84483" d="M17 7h2v2h-2zM19 9h2v2h-2z" />
      <path fill="#4161df" d="M15 9h2v2h-2zM17 11h2v2h-2z" />
      <path fill="white" d="M4 5h5v1H4zM15 5h5v1h-5z" />
    </>
  ),
  3: (
    <>
      <path fill="#48b562" d="M4 6h16v2h2v5h1v7h-5v-2h-2v-2H8v2H6v2H1v-7h1V8h2z" />
      <path fill="#8cf274" d="M4 5h16v2h2v6h-2v2h-3v-1H7v1H4v2H1v-5h1V7h2z" />
      <path
        fill="#153638"
        d="M4 8h4v4H4zM9 11h2v2h2v2h-2v2H9v-2H7v-2h2zM14 12h3v3h-3zM16 8h2v2h-2zM18 6h2v2h-2zM18 10h2v2h-2zM20 8h2v2h-2z"
      />
      <path fill="white" d="M4 5h13v1H4zM11 7h2v2h-2z" />
    </>
  ),
  4: (
    <>
      <path fill="#5cc8ff" d="M3 5h3v14H3v-1H1V7h2z" />
      <path fill="#ff4c58" d="M18 5h3v2h2v10h-2v2h-3z" />
      <path fill="#676980" d="M6 5h12v14H6z" />
      <path
        fill="#25273f"
        d="M6 5h12v13H6zM2 8h3v3H2zM19 13h3v3h-3zM3 13h1v3H3zM2 14h3v1H2zM20 8h1v3h-1zM19 9h3v1h-3z"
      />
      <path fill="#a5b9ea" d="M7 7h10v9H7z" />
      <path fill="#7586bd" d="M8 16l9-9v9z" />
      <path fill="white" d="M8 8h4v1h-2v1H9v1H8z" />
    </>
  ),
  5: (
    <>
      <path fill="#7061c7" d="M6 2h12v18h2v2H4v-2h2z" />
      <path fill="#ece5ff" d="M4 2h4v3h1v6h1v9H6V10H5V6H4zM20 2h-4v3h-1v6h-1v9h4V10h1V6h1z" />
      <path fill="#14132b" d="M9 1h6v5h-1v6h-1v8h-2v-8h-1V6H9z" />
      <path fill="#5998ff" d="M8 3h1v4H8zM9 7h1v5H9zM10 12h1v8h-1z" />
      <path fill="#836bd5" d="M16 13h1v5h-1zM6 11h4v1H6zM14 11h4v1h-4z" />
    </>
  ),
  6: (
    <>
      <path fill="#ef873a" d="M7 2h10v2h3v3h2v5h1v7h-2v2h-5V10h3V8h-2V6H7v2H5v2h3v11H3v-2H1v-7h1V7h2V4h3z" />
      <path
        fill="#ffd073"
        d="M7 2h10v2H7zM4 4h3v2H4zM2 7h2v5H2zM17 4h3v2h-3zM20 7h2v5h-2zM3 11h3v8H3zM18 11h3v8h-3z"
      />
      <path fill="#834a49" d="M6 11h2v10H6zM16 11h2v10h-2zM14 20h3v2h-3zM11 21h4v2h-4z" />
      <path fill="#fff5bd" d="M7 2h8v1H7zM3 12h2v4H3zM18 12h2v4h-2z" />
    </>
  ),
  7: (
    <>
      <path fill="#da4f91" d="M5 2h14v18h-2v2H5z" />
      <path fill="#ff95c8" d="M5 1h13v18h-2v2H5z" />
      <path fill="#522455" d="M6 3h11v9H6zM8 14h1v4H8zM7 15h3v2H7zM13 16h2v2h-2zM15 14h2v2h-2z" />
      <path fill="#ffe2f1" d="M6 1h12v1H6zM5 3h1v16H5zM10 19h3v1h-3z" />
      <path fill="#84dbba" d="M8 4h7v6H8z" />
      <path fill="#dbfcac" d="M8 4h5v1h-2v2H8z" />
    </>
  ),
  8: (
    <>
      <path fill="#e88433" d="M6 3h12v2h5v6h-2v2h-4v2h-3v3h3v2h2v2H5v-2h2v-2h3v-3H7v-2H3v-2H1V5h5z" />
      <path fill="#191722" d="M3 7h3v4H4V9H3zM18 7h3v2h-1v2h-2z" />
      <path fill="#ffce48" d="M6 2h12v10h-2v2h-3v5H7v-1h4v-4H8v-2H6zM1 5h5v2H1zM18 5h5v2h-5zM6 20h11v1H6z" />
      <path fill="#fff6ad" d="M6 2h12v2H6zM7 4h2v7H7zM12 5h1v2h2v2h-2v2h-1V9h-2V7h2z" />
    </>
  ),
}

export function PixelIcon({ id }) {
  return (
    <svg className="pixel" aria-hidden="true" viewBox="0 0 24 24" shapeRendering="crispEdges">
      {icons[id]}
    </svg>
  )
}

export function PixelStar() {
  return (
    <svg width="24" height="24" viewBox="0 0 18 18" fill="#ffd061" aria-hidden="true">
      <path d="M8 0h2v3h2v3h6v3h-2v2h-2v3h1v3h-3v-1h-2v-2H8v2H6v1H3v-3h1v-3H2V9H0V6h6V3h2Z" />
      <path d="M8 3h2v4H8v1H3V7h4V6h1Z" fill="#fff5be" />
    </svg>
  )
}
