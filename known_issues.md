# Counter-Stryke - Known Issues & Bug Tracking

## Priority Classification
- **P0**: Critical - Prevents core gameplay
- **P1**: High - Major feature broken or missing
- **P2**: Medium - Feature partially working or quality issue
- **P3**: Low - Minor polish or edge case

---

## P0 - Critical Issues

### None Currently
All core systems are functional for prototype demonstration.

---

## P1 - High Priority

### 1. Networking - No Real Multiplayer
**Status**: Framework Only  
**Description**: Game currently simulates authoritative logic locally. No WebSocket server implemented for real multiplayer synchronization.

**Impact**: 
- Cannot connect multiple real players
- No server authority validation
- Bots are present but don't move or shoot

**Reproduction**:
1. Start game
2. Only local player is controllable
3. Bots spawn but remain static

**Solution**:
- Implement WebSocket server (Socket.io recommended)
- Create state synchronization system (30-64 tick)
- Add client prediction and reconciliation
- Implement lag compensation

**Estimated Effort**: 40 hours

---

### 2. Ability Visual Effects - Incomplete
**Status**: Framework Present  
**Description**: Ability triggering works, cooldowns function, but visual telegraphs and particle effects are minimal.

**Impact**:
- Players can't see ability ranges clearly
- Missing feedback for enemy abilities
- Reduced tactical readability

**Reproduction**:
1. Press Q, E, or X to use abilities
2. Console logs confirm activation
3. No visible VFX appear

**Solution**:
- Implement particle system for each ability
- Create telegraphs (circles, cones, domes)
- Add screen effects for major abilities
- Implement sound cues

**Estimated Effort**: 20 hours

---

### 3. Bot AI - Static Bots
**Status**: Spawned But Inactive  
**Description**: Bot players are created and added to game state but have no AI behavior implemented.

**Impact**:
- Cannot test combat scenarios effectively
- No target practice available
- Match flow testing limited

**Reproduction**:
1. Start match after character select
2. 9 bots spawn (4 teammates, 5 enemies)
3. Bots don't move, shoot, or use abilities

**Solution**:
- Implement basic FSM (Finite State Machine) AI
- Add pathfinding (A* or nav mesh)
- Create combat decision tree
- Add ability usage logic

**Estimated Effort**: 30 hours

---

## P2 - Medium Priority

### 4. Audio System - Not Implemented
**Status**: Not Started  
**Description**: No audio system present. Web Audio API integration needed.

**Impact**:
- No weapon fire sounds
- No footstep audio for positioning
- Missing ability audio cues
- Reduced immersion

**Reproduction**:
- Any action in game produces no sound

**Solution**:
- Integrate Web Audio API
- Create audio manager class
- Add spatial audio for 3D positioning
- Implement dynamic mixing

**Estimated Effort**: 15 hours

---

### 5. Objective Planting - Incomplete
**Status**: Framework Ready  
**Description**: Planting and defusing logic structure exists but interaction system needs completion.

**Impact**:
- Can't actually plant Cursed Seal
- Win condition via objective untestable
- Round flow incomplete

**Reproduction**:
1. Enter action phase
2. Move to plant site
3. No way to initiate plant

**Solution**:
- Add plant trigger detection (proximity check)
- Implement hold-to-plant mechanic
- Create progress bar UI
- Add defuse interaction
- Implement interrupt on damage

**Estimated Effort**: 8 hours

---

### 6. Map Geometry - Basic Blocks
**Status**: Simplified  
**Description**: Current map uses primitive boxes. Full detailed geometry needed for production quality.

**Impact**:
- Limited tactical depth
- Poor visual quality
- Unclear callouts and positions

**Reproduction**:
- Load Dustway map
- Environment consists of basic boxes and planes

**Solution**:
- Create detailed 3D models for all structures
- Add proper cover objects
- Implement verticality features
- Add environmental details and props

**Estimated Effort**: 60 hours (per map)

---

### 7. Recoil Visual Kick - Simplified
**Status**: Basic Implementation  
**Description**: Recoil patterns are defined but camera kick could be more pronounced and smooth.

**Impact**:
- Weapons feel less impactful
- Spray control less intuitive
- Reduced weapon skill ceiling

**Reproduction**:
1. Hold left mouse to spray Phantom AR
2. Camera rotation updates but feels subtle

**Solution**:
- Amplify camera recoil displacement
- Add smooth recovery animation
- Implement per-weapon recoil feel
- Add screen shake on heavy weapons

**Estimated Effort**: 4 hours

---

### 8. Minimap Rendering - Empty Canvas
**Status**: UI Present, Not Functional  
**Description**: Minimap canvas element exists but no top-down rendering implemented.

**Impact**:
- No tactical overview
- Can't see teammate positions
- Reduced team coordination

**Reproduction**:
- Minimap visible in top-right
- Shows blank dark background

**Solution**:
- Render top-down view of map
- Show player positions as colored dots
- Add objective markers
- Update in real-time

**Estimated Effort**: 6 hours

---

### 9. Damage Falloff - Not Implemented
**Status**: Defined But Not Applied  
**Description**: Damage falloff ranges defined in weapons.csv but not calculated in hit detection.

**Impact**:
- All weapons deal full damage at any range
- Sniper rifles less distinctive
- Range balance issues

**Reproduction**:
1. Shoot enemy from 100m with pistol
2. Still deals 28 damage (should be ~15)

**Solution**:
- Calculate distance in hit detection
- Apply linear falloff formula
- Use weapon-specific ranges
- Display damage numbers with falloff indicator

**Estimated Effort**: 3 hours

---

### 10. Collision Detection - Y-Only Ground Check
**Status**: Simplified  
**Description**: Only vertical position checked for ground. No wall collision or complex geometry interaction.

**Impact**:
- Can walk through walls
- Can't climb stairs properly
- Teleport ability doesn't check obstacles

**Reproduction**:
1. Walk into wall geometry
2. Player passes through

**Solution**:
- Implement proper collision detection
- Add bounding box checks
- Integrate physics engine (Rapier/Cannon.js)
- Add wall sliding behavior

**Estimated Effort**: 12 hours

---

## P3 - Low Priority

### 11. First-Person Arms - Not Visible
**Status**: Not Implemented  
**Description**: No first-person arm model visible when holding weapon.

**Impact**:
- Reduced immersion
- Weapon positioning unclear
- Animation missing

**Reproduction**:
- Play game
- No arms visible in first person view

**Solution**:
- Create first-person arm mesh
- Attach to camera with slight offset
- Add weapon holding animations
- Implement viewmodel bobbing

**Estimated Effort**: 10 hours

---

### 12. Grenade System - Not Implemented
**Status**: Specified But Not Built  
**Description**: Frag, smoke, flash, molotov grenades defined but throwing system doesn't exist.

**Impact**:
- Missing tactical options
- Utility gameplay incomplete
- Economy system can't be tested

**Reproduction**:
- No way to equip or throw grenades

**Solution**:
- Add grenade inventory slots
- Implement throw arc trajectory
- Create explosion effects
- Add area-of-effect damage

**Estimated Effort**: 15 hours

---

### 13. Buy Menu Economy - All Items Free
**Status**: Placeholder  
**Description**: Buy menu shows items but no credit system implemented.

**Impact**:
- No economic decisions
- Missing strategic layer
- Can't test eco rounds

**Reproduction**:
1. Enter buy phase
2. All items marked "FREE"
3. Can equip anything without cost

**Solution**:
- Implement credit tracking
- Add kill/round rewards
- Display player economy
- Add purchase validation

**Estimated Effort**: 6 hours

---

### 14. Spectator Mode - Missing
**Status**: Not Implemented  
**Description**: Dead players have no spectator camera to watch teammates.

**Impact**:
- Dead players see nothing
- Can't learn from teammates
- Reduced engagement when eliminated

**Reproduction**:
1. Get eliminated
2. Screen remains on dead player position

**Solution**:
- Add free camera mode
- Enable cycling through teammates
- Show spectator UI
- Add death recap

**Estimated Effort**: 8 hours

---

### 15. Admin Pepe Visual - No Model
**Status**: Flag-Based Only  
**Description**: Admin system works but no special frog model with crown and aura.

**Impact**:
- Can't visually identify admin
- Missing distinctive appearance
- Audit works but visual missing

**Reproduction**:
1. Unlock admin mode in console
2. No visual change to player

**Solution**:
- Create frog character model
- Add floating crown mesh
- Implement green glow shader
- Add [ADMIN] floating nametag

**Estimated Effort**: 12 hours

---

### 16. Round End Screen - Minimal
**Status**: Basic Notification  
**Description**: Round end shows simple notification, no detailed stats or MVP.

**Impact**:
- No performance feedback
- Missing engagement opportunity
- Can't see round summary

**Reproduction**:
1. Complete round
2. Shows "CURSED WINS" for 6 seconds
3. No additional information

**Solution**:
- Create end-of-round scoreboard
- Show damage dealt, kills, assists
- Add MVP calculation
- Display ability usage stats

**Estimated Effort**: 10 hours

---

### 17. Loading Screen - Static
**Status**: Spinner Only  
**Description**: Loading screen shows spinner but no progress bar or asset loading feedback.

**Impact**:
- User doesn't know load progress
- Appears frozen on slow connections
- No loading tips displayed

**Reproduction**:
- Refresh page
- See spinner for 2 seconds
- No other information

**Solution**:
- Add progress bar
- Show loading tips
- Display asset count
- Add percentage indicator

**Estimated Effort**: 3 hours

---

### 18. Settings Menu - Placeholder
**Status**: Button Only  
**Description**: Settings button shows alert, no actual settings interface.

**Impact**:
- Can't adjust graphics quality
- No sensitivity settings
- Can't rebind keys

**Reproduction**:
1. Click "SETTINGS"
2. Alert: "Settings coming soon!"

**Solution**:
- Create settings panel
- Add graphics options
- Add control rebinding
- Add audio volume sliders

**Estimated Effort**: 12 hours

---

### 19. Training Mode - Not Implemented
**Status**: Button Only  
**Description**: Training mode button exists but no training map or mechanics.

**Impact**:
- Can't practice aim
- Can't test abilities safely
- New players have no tutorial

**Reproduction**:
1. Click "TRAINING"
2. Alert: "Training mode coming soon!"

**Solution**:
- Build training grounds map
- Add shooting range targets
- Create ability practice zones
- Add tutorial objectives

**Estimated Effort**: 20 hours

---

### 20. Crosshair Customization - Static
**Status**: Fixed Design  
**Description**: Crosshair is static four-line design, no customization or dynamic spread.

**Impact**:
- Can't personalize crosshair
- Spread not visually indicated
- Style preference not supported

**Reproduction**:
- Crosshair always looks the same

**Solution**:
- Add crosshair settings (size, color, style)
- Implement dynamic spread indicator
- Save preferences to localStorage
- Add crosshair presets

**Estimated Effort**: 5 hours

---

## Fixed Issues

### None Yet
This is the initial release of the prototype.

---

## Feature Requests

### 1. Kill Cam System
**Description**: Replay last few seconds from killer's perspective  
**Estimated Effort**: 25 hours

### 2. Cosmetic System
**Description**: Character skins, weapon skins, sprays  
**Estimated Effort**: 40 hours

### 3. Leaderboards & Stats
**Description**: Track player statistics, global rankings  
**Estimated Effort**: 30 hours

### 4. Voice Chat Integration
**Description**: Built-in team voice communication  
**Estimated Effort**: 20 hours

### 5. Replay System
**Description**: Record and playback entire matches  
**Estimated Effort**: 50 hours

---

## Testing Notes

### Test Environment
- Browser: Chrome 120+
- OS: Windows 10/11
- GPU: NVIDIA GTX 1060 or equivalent
- RAM: 8GB minimum
- Display: 1920×1080

### Performance Benchmarks
- FPS: 55-60 (target: 40+) ✓
- Load Time: 2-3 seconds ✓
- Memory: 250MB stable ✓
- Network: N/A (local only)

### Regression Testing Needed
When implementing fixes, retest:
1. Round flow (buy → action → end)
2. Combat (fire, damage, kills)
3. Movement (all stances)
4. Abilities (Q, E, ULT)
5. UI updates (health, ammo, timers)

---

## Bug Reporting Template

```
### Bug Title
**Priority**: P0/P1/P2/P3
**Status**: New/In Progress/Fixed
**Description**: Clear description of the issue

**Impact**: How it affects gameplay

**Reproduction Steps**:
1. Step one
2. Step two
3. Expected vs actual result

**Solution**: Proposed fix

**Estimated Effort**: Hours needed
```

---

## Contribution Guidelines

If extending this prototype:
1. Test thoroughly before committing
2. Update this document with new issues
3. Mark issues as "Fixed" with version number
4. Add reproduction steps for all bugs
5. Prioritize based on gameplay impact

---

**Document Version**: 1.0.0  
**Last Updated**: 2026-02-24  
**Total Known Issues**: 20 (0 Critical, 3 High, 7 Medium, 10 Low)
