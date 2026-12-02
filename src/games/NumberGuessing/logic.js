export const MIN_NUMBER = 1;
export const MAX_NUMBER = 100;
export const CHALLENGE_MAX_ATTEMPTS = 7;

export function generateTargetNumber(min = MIN_NUMBER, max = MAX_NUMBER) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function evaluateGuess(rawInput, target) {
  const trimmed = String(rawInput).trim();
  if (!trimmed || !/^-?\d+$/.test(trimmed)) {
    return { valid: false, error: 'ENTER A WHOLE NUMBER BETWEEN 1 AND 100.' };
  }

  const value = Number.parseInt(trimmed, 10);
  if (Number.isNaN(value) || value < MIN_NUMBER || value > MAX_NUMBER) {
    return { valid: false, error: 'OUT OF RANGE! PICK A NUMBER FROM 1 TO 100.' };
  }

  if (value === target) {
    return {
      valid: true,
      value,
      status: 'correct',
      message: 'CORRECT!',
      heat: 'LOCKED ON!',
    };
  }

  const diff = Math.abs(value - target);
  let heat = 'ICE COLD';
  if (diff <= 5) heat = 'SCORCHING HOT';
  else if (diff <= 12) heat = 'WARM SIGNAL';
  else if (diff <= 25) heat = 'COOL SIGNAL';

  if (value > target) {
    return {
      valid: true,
      value,
      status: 'too_high',
      message: 'TOO HIGH!',
      heat,
    };
  }

  return {
    valid: true,
    value,
    status: 'too_low',
    message: 'TOO LOW!',
    heat,
  };
}
