import { memo } from 'react'
import { encode } from 'uqr'

export default memo(function QrCode({ link }: { link: string }) {
  const { data } = encode(link, { border: 4 })
  const path = data.map((row, y) => row.map((dark, x) => dark ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')
  return (
    <svg className="invite-qr" role="img" aria-label="QR-Code zum Beitreten" style={{ background: 'white' }}
      viewBox={`0 0 ${data.length} ${data.length}`} shapeRendering="crispEdges">
      <path fill="#0b1424" d={path} />
    </svg>
  )
})
