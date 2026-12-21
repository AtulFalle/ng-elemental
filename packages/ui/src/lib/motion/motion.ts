// Motion foundation: import everything from here.
// Tokens (--el-duration-*, --el-ease-*, --el-motion-scale) live in theme/tokens.scss.
export {
  EL_MOTION_OPTIONS,
  ElMotion,
  provideElMotion,
  type ElMotionOptions,
  type ElReducedMotion,
} from './reduced-motion';
export { elInViewport, type ElInViewportOptions } from './in-viewport';
export { elRafLoop, type ElRafLoop, type ElRafLoopOptions } from './raf-loop';
export { splitText, type ElSplitMode, type ElTextSegment } from './split-text';
export { elLeave, elLeaveElement } from './leave';
export {
  elSelectionIndicator,
  type ElIndicator,
  type ElSelectionIndicatorOptions,
} from './selection-indicator';
