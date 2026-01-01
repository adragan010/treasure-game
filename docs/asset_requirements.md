# Art Asset Requirements

Great! Since we are using Pixi.js for a 2D Top-Down game, here is what we need.

## General Settings
*   **Format**: `.png` (for transparency).
*   **Style**: Top-down or 3/4 view (RPG style).
*   **Size**: Recommended **64x64 pixels** per frame for the character.

## 1. Main Character (Composite System)
We are building the character from multiple layers. Each part should be its own sprite sheet.

### Parts List (Layer Order)
1.  **Legs** (Bottom)
2.  **Body**
3.  **Head**
4.  **Hair**
5.  **Shovel** (Hand)

### Sprite Sheet Format (8 Directions)
Each file (e.g., `body.png`, `head.png`) must follow this grid:
*   **Rows**: 8 Rows (one for each direction).
    *   Row 0: **Down**
    *   Row 1: **Down-Right**
    *   Row 2: **Right**
    *   Row 3: **Up-Right**
    *   Row 4: **Up**
    *   Row 5: **Up-Left**
    *   Row 6: **Left**
    *   Row 7: **Down-Left**
*   **Columns**: Animation frames (e.g., 4 or 6 frames for walking).
*   **Dimensions**: Ensure all parts share the same canvas size (e.g., 64x64) so they align perfectly when stacked.

## 2. Environment (For later)
*   **Grass Tile**: 64x64 generic green square.
*   **Tree**: ~64x128 (can be taller than player).
*   **Rock**: ~64x64.
*   **Water**: 64x64 blue square.

## 3. UI
*   **Compass Base**: A golden circle (e.g., 128x128).
*   **Compass Arrow**: A red arrow (e.g., 32x100) that we can rotate on top of the base.
*   **Map Scroll**: An icon for the map.
