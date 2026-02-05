# Happy Outpost MVP - Asset Requirements

Game assets needed for implementation.

## Graphics: Use Phaser Graphics (No PNG needed)

Using Phaser built-in graphics (colored rectangles/circles) for MVP:
- Player: Green rectangle (32x32)
- Enemy: Red rectangle (32x32)
- Turret: Gray square (40x40) with cannon
- Pet: Blue small square (24x24)
- Outpost: Gold circle (64x64) with radius indicator
- Projectiles: Small colored circles (6-10px)

## Audio: ZzFX (Procedural Sound Generation)

**ZzFX** - Tiny JS sound generator, no audio files needed.

### SFX to Implement (ZzFX)
- [x] `src/audio/shoot()` - Player/Turret/Pet shooting
- [x] `src/audio/enemyHit()` - Enemy taking damage
- [x] `src/audio/enemyDie()` - Enemy death
- [x] `src/audio/playerHit()` - Player taking damage
- [x] `src/audio/playerDie()` - Player death
- [x] `src/audio/respawn()` - Player respawn
- [x] `src/audio/turretPlace()` - Turret placement
- [x] `src/audio/waveComplete()` - Wave cleared
- [x] `src/audio/outpostActivate()` - Outpost activated
- [x] `src/audio/chunkClear()` - Chunk cleared (victory)

### Background Music (Optional)
- [ ] `src/audio/bgm()` - Simple ambient loop (ZzFXM or manual)

## Technical Requirements

| Asset Type | Format | Dimensions | Notes |
|------------|--------|------------|-------|
| Character sprites | PNG | 32x32 | Center origin |
| Placeable sprites | PNG | 40-64px | Center origin |
| Projectiles | PNG | 6-10px | Center origin |
| Background | PNG | 800x600 or tiled | Fills viewport |

## Placement Location

All assets should be placed in:
```
typescript/happy-outpost-client/assets/
├── sprites/
│   ├── player.png
│   ├── enemy.png
│   ├── turret_base.png
│   ├── turret_top.png
│   ├── pet.png
│   ├── outpost.png
│   ├── bullet_player.png
│   ├── bullet_turret.png
│   └── bullet_pet.png
├── ui/
│   ├── hp_bar_bg.png
│   └── hp_bar_fill.png
└── sounds/
    ├── shoot.wav
    ├── enemy_hit.wav
    ├── enemy_die.wav
    ├── player_hit.wav
    ├── player_die.wav
    ├── respawn.wav
    ├── turret_place.wav
    ├── wave_complete.wav
    ├── outpost_activate.wav
    └── chunk_clear.wav
```

## MVP Simplification Note

For initial testing, Phaser graphics (rectangles, circles) can be used instead of sprite images. The game will function without assets, just with colored shapes.
