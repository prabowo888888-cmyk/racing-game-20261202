[![make.fun](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![Rank](https://make.fun/badge/best-racing-game-20261202-2000/prabowo888888-cmyk/racing-game-20261202/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![Reward](https://make.fun/badge/best-racing-game-20261202-2000/prabowo888888-cmyk/racing-game-20261202/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)

# Ember Ridge Grand Prix

A top-down arcade racer that runs entirely from static files in your browser. Six cars line up on a ridge circuit carved through grass and sand, and the race is three laps of late braking, sideways drifts and a field that refuses to spread out.

## The circuit

Ember Ridge is a single loop with a personality of its own. A long start straight lets the pack bunch up before a tight hairpin punishes anyone who brakes too late. After the hairpin, a pair of S-curves rewards drivers who carry speed through them, and a climbing sweep brings everyone back onto the straight. Yellow chevrons painted on the asphalt mark every heavy braking zone, so the corners tell you where to slow down before they punish you for not doing it.

## The race

You drive the red Ember Comet from the back of a six-car grid. Five rivals share the track, each with its own colour, body shape, top speed and favourite racing line, so no two of them behave quite the same way. The rivals ease off when they pull too far ahead and dig deeper when they fall behind, which keeps the whole field within sight from the lights to the flag.

Drifting is part of the fun. Steer hard at speed and the rear steps out: you will see tyre smoke, skid marks on the asphalt and a DRIFT warning on the speedometer. Run wide onto the grass or sand and the car loses grip and pace until you get back on the black stuff. Scrape the edge of the road and sparks fly.

## How to play

Serve the `game/` folder with any static server and open `index.html` in a desktop browser. No install step, no network, no files beyond this repository.

| Key | Action |
| --- | --- |
| Up / W | Accelerate |
| Down / S | Brake |
| Left / Right or A / D | Steer |
| Space or click | Start the race, restart after the finish |
| P | Pause |

The race starts with three red lights and a green GO. The dashboard in the top-left corner shows your lap, your position out of six and the race clock. The speedometer in the top-right corner shows your speed in km/h and tells you whether you are gripping, drifting or off the track. A live minimap in the bottom-left corner shows the whole circuit and every car on it.

Cross the checkered line after three laps and the results table shows the full finishing order and every driver's time.

## Sound

Engine hum, skid noise and countdown beeps are all synthesised live with WebAudio. There are no audio files and nothing is downloaded while you play.

## Screenshots

The pictures in `screenshots/` are real renders of this game, taken in a desktop browser from the game's own screenshot scenes (`?shot=start`, `?shot=play`, `?shot=overtake`, `?shot=end`). Each scene replays the race from a fixed seed, so the same scene always produces the same frame.

## Structure

The source is split into small files that each do one job, under `game/src/`:

- `config.js` — tuning numbers, colours and the six cars
- `track.js` — the circuit shape, lap logic and braking zones
- `cars.js` — the grid, positions and lap counting
- `physics.js` — acceleration, braking, drifting and off-track grip
- `ai.js` — rival racing lines and rubber-banding
- `particles.js` — skid marks, smoke, sparks and speed lines
- `render.js` — the world, the track and the cars
- `hud.js` — lap counter, speedometer, minimap, lights and results
- `audio.js` — synthesised engine, skid and countdown sounds
- `input.js` — keyboard and mouse
- `race.js` — the race state machine
- `shots.js` — the deterministic screenshot scenes
- `main.js` — boot and the game loop

`main.ts` at the repository root hands the game in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Repository

This game lives in the `racing-game-20261202` repository, built for the make.fun bounty [Make the best racing game](https://make.fun/bounty/best-racing-game-20261202-2000). It is original work: the track, the cars, the names and the art were all made for this entry, and nothing in it copies another game.

## License

MIT — see [LICENSE](LICENSE).
