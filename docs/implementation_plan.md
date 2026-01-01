# Treasure Hunt Game - Implementation Plan & Requirements

## Goal Description
Develop a small, local browser-based 2D treasure hunting game for children. The player controls a character in a generated world, using a compass to find a map, and then the map to find the treasure.

## User Review Required
## Technical Stack: Pixi.js
We will use **Pixi.js** for high-performance 2D rendering.
*   **Version**: Latest v8 (or v7 if stability is preferred).
*   **Role**: Handles rendering (Sprites, Graphics, Textures, Stage).
*   **Architecture Note**: Since Pixi is primarily a renderer, we will implement our own:
    *   **Game Loop**: Using `app.ticker`.
    *   **Input Handling**: Native `keydown`/`keyup` event listeners.
    *   **Collision Detection**: Simple axis-aligned bounding box (AABB) logic.

## Requirements

### Core Gameplay Loop
1.  **Character Creation**: Simple start screen/setup.
2.  **Phase 1 - The Search for the Map**:
    -   Player has a **Golden Compass**.
    -   Compass has a **Red Arrow** pointing toward the buried **Treasure Map**.
    -   Goal: Navigate to the map's location.
3.  **Phase 2 - The Search for the Treasure**:
    -   Upon finding the map, the compass is replaced/augmented by the map view.
    -   User uses the **Map** to locate the final **Treasure**.
    -   Visual indicators on the map (X marks the spot).

### Mechanics
-   **View**: Top-down 2D.
-   **Controls**: Arrow keys for movement.
-   **Camera**: We will implement a "Container" for the world that moves opposite to the player to simulate a camera.
-   **World**:
    -   Contains obstacles: Trees, Rocks, Water masses.
    -   Boundaries: Fixed world size (e.g., 2000x2000px).


### UI/HUD
-   **Golden Compass**: Visible on screen (e.g., corner overlay).
-   **Map Interface**: Toggled or overlay when acquired.

## Proposed Changes

### Architecture
-   **Three main files**: `index.html`, `style.css`, `game.js`.
-   **Library**: Load Pixi.js from CDN.
-   **Structure**:
    -   `init()`: Reset CSS, Resize listener, Create Pixi App.
    -   `setup()`: Load textures/graphics.
    -   `gameLoop()`: Update physics, input, camera, UI.
-   **State Management**: Simple state variable or object.

### Development Steps (Phased Approach)

#### Phase 1: Foundation
-   [ ] Setup project with Pixi.js CDN.
-   [ ] Initialize Pixi Application (fullscreen).
-   [ ] Create "World" Container and "UI" Container.
-   [ ] specific "Character" (Graphics object) with movement logic.
-   [ ] Camera logic: Move "World" container opposite to player position.

#### Phase 2: World & Collision
-   [ ] Create a `WorldManager`.
-   [ ] Implement generation for Rocks, Trees, Water (Pixi Graphics).
-   [ ] Implement AABB collision detection (checking bounds of player vs obstacles).

#### Phase 3: Gameplay - The Compass
-   [ ] Implement `Compass` UI component (Graphics/Sprite).
-   [ ] Logic to calculate angle `Math.atan2(targetY - playerY, targetX - playerX)`.
-   [ ] Update Compass rotation in game loop.

#### Phase 4: Gameplay - The Map & Treasure
-   [ ] State transition when Map is collided with.
-   [ ] Implement Map View (Draw incomplete world or hint).
-   [ ] Victory logic.

## Verification Plan
### Manual Verification
-   **Rendering**: Ensure Pixi.js canvas appears and resizes correctly.
-   **Movement**: Character moves smoothly without jitter.
-   **Performance**: maintain 60FPS via Pixi Ticker.
-   **Logic**: Collision stops movement; Compass points strictly to target.
