# Drone Show Sim

Milestone 2 includes nine formations of 1,000 lights above a procedural waterfront.
Serve this directory with any static server, for example
`python3 -m http.server 8000`, and visit http://localhost:8000.
A WebGL 2 browser and network access to jsDelivr are required. No build step.

Select a thumbnail, press 1–9, or use the left and right arrow keys to change formations.
Selections start a 3.6-second flight, resuming animation if paused. You can
change direction mid-flight. Swipe the picker horizontally on narrow screens.

Drag to orbit and scroll or pinch to zoom. Space toggles animation,
R resets the camera, H hides or restores controls, and F toggles fullscreen.
Click or tap the scene to restore hidden controls.

The ripples sample the scene in screen space. At elevated camera angles
the drones render separately to keep the water from obscuring the formation,
so the drone reflection is visible from low viewpoints only.
