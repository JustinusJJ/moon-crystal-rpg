import { makeCanvas, disc } from './pixels.js';

// The horizon of a battle whose background image is missing: trees or rocks
export const TILE = {
  '#':makeCanvas(16, 16, R => { R(0, 0, 16, 16, '#5ba84c'); R(6, 11, 4, 5, '#6b4526'); disc(R, 8, 6, 7, 6, '#23603a'); disc(R, 7, 5, 5, 4, '#2f7d4a'); disc(R, 6, 3, 2, 1, '#4a9e62'); }),
  '^':makeCanvas(16, 16, R => { R(0, 0, 16, 16, '#3a3548'); R(1, 1, 14, 10, '#4f4962'); R(2, 1, 11, 3, '#665f7c'); R(5, 6, 4, 1, '#3a3548'); R(8, 9, 3, 1, '#3a3548'); }),
};
