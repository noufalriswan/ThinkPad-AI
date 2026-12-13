// Colour bucket for a 0-10 score
export const scoreTone = (score) => (score >= 8 ? 'good' : score >= 5 ? 'ok' : 'low');
