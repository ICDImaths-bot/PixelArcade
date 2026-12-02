import { useCountUp } from '../hooks/useCountUp';

export function ScoreCounter({ value, className = '' }) {
  const display = useCountUp(value);
  return <span className={className}>{display}</span>;
}
