# /// script
# dependencies = [
#   "numpy==1.22.4",
#   "pygame-ce",
# ]
# ///
"""
Browser entry point for the original love.py animation.
The Love class, particle simulation and all visual effects are imported unchanged.
"""
import numpy
import pygame
import asyncio
import time

from love_core import Love, FPS, T_TOTAL, LOOP_PAUSE, LOOP

pygame.init()
pygame.display.set_caption("Для тебя")
screen = pygame.display.set_mode((720, 1280))
width, height = screen.get_size()
animation = Love(width, height, live=True)

async def main():
    elapsed = 0.0
    previous = time.perf_counter()

    while True:
        now = time.perf_counter()
        dt = min(max(now - previous, 0.0), 1.0 / 20.0)
        previous = now

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return
            if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                animation.reset()
                elapsed = 0.0

        elapsed += dt
        if elapsed > T_TOTAL + LOOP_PAUSE:
            if not LOOP:
                break
            animation.reset()
            elapsed = 0.0

        animation.render(screen, elapsed, dt)
        pygame.display.flip()

        # Yield to the browser's event loop on every frame.
        await asyncio.sleep(0)

    pygame.quit()

asyncio.run(main())
