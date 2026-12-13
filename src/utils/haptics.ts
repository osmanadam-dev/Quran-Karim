/**
 * Tactile Haptic Vibration Feedback Utility
 * Uses the Web Vibration API (navigator.vibrate) to provide subtle, premium tactile feedback
 * on mobile devices for interactions like toggling bookmarks and completing quiz questions.
 */

export type HapticType = 
  | 'light'
  | 'medium'
  | 'heavy'
  | 'selection'
  | 'bookmark-add'
  | 'bookmark-remove'
  | 'quiz-correct'
  | 'quiz-incorrect'
  | 'quiz-complete'
  | 'success'
  | 'warning';

const HAPTIC_PATTERNS: Record<HapticType, number | number[]> = {
  // Subtle 10-15ms clicks for light UI interactions
  light: 12,
  medium: 25,
  heavy: 45,
  selection: 10,

  // Bookmark toggling: distinctive crisp double pulse for bookmarking, subtle single pulse for unmarking
  'bookmark-add': [18, 35, 22],
  'bookmark-remove': 15,

  // Quiz questions & active recall interactions
  'quiz-correct': [25, 40, 45],       // Celebratory double-pulse
  'quiz-incorrect': [45, 55, 35],     // Gentle tactile alert
  'quiz-complete': [30, 40, 30, 40, 65], // Rhythmic completion flourish
  success: [20, 40, 30],
  warning: [40, 50, 40]
};

/**
 * Triggers subtle device vibration if supported by the browser and device.
 * Safely fails silently if the Web Vibration API is unavailable or blocked by security policies.
 * 
 * @param type The type of haptic vibration feedback to trigger
 */
export function triggerHapticFeedback(type: HapticType = 'light'): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  // Check if navigator.vibrate is available
  if (typeof navigator.vibrate !== 'function') {
    return false;
  }

  try {
    const pattern = HAPTIC_PATTERNS[type] || 15;
    return navigator.vibrate(pattern);
  } catch (err) {
    // Browsers with strict iframe or permissions policies may throw silently
    return false;
  }
}

/**
 * Checks whether device vibration is supported in the current environment
 */
export function isHapticsSupported(): boolean {
  return typeof window !== 'undefined' && 
    typeof navigator !== 'undefined' && 
    typeof navigator.vibrate === 'function';
}
