import { Application, Container, Assets, Texture, Rectangle, Sprite, Graphics } from 'pixi.js';

const app = new Application();

async function init() {
    await app.init({ resizeTo: window, backgroundColor: 0x2c3e50 });
    document.body.appendChild(app.canvas);

    const world = new Container();
    const ui = new Container();
    app.stage.addChild(world);
    app.stage.addChild(ui);

    // --- ASSETS ---
    // Load the LPC Sprite Sheet
    const sheetPath = 'assets/character/character-spritesheet.png';
    let charTexture;

    try {
        await Assets.load(sheetPath);
        charTexture = Texture.from(sheetPath);
        console.log(`Sprite Sheet Loaded: ${charTexture.width}x${charTexture.height}`);
    } catch (e) {
        console.error("Failed to load sprite sheet!", e);
        // Fallback or crash gracefully? Let's just return to avoid errors
        return;
    }

    // --- SPRITE SLICING (LPC Standard) ---
    // Standard LPC Frame size is 64x64.
    const FRAME_SIZE = 64;

    // LPC Walk Cycle is typically Rows 8, 9, 10, 11 (0-indexed).
    // Order: Up, Left, Down, Right.
    // Each row has 9 frames. Frame 0 is Idle. Frames 1-8 are Walking.

    const getWalkTextures = (rowOffset) => {
        const textures = [];
        // We use frames 1-8 for the walk cycle animation
        for (let i = 1; i <= 8; i++) {
            textures.push(new Texture({
                source: charTexture.source,
                frame: new Rectangle(i * FRAME_SIZE, rowOffset * FRAME_SIZE, FRAME_SIZE, FRAME_SIZE)
            }));
        }
        return textures;
    };

    // LPC Walking Rows: Up(8), Left(9), Down(10), Right(11)
    const walkTextures = {
        up: getWalkTextures(8),
        left: getWalkTextures(9),
        down: getWalkTextures(10),
        right: getWalkTextures(11)
    };

    // Idle Frames (Column 0 of walk rows)
    const getIdleTexture = (rowOffset) => {
        return new Texture({
            source: charTexture.source,
            frame: new Rectangle(0, rowOffset * FRAME_SIZE, FRAME_SIZE, FRAME_SIZE)
        });
    }

    const idleTextures = {
        up: getIdleTexture(8),
        left: getIdleTexture(9),
        down: getIdleTexture(10),
        right: getIdleTexture(11)
    };

    // --- CHARACTER SETUP ---
    // Start facing Down
    const character = new Sprite(idleTextures.down);
    character.anchor.set(0.5);
    character.x = 0;
    character.y = 0;
    world.addChild(character);

    // --- WORLD GEN ---
    const generateWorld = () => {
        const g = new Graphics();
        // Ground
        g.rect(-1000, -1000, 2000, 2000);
        g.fill(0x2ecc71);

        // Objects
        for (let i = 0; i < 50; i++) {
            const x = (Math.random() * 2000) - 1000;
            const y = (Math.random() * 2000) - 1000;
            if (Math.abs(x) < 100 && Math.abs(y) < 100) continue;

            if (Math.random() < 0.3) {
                // Rock
                g.circle(x, y, 20); g.fill(0x7f8c8d);
            } else if (Math.random() < 0.6) {
                // Tree
                g.rect(x - 5, y, 10, 20); g.fill(0x8e44ad);
                g.circle(x, y - 15, 30); g.fill(0x27ae60);
            } else {
                // Water
                g.ellipse(x, y, 40, 20); g.fill(0x3498db);
            }
        }
        world.addChild(g);
        world.setChildIndex(g, 0); // Send to back
    };
    generateWorld();

    // --- INPUT ---
    const keys = {};
    const speed = 4;
    window.addEventListener('keydown', (e) => keys[e.code] = true);
    window.addEventListener('keyup', (e) => keys[e.code] = false);

    // --- DEBUG HUD ---
    const debugContainer = new Container();
    ui.addChild(debugContainer);
    debugContainer.x = window.innerWidth - 160;
    debugContainer.y = window.innerHeight - 110;

    const createKeyRect = (x, y) => {
        const g = new Graphics();
        g.roundRect(0, 0, 40, 40, 5); g.fill({ color: 0xFFFFFF, alpha: 0.2 }); g.stroke({ width: 2, color: 0xFFFFFF }); g.x = x; g.y = y;
        debugContainer.addChild(g); return g;
    };
    const keyGraphics = { 'ArrowUp': createKeyRect(50, 0), 'ArrowLeft': createKeyRect(0, 50), 'ArrowDown': createKeyRect(50, 50), 'ArrowRight': createKeyRect(100, 50) };
    ['KeyW', 'KeyA', 'KeyS', 'KeyD'].forEach(k => keyGraphics[k] = keyGraphics[{ 'KeyW': 'ArrowUp', 'KeyA': 'ArrowLeft', 'KeyS': 'ArrowDown', 'KeyD': 'ArrowRight' }[k]]);


    // Thrust Frames: 8 frames (0-7).
    const getThrustTextures = (rowOffset) => {
        const textures = [];
        for (let i = 0; i < 8; i++) {
            textures.push(new Texture({
                source: charTexture.source,
                frame: new Rectangle(i * FRAME_SIZE, rowOffset * FRAME_SIZE, FRAME_SIZE, FRAME_SIZE)
            }));
        }
        return textures;
    };

    const thrustTextures = {
        up: getThrustTextures(4),
        left: getThrustTextures(5),
        down: getThrustTextures(6),
        right: getThrustTextures(7)
    };

    // --- STATE ---
    let animTimer = 0;
    let frameIndex = 0;
    const ANIM_SPEED = 0.1;
    let currentDir = 'down';
    let isAttacking = false;

    // --- CAMERA ZOOM ---
    let zoom = 1.0;
    const ZOOM_SPEED = 0.001;
    const MIN_ZOOM = 0.5;
    const MAX_ZOOM = 2.0;

    window.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoom -= e.deltaY * ZOOM_SPEED;
        zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
        world.scale.set(zoom);
    }, { passive: false });

    // --- GAME LOOP ---
    app.ticker.add((ticker) => {
        // Debug UI Update
        Object.values(keyGraphics).forEach(g => { if (g) { g.clear(); g.roundRect(0, 0, 40, 40, 5); g.fill({ color: 0xFFFFFF, alpha: 0.2 }); g.stroke({ width: 2, color: 0xFFFFFF }); } });
        for (let k in keys) if (keys[k] && keyGraphics[k]) { const g = keyGraphics[k]; g.clear(); g.roundRect(0, 0, 40, 40, 5); g.fill({ color: 0x00FF00, alpha: 0.8 }); g.stroke({ width: 2, color: 0xFFFFFF }); }

        // Trigger Attack
        if ((keys['KeyE'] || keys['Keye']) && !isAttacking) {
            isAttacking = true;
            frameIndex = 0;
            animTimer = 0;
        }

        if (isAttacking) {
            // Attack Logic
            animTimer += ticker.deltaTime / 60;
            if (animTimer >= 0.08) { // Faster animation for thrust
                animTimer = 0;
                frameIndex++;
                if (frameIndex >= 8) {
                    isAttacking = false; // End attack
                    frameIndex = 0;
                }
            }
            // Use last frame if out of bounds (safety)
            if (isAttacking && frameIndex < 8) {
                character.texture = thrustTextures[currentDir][frameIndex];
            }
            // No movement during attack
            return;
        }

        // Movement
        let dx = 0, dy = 0;
        if (keys['ArrowUp'] || keys['KeyW']) dy -= 1;
        if (keys['ArrowDown'] || keys['KeyS']) dy += 1;
        if (keys['ArrowLeft'] || keys['KeyA']) dx -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) dx += 1;

        const isMoving = dx !== 0 || dy !== 0;

        if (isMoving) {
            // Determine Direction (4-Way Preference)
            if (Math.abs(dx) > Math.abs(dy)) {
                if (dx > 0) currentDir = 'right';
                else currentDir = 'left';
            } else if (Math.abs(dy) >= Math.abs(dx) && dy !== 0) { // Prefer vertical if equal, check dy!=0 to avoid sticky
                if (dy > 0) currentDir = 'down';
                else currentDir = 'up';
            }

            // Animate Walk Cycle
            animTimer += ticker.deltaTime / 60;
            if (animTimer >= ANIM_SPEED) {
                animTimer = 0;
                // Cycle frames 0-7 (which map to sheet frames 1-8)
                frameIndex = (frameIndex + 1) % 8;
                character.texture = walkTextures[currentDir][frameIndex];
            }

            // Apply Move
            const len = Math.sqrt(dx * dx + dy * dy);
            character.x += (dx / len) * speed * ticker.deltaTime;
            character.y += (dy / len) * speed * ticker.deltaTime;

            // Subtle Bobbing
            character.scale.y = 1 + Math.sin(Date.now() / 100) * 0.02;

        } else {
            // Idle State
            character.texture = idleTextures[currentDir];
            frameIndex = 0; // Reset walk cycle index

            // Idle Breathing
            character.scale.y = 1 + Math.sin(Date.now() / 500) * 0.02;
        }

        // Camera Follow (Center World on Character)
        // We calculate world offset based on character position AND zoom scale.
        world.x = app.screen.width / 2 - character.x * world.scale.x;
        world.y = app.screen.height / 2 - character.y * world.scale.y;
    });

    console.log("LPC Character System Initialized");
}

init();
