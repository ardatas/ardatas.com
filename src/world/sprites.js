import { gap } from "./navigation.js";

// One column per yaw. The bicycle needs a wider frame and room for both
// wheels below the projected ground point when it faces the camera.
export const sheet = { directions: 8, unit: 128, width: 192, arda: 368, luna: 176, below: 40 };
export const cycles = { ...sheet, width: 344, parked: 300, rider: 408, together: 408, below: 76 };

export function createSprites(parent) {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none";
  parent.append(layer);
  function frame(name, layout, offset, file) {
    const sprite = document.createElement("div");
    const { width, below, directions } = layout;
    const height = layout[name];
    sprite.hidden = true;
    sprite.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;
      width:${width}px;height:${height}px;
      background:url(/world/${file}.webp) no-repeat 0 -${offset}px`;
    layer.append(sprite);
    return function draw(project, scale, actor, lift = 0) {
      sprite.hidden = !actor;
      if (!actor) return;
      const { x, z, yaw } = actor;
      const [px, py] = project(x, lift, z);
      const index = Math.round((yaw * directions) / (Math.PI * 2));
      const column = ((index % directions) + directions) % directions;
      const left = px - scale * width * 0.5;
      const top = py - scale * (height - below);
      sprite.style.backgroundPositionX = -column * width + "px";
      sprite.style.transform = `translate(${left}px,${top}px) scale(${scale})`;
      sprite.style.zIndex = Math.round(py);
    };
  }
  const arda = frame("arda", sheet, 0, "walkers");
  const luna = frame("luna", sheet, sheet.arda, "walkers");
  const parked = frame("parked", cycles, 0, "parked");
  const rider = frame("rider", cycles, 0, "riding");
  const together = frame("together", cycles, cycles.rider, "riding");
  const riding = new Image();
  return function drawSprites(project, unit, actors, walker, index, landed) {
    // Load the sprites during the greeting, but keep the falling hero alone
    // on screen until touchdown.
    layer.style.visibility = landed ? "" : "hidden";
    const scale = unit / sheet.unit;
    const bike = walker.parked;
    // Give the riding poses a head start as soon as the mount prompt appears.
    if (bike && !riding.src && walker.bikeAction) riding.src = "/world/riding.webp";
    const showBike =
      bike &&
      actors &&
      Math.abs(project(bike.x - index * gap, 0, bike.z)[0] - innerWidth / 2) < innerWidth / 2 + unit * 1.3;
    parked(project, scale, showBike && { ...bike, x: bike.x - index * gap });
    arda(project, scale, !walker.riding && actors?.arda, walker.height);
    rider(project, scale, walker.riding && walker.hop && actors?.arda, walker.height);
    together(project, scale, walker.riding && !walker.hop && actors?.arda, walker.height);
    luna(project, scale, (!walker.riding || walker.hop) && actors?.luna, walker.lunaHeight);
  };
}
