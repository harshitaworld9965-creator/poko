// How lively the buddy is: how often he changes what he's doing.

const OPTIONS = [
  { id: 'calm', label: 'Calm', icon: '😌', hint: 'Changes every couple of minutes' },
  { id: 'lively', label: 'Lively', icon: '🙂', hint: 'Changes every 15–30 seconds' },
  { id: 'playful', label: 'Playful', icon: '🤪', hint: 'Never sits still' },
]

export default function EnergyBar({ energy, onChange, buddyName = 'Poko' }) {
  const current = OPTIONS.find((o) => o.id === energy) ?? OPTIONS[0]

  return (
    <section className="energybar card" aria-label={`How lively ${buddyName} is`}>
      <p className="energybar__title">{buddyName}’s energy</p>
      <div className="energybar__options" role="radiogroup" aria-label={`${buddyName}’s energy`}>
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={energy === opt.id}
            className={`sound-chip ${energy === opt.id ? 'sound-chip--on' : ''}`}
            onClick={() => onChange(opt.id)}
            title={opt.hint}
          >
            <span aria-hidden="true">{opt.icon}</span> {opt.label}
          </button>
        ))}
      </div>
      <p className="energybar__hint">{current.hint}</p>
    </section>
  )
}
