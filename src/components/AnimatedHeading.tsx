import React, { useEffect, useState } from 'react';

interface AnimatedHeadingProps {
  text: string;
  className?: string;
  initialDelay?: number;
  charDelay?: number;
}

export function AnimatedHeading({
  text,
  className = '',
  initialDelay = 200,
  charDelay = 30,
}: AnimatedHeadingProps) {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStarted(true);
    }, initialDelay);

    return () => window.clearTimeout(timer);
  }, [initialDelay]);

  const lines = text.split('\n');
  const hasArabic = /[\u0600-\u06FF]/.test(text);

  return (
    <h1
      className={className}
      style={hasArabic ? { letterSpacing: '0em' } : { letterSpacing: '-0.04em' }}
    >
      {lines.map((line, lineIndex) => {
        // Arabic Ruq'ah relies on connected calligraphic ligatures; animate word-by-word
        // so letters never disconnect, while keeping exact char-by-char for Latin strings.
        const tokens = hasArabic ? line.split(' ') : Array.from(line);
        const stepMs = hasArabic ? charDelay * 2.5 : charDelay;

        return (
          <span key={lineIndex} className="block">
            {tokens.map((token, tokenIndex) => {
              const delayMs =
                lineIndex * tokens.length * stepMs + tokenIndex * stepMs;
              const isLastToken = tokenIndex === tokens.length - 1;
              const displayValue = hasArabic
                ? isLastToken
                  ? token
                  : `${token}\u00A0`
                : token === ' '
                  ? '\u00A0'
                  : token;

              return (
                <span
                  key={`${lineIndex}-${tokenIndex}`}
                  className="inline-block transition-all ease-out"
                  style={{
                    transitionDuration: '500ms',
                    transitionDelay: started ? `${delayMs}ms` : '0ms',
                    opacity: started ? 1 : 0,
                    transform: started
                      ? 'translateX(0)'
                      : hasArabic
                        ? 'translateX(18px)'
                        : 'translateX(-18px)',
                  }}
                >
                  {displayValue}
                </span>
              );
            })}
          </span>
        );
      })}
    </h1>
  );
}
