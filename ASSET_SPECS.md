# SKYFURY Asset Specifications

This document specifies the exact filenames, dimensions, formats, and locations for all game assets that need to be provided.

## Directory Structure

```
public/
├── assets/
│   ├── images/
│   │   ├── birds/
│   │   │   ├── classic/
│   │   │   │   ├── bird_classic_1.png
│   │   │   │   ├── bird_classic_2.png
│   │   │   │   ├── bird_classic_3.png
│   │   │   │   ├── bird_classic_4.png
│   │   │   │   └── bird_classic_5.png
│   │   │   ├── premium/
│   │   │   │   ├── bird_premium_1.png
│   │   │   │   ├── bird_premium_2.png
│   │   │   │   ├── bird_premium_3.png
│   │   │   │   ├── bird_premium_4.png
│   │   │   │   └── bird_premium_5.png
│   │   │   └── legendary/
│   │   │       ├── bird_legendary_1.png
│   │   │       ├── bird_legendary_2.png
│   │   │       ├── bird_legendary_3.png
│   │   │       ├── bird_legendary_4.png
│   │   │       └── bird_legendary_5.png
│   │   ├── worlds/
│   │   │   ├── morning/
│   │   │   │   ├── bg_morning.png
│   │   │   │   ├── sky_morning.png
│   │   │   │   ├── sun_morning.png
│   │   │   │   ├── clouds_morning_1.png
│   │   │   │   ├── clouds_morning_2.png
│   │   │   │   ├── mountains_morning_far.png
│   │   │   │   ├── mountains_morning_near.png
│   │   │   │   ├── trees_morning_far.png
│   │   │   │   ├── trees_morning_near.png
│   │   │   │   └── ground_morning.png
│   │   │   ├── midnight/
│   │   │   │   ├── bg_midnight.png
│   │   │   │   ├── sky_midnight.png
│   │   │   │   ├── moon_midnight.png
│   │   │   │   ├── stars_midnight.png
│   │   │   │   ├── clouds_midnight_1.png
│   │   │   │   ├── clouds_midnight_2.png
│   │   │   │   ├── mountains_midnight_far.png
│   │   │   │   ├── mountains_midnight_near.png
│   │   │   │   ├── trees_midnight_far.png
│   │   │   │   ├── trees_midnight_near.png
│   │   │   │   └── ground_midnight.png
│   │   │   └── evening/
│   │   │       ├── bg_evening.png
│   │   │       ├── sky_evening.png
│   │   │       ├── sun_evening.png
│   │   │       ├── clouds_evening_1.png
│   │   │       ├── clouds_evening_2.png
│   │   │       ├── mountains_evening_far.png
│   │   │       ├── mountains_evening_near.png
│   │   │       ├── trees_evening_far.png
│   │   │       ├── trees_evening_near.png
│   │   │       └── ground_evening.png
│   │   ├── pipes/
│   │   │   ├── morning/
│   │   │   │   ├── pipe_morning_top.png
│   │   │   │   ├── pipe_morning_bottom.png
│   │   │   │   ├── pipe_morning_cap_top.png
│   │   │   │   └── pipe_morning_cap_bottom.png
│   │   │   ├── midnight/
│   │   │   │   ├── pipe_midnight_top.png
│   │   │   │   ├── pipe_midnight_bottom.png
│   │   │   │   ├── pipe_midnight_cap_top.png
│   │   │   │   └── pipe_midnight_cap_bottom.png
│   │   │   └── evening/
│   │   │       ├── pipe_evening_top.png
│   │   │       ├── pipe_evening_bottom.png
│   │   │       ├── pipe_evening_cap_top.png
│   │   │       └── pipe_evening_cap_bottom.png
│   │   ├── coins/
│   │   │   ├── coin_sprite.png (224x28, 8 frames horizontal)
│   │   │   └── coin_1.png ... coin_8.png (optional individual frames)
│   │   ├── ui/
│   │   │   ├── logo.png
│   │   │   ├── btn_play.png
│   │   │   ├── btn_pause.png
│   │   │   ├── btn_home.png
│   │   │   ├── btn_retry.png
│   │   │   ├── btn_settings.png
│   │   │   ├── icon_sound_on.png
│   │   │   ├── icon_sound_off.png
│   │   │   ├── icon_music_on.png
│   │   │   ├── icon_music_off.png
│   │   │   ├── icon_heart.png
│   │   │   ├── icon_heart_empty.png
│   │   │   ├── icon_coin.png
│   │   │   └── icon_star.png
│   │   └── environment/
│   │       └── (additional environment assets if needed)
│   └── audio/
│       ├── intro.mp3
│       ├── bgm.mp3
│       ├── sfx_pipe_cross.mp3
│       ├── sfx_coin_collect.mp3
│       ├── sfx_collision.mp3
│       ├── sfx_game_over.mp3
│       ├── sfx_button_click.mp3
│       └── sfx_flap.mp3
```

## Bird Sprites

### Classic Bird (Free)
- **Frames**: 5 (bird_classic_1.png through bird_classic_5.png)
- **Dimensions**: 48×36 pixels each
- **Format**: PNG with transparency
- **Animation**: Flying cycle (wings up → mid → down → mid → up)
- **Frame Duration**: 100-150ms each
- **Color Scheme**: Yellow/Orange (#FFD700, #FFA500)
- **Design**: Classic Flappy Bird style

### Premium Bird (300 coins)
- **Frames**: 5 (bird_premium_1.png through bird_premium_5.png)
- **Dimensions**: 48×36 pixels each
- **Format**: PNG with transparency
- **Animation**: Same cycle as classic
- **Color Scheme**: Blue/Turquoise/Purple (#40E0D0, #8A2BE2)
- **Design**: More detailed, glowing accents

### Legendary Bird (800 coins)
- **Frames**: 5 (bird_legendary_1.png through bird_legendary_5.png)
- **Dimensions**: 48×36 pixels each
- **Format**: PNG with transparency
- **Animation**: Same cycle as classic
- **Color Scheme**: White/Gold/Fiery Red (#FFD700, #FF4500)
- **Design**: Premium, legendary appearance with effects

## World Backgrounds

Each world has 10 layers (9 for morning/midnight, 9 for evening) for parallax scrolling.

### Morning World (Free)
- **bg_morning.png**: 800×600 - Full composite background (optional, layers preferred)
- **sky_morning.png**: 800×600 - Sky gradient (top layer)
- **sun_morning.png**: 120×120 - Sun with glow
- **clouds_morning_1.png**: 800×300 - Far clouds (slow parallax)
- **clouds_morning_2.png**: 800×300 - Near clouds (medium parallax)
- **mountains_morning_far.png**: 800×400 - Distant mountains
- **mountains_morning_near.png**: 800×400 - Near mountains
- **trees_morning_far.png**: 800×300 - Far vegetation
- **trees_morning_near.png**: 800×300 - Near vegetation
- **ground_morning.png**: 800×150 - Ground/grass (fast parallax, seamless horizontal)

**Color Palette**: Fresh blues/cyans (#87CEEB, #E0F6FF, #B0E0E6), green vegetation

### Midnight World (500 coins)
- **bg_midnight.png**: 800×600
- **sky_midnight.png**: 800×600 - Deep navy/indigo gradient
- **moon_midnight.png**: 100×100 - Moon with subtle glow
- **stars_midnight.png**: 800×600 - Star field (transparent background)
- **clouds_midnight_1.png**: 800×300 - Far night clouds
- **clouds_midnight_2.png**: 800×300 - Near night clouds
- **mountains_midnight_far.png**: 800×400 - Distant dark mountains
- **mountains_midnight_near.png**: 800×400 - Near dark mountains
- **trees_midnight_far.png**: 800×300 - Far dark trees
- **trees_midnight_near.png**: 800×300 - Near dark trees
- **ground_midnight.png**: 800×150 - Dark ground (seamless)

**Color Palette**: Deep navy/indigo (#0D1B2A, #1B2A4A, #2D3A5E), moonlit blues

### Evening World (800 coins)
- **bg_evening.png**: 800×600
- **sky_evening.png**: 800×600 - Sunset gradient (purple/violet/magenta/orange)
- **sun_evening.png**: 120×120 - Setting sun
- **clouds_evening_1.png**: 800×300 - Far sunset clouds
- **clouds_evening_2.png**: 800×300 - Near sunset clouds
- **mountains_evening_far.png**: 800×400 - Distant mountains in sunset light
- **mountains_evening_near.png**: 800×400 - Near mountains
- **trees_evening_far.png**: 800×300 - Far trees in warm light
- **trees_evening_near.png**: 800×300 - Near trees
- **ground_evening.png**: 800×150 - Warm ground (seamless)

**Color Palette**: Sunset colors (#FF6B35, #F7931E, #FFD700, #FF8C00), warm oranges/reds

## Pipes

Each world has 4 pipe assets (top, bottom, cap top, cap bottom).

### Morning Pipes (Green)
- **pipe_morning_top.png**: 72×600 - Top pipe body (glossy green)
- **pipe_morning_bottom.png**: 72×600 - Bottom pipe body (glossy green)
- **pipe_morning_cap_top.png**: 84×30 - Top pipe cap (wider, glossy)
- **pipe_morning_cap_bottom.png**: 84×30 - Bottom pipe cap (wider, glossy)

### Midnight Pipes (Blue/Purple)
- **pipe_midnight_top.png**: 72×600
- **pipe_midnight_bottom.png**: 72×600
- **pipe_midnight_cap_top.png**: 84×30
- **pipe_midnight_cap_bottom.png**: 84×30

### Evening Pipes (Orange/Magenta)
- **pipe_evening_top.png**: 72×600
- **pipe_evening_bottom.png**: 72×600
- **pipe_evening_cap_top.png**: 84×30
- **pipe_evening_cap_bottom.png**: 84×30

**Design Notes**:
- Pipes should have glossy/reflective appearance
- Cap pieces are wider (84px) than pipe body (72px)
- Vertical gradient from dark (edges) to light (center) for 3D effect
- Seamless vertical tiling for pipe bodies

## Coins

- **coin_sprite.png**: 224×28 pixels - Horizontal sprite sheet with 8 frames (28×28 each)
- **Alternative**: Individual frames coin_1.png through coin_8.png (28×28 each)
- **Format**: PNG with transparency
- **Animation**: Subtle rotation/shine effect (8 frames)
- **Color**: Gold (#FFD700, #FFA500, #B8860B)
- **Style**: Flat coin with shine highlight, no heavy rotation animation

## UI Assets

- **logo.png**: 300×150 - Game logo "SKYFURY" with tagline
- **btn_play.png**: 120×120 - Play button icon
- **btn_pause.png**: 120×120 - Pause button icon
- **btn_home.png**: 120×120 - Home button icon
- **btn_retry.png**: 120×120 - Retry button icon
- **btn_settings.png**: 120×120 - Settings button icon
- **icon_sound_on.png**: 48×48 - Speaker icon
- **icon_sound_off.png**: 48×48 - Speaker with slash
- **icon_music_on.png**: 48×48 - Music note icon
- **icon_music_off.png**: 48×48 - Music note with slash
- **icon_heart.png**: 48×48 - Filled heart (red)
- **icon_heart_empty.png**: 48×48 - Empty heart outline
- **icon_coin.png**: 48×48 - Coin icon
- **icon_star.png**: 48×48 - Star for collision effect

## Audio Assets

All audio in MP3 format, normalized to -3dB peak.

### Music
- **intro.mp3**: ~2 seconds - Short intro sting when game loads
- **bgm.mp3**: ~14 seconds - Seamless looping background music
  - Must loop perfectly (end matches start)
  - Low volume, atmospheric
  - Different mood per world (optional: separate BGM per world)

### Sound Effects
- **sfx_pipe_cross.mp3**: "TUDUN" sound - ~0.5s - When passing pipe
- **sfx_coin_collect.mp3**: ~0.3s - Coin collection chime
- **sfx_collision.mp3**: ~0.5s - Hit pipe/ground sound
- **sfx_game_over.mp3**: ~1s - Game over jingle
- **sfx_button_click.mp3**: ~0.1s - UI button press
- **sfx_flap.mp3**: ~0.1s - Wing flap sound (subtle)

## Asset Replacement Notes

1. **Drop-in Replacement**: Place files in the exact paths above. The game will automatically use them on next load.
2. **No Code Changes**: The asset registry uses the manifest in `src/config/gameConfig.js` - no code changes needed.
3. **Placeholders**: The game includes programmatic placeholders for all assets. Missing assets won't crash the game.
4. **Dimensions**: Stick to specified dimensions for best results. The engine scales assets but native resolution looks best.
5. **Transparency**: All image assets should use PNG with alpha channel.
6. **Optimization**: Compress PNGs with tools like `pngquant` or `oxipng` for smaller file sizes.
7. **Audio**: Use MP3 at 128kbps minimum. Ensure seamless looping for BGM.

## Testing Assets

To test assets during development:
1. Place files in the correct directories under `public/assets/`
2. Run `npm run dev`
3. The game will hot-reload and use new assets
4. Check browser console for any asset loading errors

## Production Build

For production:
1. Run `npm run build`
2. All assets in `public/` are copied to `dist/`
3. Service worker will cache all assets for offline play
4. Verify PWA installability with Lighthouse