import { useState, useRef, useEffect } from 'react';

function Tooltip({ text, children }) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const ref = useRef(null);
  const tipRef = useRef(null);

  useEffect(() => {
    if (visible && ref.current && tipRef.current) {
      const rect = ref.current.getBoundingClientRect();
      const tipRect = tipRef.current.getBoundingClientRect();
      let x = rect.left + rect.width / 2 - tipRect.width / 2;
      if (x < 8) x = 8;
      if (x + tipRect.width > window.innerWidth - 8) x = window.innerWidth - 8 - tipRect.width;
      setPos({ x, y: rect.top - tipRect.height - 8 });
    }
  }, [visible]);

  return (
    <span
      ref={ref}
      className="tooltip-trigger"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onTouchStart={() => setVisible(v => !v)}
    >
      {children}
      {visible && (
        <span ref={tipRef} className="tooltip-box" style={{ left: pos.x, top: pos.y }}>
          {text}
        </span>
      )}
    </span>
  );
}

export default Tooltip;
