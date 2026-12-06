// 10 AI note fades in word by word: 40ms stagger from 100ms. Screen readers get the sentence once (sr-only copy).
// animate=false renders the words at rest (used when a note is already there on mount).
const WordReveal = ({ text, startDelay = 100, animate = true }) => (
  <>
    <span className="sr-only">{text}</span>
    {text.split(' ').map((w, i) => (
      <span
        key={`${i}-${w}`}
        aria-hidden="true"
        className={animate ? 'word' : 'mr-[.26em] inline-block'}
        style={animate ? { animationDelay: `${startDelay + i * 40}ms` } : undefined}
      >
        {w}
      </span>
    ))}
  </>
)

export default WordReveal
