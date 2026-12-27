import './GateLetterReveal.css';

const LINES = ['YOU NEED TO', 'CLOSE THE GATE'];
const LETTERS = LINES.map((line) => line.split(''));

function getMotion(lineIndex, letterIndex) {
  // Deterministic pseudo-random motion so the choreography stays consistent on every render.
  const seed = (lineIndex + 1) * 97 + (letterIndex + 1) * 53;
  const angle = ((seed * 137.508) % 360) * (Math.PI / 180);
  const distance = 55 + ((seed * 19) % 65);
  const rotation = ((seed * 31) % 720) - 360;

  return {
    '--start-x': `${Math.cos(angle) * distance}vw`,
    '--start-y': `${Math.sin(angle) * distance}vh`,
    '--start-rotation': `${rotation}deg`,
    '--letter-delay': `${0.05 + ((seed * 7) % 250) / 100}s`,
  };
}

export default function GateLetterReveal() {
  return (
    <div className="gate-letter-reveal" aria-label="You need to close the gate">
      {LETTERS.map((line, lineIndex) => (
        <div className="gate-letter-line" key={lineIndex}>
          {line.map((letter, letterIndex) => (
            <span
              className={`gate-flying-letter${letter === ' ' ? ' is-space' : ''}`}
              key={`${lineIndex}-${letterIndex}`}
              style={getMotion(lineIndex, letterIndex)}
              aria-hidden="true"
            >
              {letter === ' ' ? '\u00a0' : letter}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
