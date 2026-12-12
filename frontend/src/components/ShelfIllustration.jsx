import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

/** Ilustrasi flat editorial: punggung buku berdiri/miring di atas rak + vas tanaman line-art. */
export default function ShelfIllustration() {
  const nav = useNavigate()
  const { user } = useAuth()
  const go = () => (user ? document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' }) : nav('/masuk'))
  const T = { fontFamily: 'Plus Jakarta Sans, sans-serif' }

  return (
    <svg viewBox="0 0 1000 380" className="w-full" role="img" aria-label="Ilustrasi rak buku">
      <title>Klik punggung buku untuk masuk</title>

      <g className="spine" onClick={go}>
        <g transform="rotate(-1 95 340)">
          <rect x="60" y="50" width="76" height="290" fill="#9E4770" />
          <text x="98" y="68" fontSize="9" fill="#fff" opacity=".8" textAnchor="middle" style={T}>BUKU</text>
          <text transform="translate(100 200) rotate(90)" fontSize="30" fill="#fff" textAnchor="middle" dominantBaseline="middle" style={T}>Machine Learning</text>
        </g>
      </g>

      <g className="spine" onClick={go}>
        <g transform="rotate(2 172 340)">
          <rect x="152" y="90" width="46" height="250" fill="#F4B446" />
          <text transform="translate(176 215) rotate(90)" fontSize="22" fill="#7a4a00" textAnchor="middle" dominantBaseline="middle" style={{ ...T, fontStyle: 'italic' }}>Lean Startup</text>
        </g>
      </g>

      <g className="spine" onClick={go}>
        <g transform="rotate(-6 275 340)">
          <rect x="222" y="105" width="108" height="235" fill="#D94E34" />
          <rect x="238" y="120" width="34" height="22" fill="none" stroke="#fff" strokeWidth="1.5" />
          <text x="255" y="135" fontSize="8" fill="#fff" textAnchor="middle" style={T}>2008</text>
          <text transform="translate(285 235) rotate(90)" fontSize="34" fontWeight="800" fill="#fff" textAnchor="middle" dominantBaseline="middle" style={T}>Clean Code</text>
        </g>
      </g>

      {/* Vas & tanaman line-art */}
      <g fill="none" stroke="#1D5C54" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M450 340 C395 332 392 262 452 246 L452 234 C430 232 428 224 452 222 L528 222 C552 224 550 232 528 234 L528 246 C588 262 585 332 530 340 Z" />
        <path d="M490 222 C474 160 462 110 492 30 C530 100 528 175 490 222 Z" />
        <path d="M490 222 L492 46" />
        <path d="M486 190 L470 170 M487 160 L468 138 M489 130 L474 108 M490 190 L512 168 M491 160 L514 136 M492 128 L510 104" />
      </g>

      <g className="spine" onClick={go}>
        <rect x="740" y="205" width="52" height="135" fill="#1E56A0" />
        <text x="766" y="222" fontSize="8" fill="#fff" textAnchor="middle" opacity=".8" style={T}>BUKU</text>
        <text transform="translate(768 285) rotate(90)" fontSize="22" fontWeight="800" fill="#fff" textAnchor="middle" dominantBaseline="middle" style={T}>SQL</text>
      </g>

      <g className="spine" onClick={go}>
        <g transform="rotate(6 855 340)">
          <rect x="815" y="30" width="78" height="310" fill="#14453F" />
          <text transform="translate(856 190) rotate(90)" fontSize="26" fill="#fff" textAnchor="middle" dominantBaseline="middle" style={{ ...T, fontStyle: 'italic' }}>Laravel: Up &amp; Running</text>
        </g>
      </g>

      <line x1="0" y1="340" x2="1000" y2="340" stroke="#1D5C54" strokeWidth="2" />
    </svg>
  )
}
