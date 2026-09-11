import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './HoldDeleteButton.css';

interface HoldDeleteButtonProps {
  onDelete: () => void;
  holdDuration?: number; // тривалість у мілісекундах (за замовчуванням 5000 = 5с)
}

export const HoldDeleteButton: React.FC<HoldDeleteButtonProps> = ({ 
  onDelete, 
  holdDuration = 5000 
}) => {
  const { t } = useTranslation();
  const [isHolding, setIsHolding] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startHold = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsHolding(true);
    timerRef.current = setTimeout(() => {
      setIsHolding(false);
      onDelete();
    }, holdDuration);
  };

  const cancelHold = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsHolding(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const seconds = Math.round(holdDuration / 1000);

  return (
    <button
      type="button"
      className={`hold-delete-btn ${isHolding ? 'is-holding' : ''}`}
      onMouseDown={startHold}
      onMouseUp={cancelHold}
      onMouseLeave={cancelHold}
      onClick={(e) => e.stopPropagation()}
      title={t('common.holdToDeleteTooltip', { seconds })}
      style={{ '--hold-time': `${holdDuration}ms` } as React.CSSProperties}
    >
      {/* Індикатор заповнення */}
      <span className="hold-delete-fill" />
      <span className="hold-delete-icon">✖</span>
    </button>
  );
};