// Shared timing and easing. Everything in the promo is authored in seconds and converted to frames here,
// so a scene can be moved by editing one number.
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION_SEC = 40;
export const DURATION_FRAMES = DURATION_SEC * FPS;

export const f = (sec: number): number => Math.round(sec * FPS);

// one house easing for almost everything: fast start, long soft landing
export const EASE = [0.2, 0.7, 0.1, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
