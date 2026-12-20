import { BUDDIES, BUDDY_IDS } from './buddies'

// "Who's studying with you?" Pick a buddy, or 🎲 Surprise me
// to have them take turns popping in.

export default function BuddyPicker({ choice, onChange }) {
  return (
    <section className="picker card" aria-label="Choose your study buddy">
      <p className="energybar__title">Who’s studying with you?</p>
      <div className="picker__options" role="radiogroup" aria-label="Study buddy">
        {BUDDY_IDS.map((id) => {
          const b = BUDDIES[id]
          const on = id === choice
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`picker__option ${on ? 'picker__option--on' : ''}`}
              onClick={() => onChange(id)}
            >
              <span className="picker__avatar" aria-hidden="true">
                <img src={b.pics.idle} alt="" draggable="false" />
              </span>
              <span className="picker__text">
                <span className="picker__name">{b.name}</span>
                <span className="picker__animal">
                  {b.emoji} the {b.animal}
                </span>
              </span>
            </button>
          )
        })}

        <button
          type="button"
          role="radio"
          aria-checked={choice === 'random'}
          className={`picker__option picker__option--wide ${choice === 'random' ? 'picker__option--on' : ''}`}
          onClick={() => onChange('random')}
        >
          <span className="picker__avatar picker__avatar--dice" aria-hidden="true">
            🎲
          </span>
          <span className="picker__text">
            <span className="picker__name">Surprise me</span>
            <span className="picker__animal">They take turns popping in</span>
          </span>
        </button>
      </div>
    </section>
  )
}
