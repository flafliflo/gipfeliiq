import { canReact, reactions, type Reaction } from '../multiplayer/reactions'
import type { RoomSession } from '../multiplayer/session'

export function RoomReactions({ session }: { session: RoomSession }) {
  const available = session.state && canReact(session.state, session.me.id)
  return (
    <>
      {available && (
        <div className="room-reactions" role="group" aria-label="Reaktionen">
          {(Object.keys(reactions) as Reaction[]).map(emoji => (
            <button key={emoji} type="button" aria-label={reactions[emoji]} title={reactions[emoji]}
              onClick={() => session.react(emoji)}>
              {emoji}
            </button>
          ))}
        </div>
      )}
      <div className="reaction-feed" aria-hidden>
        {session.bubbles.map(({ id, name, reaction }) => (
          <span key={id}><b>{reaction}</b> {name}</span>
        ))}
      </div>
    </>
  )
}
