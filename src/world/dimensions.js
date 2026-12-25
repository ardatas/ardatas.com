// Both the WebGL rigs and the still view use these dimensions and anchors.
export const pixelsPerUnit = 22;
export const legSegment = 8.5;
export const ankleHeight = 2.8;
export const hipHeight = 2 * legSegment + ankleHeight - 0.04;
export const torsoHeight = 17.3;
export const ardaHeight = (hipHeight + torsoHeight + 17.9) / pixelsPerUnit;

export const basket = { z: 0.72, y: 0.85 };
export const labSeat = { x: -3.08, z: -0.19, yaw: Math.PI };
export const laptopYaw = 0.12;
export const seat = { x: 1.74, z: 0.63, yaw: Math.PI + laptopYaw };
