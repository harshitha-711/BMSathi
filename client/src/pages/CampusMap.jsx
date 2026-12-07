import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../components/Icons.jsx'
import FloorPlan from '../components/FloorPlan.jsx'
import PageHead from '../components/PageHead.jsx'
import Reveal from '../components/Reveal.jsx'
import useAsync from '../hooks/useAsync.js'
import { getFaculty, getNavigation } from '../services/data.js'

const PLACE = 'BMS College of Engineering, Bull Temple Road, Basavanagudi, Bengaluru'
const LIVE_MAP = `https://www.google.com/maps?q=${encodeURIComponent(PLACE)}&output=embed`
const OPEN_MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACE)}`

export default function CampusMap() {
  const [searchParams] = useSearchParams()
  const { data: floors, error } = useAsync(getNavigation)
  const { data: facData } = useAsync(getFaculty)

  return (
    <div className="container page-section">
      <PageHead
        eyebrow="Navigation"
        title="College Map"
        sub="See the live campus map, then browse PJ Block floor by floor."
      />
      {error && <p className="form-error">Could not load floor maps: {error}</p>}
      {floors ? (
        <MapView
          key={`${searchParams.get('floor') || ''}-${searchParams.get('room') || ''}`}
          floors={floors}
          faculty={facData?.faculty || []}
        />
      ) : (
        !error && <p className="count">Loading floor maps…</p>
      )}
    </div>
  )
}

function MapView({ floors, faculty }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const floorParam = searchParams.get('floor')
  const roomParam = searchParams.get('room')

  const [floorKey, setFloorKey] = useState(() => {
    if (floorParam) {
      const hit = floors.find((f) => f.floorKey.toLowerCase() === floorParam.toLowerCase())
      if (hit) return hit.floorKey
    }
    return floors.find((f) => f.floorKey === 'Ground')?.floorKey || floors[0]?.floorKey || 'Ground'
  })

  const [selectedRoomId, setSelectedRoomId] = useState(roomParam || '')
  const [highlightedIds, setHighlightedIds] = useState(() => (roomParam ? [roomParam] : []))
  const [liveTheme, setLiveTheme] = useState('light') // light | dark for Live College Map

  const floor = floors.find((f) => f.floorKey === floorKey) || floors[0]
  const selectedRoom = (floor?.rooms || []).find((r) => r.id === selectedRoomId) || null

  const floorCabins = useMemo(() => {
    if (!floor || !selectedRoom) return []
    const isStaffSpace =
      selectedRoom.type === 'cabin' || /\b(staff|hod|dean|research)\b/i.test(selectedRoom.label || '')
    if (!isStaffSpace) return []
    return faculty
      .filter((f) => f.building === 'PJ Block' && Number(f.floor) === Number(floor.floorNumber) && f.cabin)
      .sort((a, b) => String(a.cabin).localeCompare(String(b.cabin)))
  }, [faculty, floor, selectedRoom])

  const switchFloor = (key) => {
    setFloorKey(key)
    setSelectedRoomId('')
    setHighlightedIds([])
    if (floorParam || roomParam) setSearchParams({})
  }

  const pickRoom = (room) => {
    if (selectedRoomId === room.id) {
      setSelectedRoomId('')
      setHighlightedIds([])
    } else {
      setSelectedRoomId(room.id)
      setHighlightedIds([room.id])
    }
  }

  return (
    <>
      {/* ── Live College Map (with Light / Dark theme toggle) ── */}
      <Reveal>
        <div className={`live-map ${liveTheme === 'dark' ? 'is-dark' : ''}`}>
          <iframe
            title="Live map of BMS College of Engineering"
            src={LIVE_MAP}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="live-map__bar">
            <span><Icon name="pin" size={15} /> Live map · BMS College of Engineering</span>
            <div className="live-map__actions">
              <button
                type="button"
                className="map-theme-toggle"
                onClick={() => setLiveTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                aria-label={`Switch live map to ${liveTheme === 'light' ? 'dark' : 'light'} theme`}
              >
                <span className={`map-theme-toggle__dot ${liveTheme === 'dark' ? 'is-dark' : ''}`} />
                {liveTheme === 'light' ? 'Light Map' : 'Dark Map'}
              </button>
              <a href={OPEN_MAP} target="_blank" rel="noreferrer">
                Open in Google Maps <Icon name="external" size={14} />
              </a>
            </div>
          </div>
        </div>
      </Reveal>

      {/* ── PJ Block Interactive Floor Plan ─────────────────────── */}
      <Reveal delay={80}>
        <section className="block-card block-card--map">
          <div className="block-card__head">
            <div>
              <div className="chips" style={{ marginBottom: 10 }}>
                <span className="chip is-active">PJ Block</span>
              </div>
              <h2 className="map-heading">PJ Block · {floor?.floorName}</h2>
            </div>
          </div>

          <div className="chips" role="tablist" aria-label="Choose floor" style={{ marginTop: 18 }}>
            {floors.map((f) => (
              <button
                key={f.floorKey}
                role="tab"
                aria-selected={f.floorKey === floor.floorKey}
                className={`chip ${f.floorKey === floor.floorKey ? 'is-active' : ''}`}
                onClick={() => switchFloor(f.floorKey)}
              >
                {f.floorKey === 'Ground' ? 'Ground' : `${f.floorKey} Floor`}
              </button>
            ))}
          </div>

          <div className="block-card__dept">
            <Icon name="layers" size={18} />
            <span>{floor.department}</span>
          </div>

          <FloorPlan
            key={floor.floorKey}
            floor={floor}
            theme="light"
            selectedRoomId={selectedRoomId}
            highlightedIds={highlightedIds}
            onSelectRoom={pickRoom}
          />

          {selectedRoom && (
            <div className="room-inspector" role="region" aria-label="Selected room">
              <div className="room-inspector__info">
                <h3>{selectedRoom.label}</h3>
                <p>
                  PJ Block · {floor.floorName}
                  {selectedRoom.roomNo ? ` · Ref: ${selectedRoom.roomNo}` : ''}
                </p>
                {floorCabins.length > 0 && (
                  <div className="room-inspector__cabins">
                    {floorCabins.map((f) => (
                      <span key={f._id} className="room-cabin-pill">
                        <strong>{f.cabin}</strong> · {f.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setSelectedRoomId('')
                  setHighlightedIds([])
                }}
              >
                Clear
              </button>
            </div>
          )}
        </section>
      </Reveal>
    </>
  )
}
