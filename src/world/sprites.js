// One column per yaw, with Arda above Luna. Both frames leave the same
// space below the projected ground point for feet and contact shadows.
export const sheet = { directions: 8, unit: 128, width: 192, arda: 368, luna: 176, below: 40 };

export function createSprites(parent) {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none;visibility:hidden";
  parent.append(layer);
  const sprites = ["arda", "luna"].map((name) => {
    const sprite = document.createElement("div");
    sprite.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;
      width:${sheet.width}px;height:${sheet[name]}px;
      background:url(/world/walkers.webp) no-repeat 0 ${name === "arda" ? "top" : "bottom"}`;
    layer.append(sprite);
    return { name, sprite };
  });

  return function drawSprites(project, unit, actors, height, lunaHeight) {
    layer.style.visibility = actors ? "visible" : "hidden";
    if (!actors) return;
    const scale = unit / sheet.unit;
    for (const { name, sprite } of sprites) {
      const { x, z, yaw } = actors[name];
      const [px, py] = project(x, name === "arda" ? height : lunaHeight, z);
      const index = Math.round((yaw * sheet.directions) / (Math.PI * 2));
      const column = ((index % sheet.directions) + sheet.directions) % sheet.directions;
      const left = px - scale * sheet.width * 0.5;
      const top = py - scale * (sheet[name] - sheet.below);
      sprite.style.backgroundPositionX = -column * sheet.width + "px";
      sprite.style.transform = `translate(${left}px,${top}px) scale(${scale})`;
      sprite.style.zIndex = Math.round(py);
    }
  };
}
