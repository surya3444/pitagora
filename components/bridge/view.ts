/** What the bridge and the tiles tell each other, so the plane's parts land exactly in the missing railing. */
export const view = {
  /** Metres shown from top to bottom (0 until the scene is live), the lowest one, the camera, and the bay without a railing. */
  tall: 0, low: 0, x: 0, y: 0, bay: 0,
  /** The tiles have landed: the stone railing takes over. */
  built: true,
};
/** Distance from the camera to the walk, and how far the railing stands behind it. */
export const EYE = 20.5, RAIL = 1.95;
