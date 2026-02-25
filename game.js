// Counter-Stryke Game Engine
// Complete FPS prototype with authoritative game logic

// ==================== GAME CONSTANTS ====================
const GAME_CONFIG = {
    movement: {
        walkSpeed: 4.4,
        sprintSpeed: 7.0,
        crouchSpeed: 2.2,
        jumpImpulse: 5.5,
        staminaRegen: 12,
        gravity: 9.8
    },
    accuracy: {
        standingMult: 1.0,
        movingMult: 2.4,
        crouchMult: 0.55,
        adsMult: 0.45,
        bloomMoving: 0.18,
        bloomDecay: 0.35,
        recoilTolerance: 1.8
    },
    hitbox: {
        head: 2.0,
        neck: 1.5,
        body: 1.0,
        limbs: 0.85
    },
    armor: {
        damageReduction: 0.4,
        startingDurability: 50
    },
    round: {
        buyPhase: 25,
        maxAction: 160,
        roundEnd: 6,
        roundsToWin: 13,
        spawnSafety: 3
    },
    objective: {
        plantTime: 5,
        defuseTime: 6,
        defuseKitTime: 3,
        plantRadius: 1.2
    }
};

const WEAPONS_DATA = {
    pistol_a: { name: 'Striker-9', mag: 12, rpm: 420, damage: 28, headMult: 2.0, reload: 1.9, recoil: [[0.06, 0.01], [0.12, -0.01], [0.18, 0.02]] },
    smg_a: { name: 'Viper SMG', mag: 30, rpm: 850, damage: 20, headMult: 1.8, reload: 2.1, recoil: [[0.08, 0.03], [0.16, -0.04], [0.24, 0.05]] },
    rifle_a: { name: 'Phantom AR', mag: 30, rpm: 600, damage: 30, headMult: 2.0, reload: 2.6, recoil: [[0.18, 0], [0.36, 0.06], [0.58, -0.10], [0.82, 0.14], [1.08, -0.08]] },
    shotgun_a: { name: 'Judge SG', mag: 8, rpm: 120, damage: 7, pellets: 8, headMult: 2.0, reload: 2.8, recoil: [[0.15, 0.08]] },
    sniper_a: { name: 'Operator AWP', mag: 5, rpm: 45, damage: 160, headMult: 2.0, reload: 3.0, recoil: [[0.25, 0]] }
};

const CHARACTERS_DATA = {
    gonjo: {
        name: 'Gonjo',
        role: 'Anchor',
        abilities: {
            Q: { name: 'Limitedless Shield', cooldown: 25, duration: 3, castTime: 0.25 },
            E: { name: 'Teleport Step', cooldown: 10, duration: 0, castTime: 0 },
            ULT: { name: 'Infinite Void', cooldown: 120, duration: 5, castTime: 0.9, ultCost: 6 }
        }
    },
    yuji: {
        name: 'Yuji Itadari',
        role: 'Duelist',
        abilities: {
            Q: { name: 'Power Strike', cooldown: 12, duration: 0, castTime: 0.15 },
            E: { name: 'Heal Focus', cooldown: 35, duration: 4, castTime: 0 },
            ULT: { name: 'Rage Burst', cooldown: 140, duration: 6, castTime: 0, ultCost: 6 }
        }
    },
    megumi: {
        name: 'Megumi Fushigora',
        role: 'Intel/Trapper',
        abilities: {
            Q: { name: 'Shadow Scout', cooldown: 45, duration: 12, castTime: 0.3 },
            E: { name: 'Trap Shadow', cooldown: 20, duration: 50, castTime: 0.4 },
            ULT: { name: 'Shadow Domain', cooldown: 140, duration: 8, castTime: 0.6, ultCost: 7 }
        }
    },
    nobara: {
        name: 'Nobara Kugisaku',
        role: 'Zoner/Trickster',
        abilities: {
            Q: { name: 'Nail Throw', cooldown: 22, duration: 2, castTime: 0.3 },
            E: { name: 'Clone Doll', cooldown: 30, duration: 6, castTime: 0.2 },
            ULT: { name: 'Curse Amplify', cooldown: 150, duration: 5, castTime: 0.5, ultCost: 7 }
        }
    },
    suguru: {
        name: 'Suguru Getou',
        role: 'Disruptor',
        abilities: {
            Q: { name: 'Disable Field', cooldown: 45, duration: 6, castTime: 0.4 },
            E: { name: 'Curse Drain', cooldown: 30, duration: 8, castTime: 0.2 },
            ULT: { name: 'Mass Stun', cooldown: 160, duration: 1.5, castTime: 0.7, ultCost: 8 }
        }
    },
    ryomen: {
        name: 'Ryomen Sukana',
        role: 'Brawler',
        abilities: {
            Q: { name: 'Slash Attack', cooldown: 18, duration: 0, castTime: 0.25 },
            E: { name: 'Blood Pact', cooldown: 60, duration: 8, castTime: 0.3 },
            ULT: { name: 'Malevolent Form', cooldown: 170, duration: 4, castTime: 0.8, ultCost: 8 }
        }
    }
};

// ==================== GAME STATE ====================
class GameState {
    constructor() {
        this.phase = 'loading'; // loading, menu, character_select, buy, action, round_end
        this.round = 0;
        this.scores = { cursed: 0, sorcerers: 0 };
        this.players = new Map();
        this.bots = new Map();
        this.localPlayer = null;
        this.selectedCharacter = null;
        this.roundTimer = 0;
        this.buyTimer = 0;
        this.objective = {
            planted: false,
            plantProgress: 0,
            defuseProgress: 0,
            plantSite: null
        };
        this.activeAbilities = [];
        this.particles = [];
        this.adminUnlocked = false;
        this.auditLog = [];
    }

    addAuditEntry(action, details) {
        const entry = {
            timestamp: Date.now(),
            action: action,
            details: details,
            adminId: this.adminUnlocked ? 'DEV_ADMIN' : null
        };
        this.auditLog.push(entry);
        console.log('[AUDIT]', entry);
    }
}

// ==================== PLAYER CLASS ====================
class Player {
    constructor(id, name, team, character, isLocal = false) {
        this.id = id;
        this.name = name;
        this.team = team; // 'cursed' or 'sorcerers'
        this.character = character;
        this.isLocal = isLocal;
        
        // Combat stats
        this.health = 100;
        this.armor = 50;
        this.alive = true;
        
        // Position and rotation
        this.position = new THREE.Vector3();
        this.rotation = new THREE.Euler();
        this.velocity = new THREE.Vector3();
        
        // Movement state
        this.stance = 'standing'; // standing, crouching, sprinting
        this.grounded = true;
        this.moveDirection = new THREE.Vector3();
        
        // Weapon state
        this.currentWeapon = 'rifle_a';
        this.weapons = { rifle_a: true, pistol_a: true };
        this.ammo = { mag: 30, reserve: 90 };
        this.reloading = false;
        this.reloadTimer = 0;
        this.firing = false;
        this.lastFireTime = 0;
        this.shotsFired = 0;
        
        // Abilities
        this.abilities = {
            Q: { ready: true, cooldown: 0, active: false },
            E: { ready: true, cooldown: 0, active: false },
            ULT: { ready: false, cooldown: 0, active: false, points: 0 }
        };
        
        // Visual
        this.mesh = null;
        this.nameTag = null;
        
        // Admin features
        this.isAdmin = false;
        this.invulnerable = false;
    }

    update(deltaTime) {
        // Update cooldowns
        for (let key in this.abilities) {
            if (this.abilities[key].cooldown > 0) {
                this.abilities[key].cooldown -= deltaTime;
                if (this.abilities[key].cooldown <= 0) {
                    this.abilities[key].cooldown = 0;
                    this.abilities[key].ready = true;
                }
            }
        }
        
        // Update reload
        if (this.reloading) {
            this.reloadTimer -= deltaTime;
            if (this.reloadTimer <= 0) {
                this.completeReload();
            }
        }
        
        // Apply gravity and movement
        if (!this.grounded) {
            this.velocity.y -= GAME_CONFIG.movement.gravity * deltaTime;
        }
        
        // Update position
        this.position.add(this.velocity.clone().multiplyScalar(deltaTime));
        
        // Ground check (simplified)
        if (this.position.y <= 0) {
            this.position.y = 0;
            this.velocity.y = 0;
            this.grounded = true;
        }
    }

    takeDamage(amount, hitbox = 'body', attackerId = null) {
        if (this.invulnerable || !this.alive) return 0;
        
        // Apply hitbox multiplier
        let multiplier = GAME_CONFIG.hitbox[hitbox] || 1.0;
        let finalDamage = amount * multiplier;
        
        // Apply armor reduction for body hits
        if (hitbox === 'body' && this.armor > 0) {
            let armorDamage = finalDamage * GAME_CONFIG.armor.damageReduction;
            this.armor -= armorDamage;
            if (this.armor < 0) this.armor = 0;
            finalDamage *= (1 - GAME_CONFIG.armor.damageReduction);
        }
        
        this.health -= finalDamage;
        
        if (this.health <= 0) {
            this.health = 0;
            this.alive = false;
            this.die(attackerId);
        }
        
        return finalDamage;
    }

    die(killerId) {
        this.alive = false;
        console.log(`${this.name} was eliminated`);
        
        // Award ult points to killer
        if (killerId && gameState.players.has(killerId)) {
            const killer = gameState.players.get(killerId);
            killer.abilities.ULT.points += 1;
            if (killer.abilities.ULT.points >= CHARACTERS_DATA[killer.character].abilities.ULT.ultCost) {
                killer.abilities.ULT.ready = true;
            }
        }
    }

    startReload() {
        if (this.reloading || this.ammo.mag === WEAPONS_DATA[this.currentWeapon].mag) return;
        
        this.reloading = true;
        this.reloadTimer = WEAPONS_DATA[this.currentWeapon].reload;
        this.firing = false;
    }

    completeReload() {
        const weaponData = WEAPONS_DATA[this.currentWeapon];
        const needed = weaponData.mag - this.ammo.mag;
        const available = Math.min(needed, this.ammo.reserve);
        
        this.ammo.mag += available;
        this.ammo.reserve -= available;
        this.reloading = false;
        this.shotsFired = 0;
    }

    canFire() {
        const weaponData = WEAPONS_DATA[this.currentWeapon];
        const fireDelay = 60 / weaponData.rpm; // Convert RPM to seconds
        const timeSinceLastShot = (performance.now() - this.lastFireTime) / 1000;
        
        return !this.reloading && 
               this.ammo.mag > 0 && 
               timeSinceLastShot >= fireDelay &&
               this.stance !== 'sprinting';
    }

    fire() {
        if (!this.canFire()) return null;
        
        this.ammo.mag--;
        this.lastFireTime = performance.now();
        this.shotsFired++;
        
        // Calculate spread based on stance and movement
        const weaponData = WEAPONS_DATA[this.currentWeapon];
        let spread = weaponData.recoil[0][0]; // Base recoil
        
        if (this.stance === 'moving') {
            spread *= GAME_CONFIG.accuracy.movingMult;
        } else if (this.stance === 'crouching') {
            spread *= GAME_CONFIG.accuracy.crouchMult;
        }
        
        // Get recoil pattern
        const recoilIndex = Math.min(this.shotsFired - 1, weaponData.recoil.length - 1);
        const recoilPattern = weaponData.recoil[recoilIndex];
        
        return {
            damage: weaponData.damage,
            spread: spread,
            recoil: recoilPattern,
            shotIndex: this.shotsFired
        };
    }

    useAbility(slot) {
        if (!this.abilities[slot].ready || this.abilities[slot].cooldown > 0) return false;
        
        const charData = CHARACTERS_DATA[this.character];
        const abilityData = charData.abilities[slot];
        
        // Start cooldown
        this.abilities[slot].ready = false;
        this.abilities[slot].cooldown = abilityData.cooldown;
        this.abilities[slot].active = true;
        
        // Ultimate consumes points
        if (slot === 'ULT') {
            this.abilities.ULT.points = 0;
        }
        
        console.log(`${this.name} used ${abilityData.name}`);
        return true;
    }
}

// ==================== GAME SCENE ====================
class GameScene {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: document.getElementById('game-canvas'),
            antialias: true 
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.setupLighting();
        this.setupMap();
        
        // First person controller
        this.controls = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            jump: false,
            crouch: false,
            sprint: false,
            fire: false
        };
        
        this.mouseMovement = { x: 0, y: 0 };
        this.setupControls();
    }

    setupLighting() {
        // Ambient light
        const ambient = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambient);
        
        // Directional light (sun)
        const sun = new THREE.DirectionalLight(0xffffff, 0.8);
        sun.position.set(50, 100, 50);
        sun.castShadow = true;
        sun.shadow.camera.left = -100;
        sun.shadow.camera.right = 100;
        sun.shadow.camera.top = 100;
        sun.shadow.camera.bottom = -100;
        sun.shadow.mapSize.width = 2048;
        sun.shadow.mapSize.height = 2048;
        this.scene.add(sun);
    }

    setupMap() {
        // Ground plane
        const groundGeometry = new THREE.PlaneGeometry(200, 200);
        const groundMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x2a2a2a,
            roughness: 0.8,
            metalness: 0.2
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Create basic map geometry (Dustway simplified)
        this.createMapGeometry();
    }

    createMapGeometry() {
        // A Site box
        const aSiteGeom = new THREE.BoxGeometry(12, 3, 10);
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x4a4a4a });
        
        // Walls around A site
        const aWall1 = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 10), wallMat);
        aWall1.position.set(14, 1.5, 20);
        aWall1.castShadow = true;
        this.scene.add(aWall1);
        
        const aWall2 = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 10), wallMat);
        aWall2.position.set(26, 1.5, 20);
        aWall2.castShadow = true;
        this.scene.add(aWall2);
        
        // B Site
        const bWall1 = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 14), wallMat);
        bWall1.position.set(54, 1.5, 60);
        bWall1.castShadow = true;
        this.scene.add(bWall1);
        
        const bWall2 = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 14), wallMat);
        bWall2.position.set(66, 1.5, 60);
        bWall2.castShadow = true;
        this.scene.add(bWall2);
        
        // Mid corridor walls
        const midWall1 = new THREE.Mesh(new THREE.BoxGeometry(48, 3, 1), wallMat);
        midWall1.position.set(40, 1.5, 5);
        midWall1.castShadow = true;
        this.scene.add(midWall1);
        
        const midWall2 = new THREE.Mesh(new THREE.BoxGeometry(48, 3, 1), wallMat);
        midWall2.position.set(40, 1.5, 53);
        midWall2.castShadow = true;
        this.scene.add(midWall2);
        
        // Cover boxes
        for (let i = 0; i < 10; i++) {
            const box = new THREE.Mesh(
                new THREE.BoxGeometry(2, 1.5, 2),
                new THREE.MeshStandardMaterial({ color: 0x8b4513 })
            );
            box.position.set(
                Math.random() * 60 + 10,
                0.75,
                Math.random() * 60 + 10
            );
            box.castShadow = true;
            box.receiveShadow = true;
            this.scene.add(box);
        }
    }

    setupControls() {
        // Keyboard
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // Mouse
        window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        window.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        window.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        
        // Pointer lock
        document.getElementById('game-canvas').addEventListener('click', () => {
            if (gameState.phase === 'action') {
                document.body.requestPointerLock();
            }
        });
    }

    handleKeyDown(e) {
        const key = e.key.toLowerCase();
        
        switch(key) {
            case 'w': this.controls.forward = true; break;
            case 's': this.controls.backward = true; break;
            case 'a': this.controls.left = true; break;
            case 'd': this.controls.right = true; break;
            case ' ': this.controls.jump = true; break;
            case 'control': this.controls.crouch = true; break;
            case 'shift': this.controls.sprint = true; break;
            case 'r': 
                if (gameState.localPlayer) {
                    gameState.localPlayer.startReload();
                }
                break;
            case 'q':
                if (gameState.localPlayer) {
                    gameState.localPlayer.useAbility('Q');
                }
                break;
            case 'e':
                if (gameState.localPlayer) {
                    gameState.localPlayer.useAbility('E');
                }
                break;
            case 'x':
                if (gameState.localPlayer) {
                    gameState.localPlayer.useAbility('ULT');
                }
                break;
        }
    }

    handleKeyUp(e) {
        const key = e.key.toLowerCase();
        
        switch(key) {
            case 'w': this.controls.forward = false; break;
            case 's': this.controls.backward = false; break;
            case 'a': this.controls.left = false; break;
            case 'd': this.controls.right = false; break;
            case ' ': this.controls.jump = false; break;
            case 'control': this.controls.crouch = false; break;
            case 'shift': this.controls.sprint = false; break;
        }
    }

    handleMouseMove(e) {
        if (document.pointerLockElement === document.body) {
            this.mouseMovement.x = e.movementX;
            this.mouseMovement.y = e.movementY;
        }
    }

    handleMouseDown(e) {
        if (e.button === 0) { // Left click
            this.controls.fire = true;
        }
    }

    handleMouseUp(e) {
        if (e.button === 0) {
            this.controls.fire = false;
        }
    }

    update(deltaTime) {
        if (!gameState.localPlayer || !gameState.localPlayer.alive) return;
        
        const player = gameState.localPlayer;
        
        // Update camera rotation
        const sensitivity = 0.002;
        player.rotation.y -= this.mouseMovement.x * sensitivity;
        player.rotation.x -= this.mouseMovement.y * sensitivity;
        player.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, player.rotation.x));
        this.mouseMovement.x = 0;
        this.mouseMovement.y = 0;
        
        // Calculate movement
        let speed = GAME_CONFIG.movement.walkSpeed;
        if (this.controls.sprint) {
            speed = GAME_CONFIG.movement.sprintSpeed;
            player.stance = 'sprinting';
        } else if (this.controls.crouch) {
            speed = GAME_CONFIG.movement.crouchSpeed;
            player.stance = 'crouching';
        } else {
            player.stance = 'standing';
        }
        
        const direction = new THREE.Vector3();
        if (this.controls.forward) direction.z = -1;
        if (this.controls.backward) direction.z = 1;
        if (this.controls.left) direction.x = -1;
        if (this.controls.right) direction.x = 1;
        
        if (direction.length() > 0) {
            direction.normalize();
            player.stance = player.stance === 'crouching' ? 'crouching' : 'moving';
            
            // Apply rotation
            direction.applyEuler(new THREE.Euler(0, player.rotation.y, 0));
            player.velocity.x = direction.x * speed;
            player.velocity.z = direction.z * speed;
        } else {
            player.velocity.x = 0;
            player.velocity.z = 0;
        }
        
        // Jump
        if (this.controls.jump && player.grounded) {
            player.velocity.y = GAME_CONFIG.movement.jumpImpulse;
            player.grounded = false;
        }
        
        // Firing
        if (this.controls.fire && player.canFire()) {
            const fireResult = player.fire();
            if (fireResult) {
                this.handleFire(fireResult);
            }
        }
        
        // Update camera position
        this.camera.position.copy(player.position);
        this.camera.position.y += player.stance === 'crouching' ? 1.0 : 1.7;
        this.camera.rotation.set(player.rotation.x, player.rotation.y, 0);
    }

    handleFire(fireResult) {
        // Raycast for hit detection
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
        
        const intersects = raycaster.intersectObjects(this.scene.children, true);
        
        if (intersects.length > 0) {
            const hit = intersects[0];
            
            // Check if we hit a player
            for (let [id, player] of gameState.players) {
                if (player.mesh && player.mesh === hit.object.parent) {
                    // Determine hitbox based on hit point
                    const hitbox = this.determineHitbox(hit.point, player.position);
                    const damage = player.takeDamage(fireResult.damage, hitbox, gameState.localPlayer.id);
                    
                    console.log(`Hit ${player.name} in ${hitbox} for ${damage.toFixed(1)} damage`);
                    
                    // Add kill feed if killed
                    if (!player.alive) {
                        this.addKillFeed(gameState.localPlayer.name, player.name, WEAPONS_DATA[gameState.localPlayer.currentWeapon].name);
                    }
                    break;
                }
            }
            
            // Spawn bullet impact
            this.spawnImpact(hit.point);
        }
        
        // Muzzle flash
        this.spawnMuzzleFlash();
    }

    determineHitbox(hitPoint, playerPos) {
        const relativeY = hitPoint.y - playerPos.y;
        
        if (relativeY > 1.6) return 'head';
        if (relativeY > 1.4) return 'neck';
        if (relativeY > 0.5) return 'body';
        return 'limbs';
    }

    spawnImpact(position) {
        const impactGeo = new THREE.SphereGeometry(0.05, 8, 8);
        const impactMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        const impact = new THREE.Mesh(impactGeo, impactMat);
        impact.position.copy(position);
        this.scene.add(impact);
        
        setTimeout(() => {
            this.scene.remove(impact);
        }, 100);
    }

    spawnMuzzleFlash() {
        // Simple muzzle flash effect
        const flash = new THREE.PointLight(0xffaa00, 2, 5);
        flash.position.copy(this.camera.position);
        flash.position.add(new THREE.Vector3(0, -0.2, -0.5).applyEuler(this.camera.rotation));
        this.scene.add(flash);
        
        setTimeout(() => {
            this.scene.remove(flash);
        }, 50);
    }

    addKillFeed(killerName, victimName, weaponName) {
        const killFeed = document.getElementById('kill-feed');
        const entry = document.createElement('div');
        entry.className = 'kill-entry';
        entry.textContent = `${killerName} [${weaponName}] ${victimName}`;
        killFeed.insertBefore(entry, killFeed.firstChild);
        
        setTimeout(() => {
            entry.remove();
        }, 5000);
        
        // Keep only last 5 entries
        while (killFeed.children.length > 5) {
            killFeed.removeChild(killFeed.lastChild);
        }
    }

    render() {
        this.renderer.render(this.scene, this.camera);
    }
}

// ==================== GAME MANAGER ====================
class GameManager {
    constructor() {
        this.gameState = new GameState();
        this.scene = null;
        this.lastTime = performance.now();
        this.deltaTime = 0;
    }

    async init() {
        console.log('Initializing Counter-Stryke...');
        
        // Simulate loading
        await this.sleep(2000);
        
        // Setup scene
        this.scene = new GameScene();
        
        // Show main menu
        this.showMainMenu();
        
        // Start game loop
        this.gameLoop();
    }

    gameLoop() {
        requestAnimationFrame(() => this.gameLoop());
        
        const currentTime = performance.now();
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        // Update game logic
        this.update(this.deltaTime);
        
        // Render
        if (this.scene) {
            this.scene.render();
        }
    }

    update(deltaTime) {
        // Update based on game phase
        switch(gameState.phase) {
            case 'buy':
                this.updateBuyPhase(deltaTime);
                break;
            case 'action':
                this.updateActionPhase(deltaTime);
                break;
            case 'round_end':
                this.updateRoundEnd(deltaTime);
                break;
        }
        
        // Update all players
        for (let [id, player] of gameState.players) {
            player.update(deltaTime);
        }
        
        // Update scene
        if (this.scene && gameState.phase === 'action') {
            this.scene.update(deltaTime);
        }
        
        // Update HUD
        this.updateHUD();
    }

    updateBuyPhase(deltaTime) {
        gameState.buyTimer -= deltaTime;
        
        if (gameState.buyTimer <= 0) {
            this.startActionPhase();
        }
        
        // Update buy timer display
        document.getElementById('buy-timer').textContent = `BUY PHASE: ${Math.ceil(gameState.buyTimer)}s`;
    }

    updateActionPhase(deltaTime) {
        gameState.roundTimer -= deltaTime;
        
        if (gameState.roundTimer <= 0) {
            this.endRound('time');
            return;
        }
        
        // Check win conditions
        const cursedAlive = Array.from(gameState.players.values()).filter(p => p.team === 'cursed' && p.alive).length;
        const sorcerersAlive = Array.from(gameState.players.values()).filter(p => p.team === 'sorcerers' && p.alive).length;
        
        if (cursedAlive === 0) {
            this.endRound('elimination', 'sorcerers');
        } else if (sorcerersAlive === 0) {
            this.endRound('elimination', 'cursed');
        }
        
        // Update objective
        if (gameState.objective.planted) {
            // Defuse logic would go here
        }
    }

    updateRoundEnd(deltaTime) {
        gameState.roundTimer -= deltaTime;
        
        if (gameState.roundTimer <= 0) {
            this.startNewRound();
        }
    }

    updateHUD() {
        if (gameState.phase !== 'action' || !gameState.localPlayer) return;
        
        const player = gameState.localPlayer;
        
        // Health
        document.getElementById('health-value').textContent = Math.ceil(player.health);
        document.getElementById('health-bar-fill').style.width = `${player.health}%`;
        
        // Armor
        document.getElementById('armor-value').textContent = Math.ceil(player.armor);
        document.getElementById('armor-bar-fill').style.width = `${(player.armor / 50) * 100}%`;
        
        // Ammo
        document.getElementById('ammo-mag').textContent = player.ammo.mag;
        document.getElementById('ammo-reserve').textContent = `/${player.ammo.reserve}`;
        document.getElementById('weapon-name').textContent = WEAPONS_DATA[player.currentWeapon].name;
        
        // Round timer
        const minutes = Math.floor(gameState.roundTimer / 60);
        const seconds = Math.floor(gameState.roundTimer % 60);
        document.getElementById('round-timer').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Team scores
        document.getElementById('cursed-score').textContent = `CURSED: ${gameState.scores.cursed}`;
        document.getElementById('sorcerers-score').textContent = `SORCERERS: ${gameState.scores.sorcerers}`;
        
        // Abilities
        this.updateAbilityDisplay('Q', player.abilities.Q);
        this.updateAbilityDisplay('E', player.abilities.E);
        this.updateAbilityDisplay('ULT', player.abilities.ULT);
    }

    updateAbilityDisplay(slot, abilityState) {
        const slotId = slot === 'ULT' ? 'ability-ult' : `ability-${slot.toLowerCase()}`;
        const element = document.getElementById(slotId);
        
        if (abilityState.ready) {
            element.classList.add('ready');
            element.classList.remove('cooldown');
            element.querySelector('.ability-cooldown')?.remove();
        } else {
            element.classList.remove('ready');
            element.classList.add('cooldown');
            
            let cooldownEl = element.querySelector('.ability-cooldown');
            if (!cooldownEl) {
                cooldownEl = document.createElement('div');
                cooldownEl.className = 'ability-cooldown';
                element.appendChild(cooldownEl);
            }
            cooldownEl.textContent = Math.ceil(abilityState.cooldown);
        }
    }

    showMainMenu() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('main-menu').classList.remove('hidden');
        gameState.phase = 'menu';
    }

    startNewRound() {
        gameState.round++;
        gameState.buyTimer = GAME_CONFIG.round.buyPhase;
        gameState.roundTimer = GAME_CONFIG.round.maxAction;
        gameState.objective = {
            planted: false,
            plantProgress: 0,
            defuseProgress: 0,
            plantSite: null
        };
        
        // Reset players
        for (let [id, player] of gameState.players) {
            player.health = 100;
            player.armor = 50;
            player.alive = true;
            player.ammo = { mag: WEAPONS_DATA[player.currentWeapon].mag, reserve: 90 };
            
            // Spawn player
            this.spawnPlayer(player);
        }
        
        // Show buy menu
        this.showBuyMenu();
        gameState.phase = 'buy';
    }

    startActionPhase() {
        document.getElementById('buy-menu-screen').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');
        gameState.phase = 'action';
        
        this.showNotification('ROUND START');
    }

    endRound(reason, winner = null) {
        if (winner) {
            gameState.scores[winner]++;
            this.showNotification(`${winner.toUpperCase()} WINS`);
        } else {
            this.showNotification('ROUND OVER');
        }
        
        gameState.phase = 'round_end';
        gameState.roundTimer = GAME_CONFIG.round.roundEnd;
        
        // Check match winner
        if (gameState.scores.cursed >= GAME_CONFIG.round.roundsToWin) {
            this.endMatch('cursed');
        } else if (gameState.scores.sorcerers >= GAME_CONFIG.round.roundsToWin) {
            this.endMatch('sorcerers');
        }
    }

    endMatch(winner) {
        this.showNotification(`${winner.toUpperCase()} WINS THE MATCH!`);
        
        setTimeout(() => {
            this.showMainMenu();
            document.getElementById('hud').classList.add('hidden');
            gameState.scores = { cursed: 0, sorcerers: 0 };
            gameState.round = 0;
        }, 5000);
    }

    spawnPlayer(player) {
        // Get spawn position based on team
        const spawnPos = player.team === 'cursed' ? 
            new THREE.Vector3(10, 0, 10) : 
            new THREE.Vector3(70, 0, 70);
        
        player.position.copy(spawnPos);
        player.velocity.set(0, 0, 0);
        player.rotation.set(0, 0, 0);
        
        // Create player mesh if not exists
        if (!player.mesh) {
            const geometry = new THREE.CapsuleGeometry(0.5, 1.5, 4, 8);
            const material = new THREE.MeshStandardMaterial({ 
                color: player.team === 'cursed' ? 0xff3232 : 0x3296ff 
            });
            player.mesh = new THREE.Mesh(geometry, material);
            player.mesh.castShadow = true;
            player.mesh.receiveShadow = true;
            this.scene.scene.add(player.mesh);
        }
        
        player.mesh.position.copy(player.position);
        player.mesh.position.y += 1;
    }

    showBuyMenu() {
        document.getElementById('buy-menu-screen').classList.remove('hidden');
        
        // Populate buy menu
        const buyGrid = document.getElementById('buy-grid');
        buyGrid.innerHTML = '';
        
        for (let [id, weapon] of Object.entries(WEAPONS_DATA)) {
            const item = document.createElement('div');
            item.className = 'buy-item';
            item.innerHTML = `
                <div class="buy-item-name">${weapon.name}</div>
                <div class="buy-item-price">FREE</div>
            `;
            item.onclick = () => {
                if (gameState.localPlayer) {
                    gameState.localPlayer.currentWeapon = id;
                    gameState.localPlayer.weapons[id] = true;
                    console.log(`Equipped ${weapon.name}`);
                }
            };
            buyGrid.appendChild(item);
        }
    }

    showNotification(text) {
        const notif = document.getElementById('notification');
        notif.textContent = text;
        notif.classList.add('show');
        
        setTimeout(() => {
            notif.classList.remove('show');
        }, 2000);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// ==================== UI FUNCTIONS ====================
function showCharacterSelect() {
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('character-select').classList.remove('hidden');
    
    const grid = document.getElementById('character-grid');
    grid.innerHTML = '';
    
    for (let [id, char] of Object.entries(CHARACTERS_DATA)) {
        const card = document.createElement('div');
        card.className = 'character-card';
        card.innerHTML = `
            <div class="character-name">${char.name}</div>
            <div class="character-role">${char.role}</div>
            <div class="character-abilities">
                Q: ${char.abilities.Q.name}<br>
                E: ${char.abilities.E.name}<br>
                ULT: ${char.abilities.ULT.name}
            </div>
        `;
        card.onclick = () => {
            document.querySelectorAll('.character-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            gameState.selectedCharacter = id;
        };
        grid.appendChild(card);
    }
}

function confirmCharacter() {
    if (!gameState.selectedCharacter) {
        alert('Please select a character');
        return;
    }
    
    // Create local player
    const player = new Player(
        'player1',
        'Player',
        'cursed',
        gameState.selectedCharacter,
        true
    );
    
    gameState.localPlayer = player;
    gameState.players.set(player.id, player);
    
    // Create bot players for testing
    createBots();
    
    // Start match
    document.getElementById('character-select').classList.add('hidden');
    gameManager.startNewRound();
}

function createBots() {
    const botCharacters = ['yuji', 'megumi', 'nobara', 'suguru'];
    
    // Cursed team bots
    for (let i = 0; i < 4; i++) {
        const bot = new Player(
            `bot_cursed_${i}`,
            `Bot ${i + 1}`,
            'cursed',
            botCharacters[i % botCharacters.length]
        );
        gameState.players.set(bot.id, bot);
    }
    
    // Sorcerers team bots
    for (let i = 0; i < 5; i++) {
        const bot = new Player(
            `bot_sorcerers_${i}`,
            `Enemy ${i + 1}`,
            'sorcerers',
            botCharacters[i % botCharacters.length]
        );
        gameState.players.set(bot.id, bot);
    }
}

function showTraining() {
    alert('Training mode coming soon!');
}

function showSettings() {
    alert('Settings coming soon!');
}

// ==================== INITIALIZE ====================
let gameState;
let gameManager;

window.addEventListener('load', () => {
    gameState = new GameState();
    gameManager = new GameManager();
    gameManager.init();
});

// Handle window resize
window.addEventListener('resize', () => {
    if (gameManager.scene) {
        gameManager.scene.camera.aspect = window.innerWidth / window.innerHeight;
        gameManager.scene.camera.updateProjectionMatrix();
        gameManager.scene.renderer.setSize(window.innerWidth, window.innerHeight);
    }
});
