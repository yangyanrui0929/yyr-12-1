import type { Vector2, Barrier } from '@shared/types.js';

export interface PhysicsConfig {
  gravity: number;
  friction: number;
  maxSpeed: number;
  ballRadius: number;
  grooveAttraction: number;
  timeStep: number;
}

export const defaultPhysicsConfig: PhysicsConfig = {
  gravity: 15,
  friction: 0.98,
  maxSpeed: 8,
  ballRadius: 0.3,
  grooveAttraction: 2,
  timeStep: 0.016,
};

export interface PhysicsState {
  position: Vector2;
  velocity: Vector2;
}

function getHeightAt(
  heightMap: number[][],
  gridWidth: number,
  gridHeight: number,
  x: number,
  y: number
): number {
  if (x < 0 || x >= gridWidth - 1 || y < 0 || y >= gridHeight - 1) {
    return 0;
  }

  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, gridWidth - 1);
  const y1 = Math.min(y0 + 1, gridHeight - 1);

  const fx = x - x0;
  const fy = y - y0;

  const h00 = heightMap[y0]?.[x0] ?? 5;
  const h10 = heightMap[y0]?.[x1] ?? 5;
  const h01 = heightMap[y1]?.[x0] ?? 5;
  const h11 = heightMap[y1]?.[x1] ?? 5;

  const hTop = h00 * (1 - fx) + h10 * fx;
  const hBottom = h01 * (1 - fx) + h11 * fx;

  return hTop * (1 - fy) + hBottom * fy;
}

function getGradientAt(
  heightMap: number[][],
  gridWidth: number,
  gridHeight: number,
  x: number,
  y: number
): Vector2 {
  const eps = 0.01;
  const hX = getHeightAt(heightMap, gridWidth, gridHeight, x + eps, y);
  const hXNeg = getHeightAt(heightMap, gridWidth, gridHeight, x - eps, y);
  const hY = getHeightAt(heightMap, gridWidth, gridHeight, x, y + eps);
  const hYNeg = getHeightAt(heightMap, gridWidth, gridHeight, x, y - eps);

  return {
    x: (hX - hXNeg) / (2 * eps),
    y: (hY - hYNeg) / (2 * eps),
  };
}

function isInGroove(
  grooves: Vector2[],
  x: number,
  y: number,
  radius: number
): boolean {
  return grooves.some(
    (g) => Math.abs(g.x + 0.5 - x) < radius + 0.4 && Math.abs(g.y + 0.5 - y) < radius + 0.4
  );
}

function getGrooveDirection(
  grooves: Vector2[],
  x: number,
  y: number
): Vector2 | null {
  const nearbyGrooves = grooves.filter(
    (g) => Math.abs(g.x + 0.5 - x) < 1.5 && Math.abs(g.y + 0.5 - y) < 1.5
  );

  if (nearbyGrooves.length < 2) return null;

  let dirX = 0;
  let dirY = 0;
  let count = 0;

  for (let i = 0; i < nearbyGrooves.length; i++) {
    for (let j = i + 1; j < nearbyGrooves.length; j++) {
      const g1 = nearbyGrooves[i];
      const g2 = nearbyGrooves[j];
      const dx = g2.x - g1.x;
      const dy = g2.y - g1.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0.5 && dist < 2) {
        dirX += dx / dist;
        dirY += dy / dist;
        count++;
      }
    }
  }

  if (count === 0) return null;

  const len = Math.sqrt(dirX * dirX + dirY * dirY);
  if (len === 0) return null;

  return { x: dirX / len, y: dirY / len };
}

function checkBarrierCollision(
  position: Vector2,
  velocity: Vector2,
  barriers: Barrier[],
  ballRadius: number
): { collided: boolean; newVelocity: Vector2 } {
  let newVel = { ...velocity };
  let collided = false;

  for (const barrier of barriers) {
    const bx = barrier.position.x + 0.5;
    const by = barrier.position.y + 0.5;
    const halfLen = barrier.length / 2;

    if (barrier.direction === 'horizontal') {
      if (
        Math.abs(position.y - by) < ballRadius + 0.1 &&
        position.x > bx - halfLen &&
        position.x < bx + halfLen
      ) {
        if (Math.abs(velocity.y) > 0.1) {
          newVel.y = -velocity.y * 0.5;
          collided = true;
        }
      }
    } else {
      if (
        Math.abs(position.x - bx) < ballRadius + 0.1 &&
        position.y > by - halfLen &&
        position.y < by + halfLen
      ) {
        if (Math.abs(velocity.x) > 0.1) {
          newVel.x = -velocity.x * 0.5;
          collided = true;
        }
      }
    }
  }

  return { collided, newVelocity: newVel };
}

function checkTargetReached(
  position: Vector2,
  targetPos: Vector2,
  targetRadius: number
): boolean {
  const dx = position.x - (targetPos.x + 0.5);
  const dy = position.y - (targetPos.y + 0.5);
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist < targetRadius;
}

export function stepPhysics(
  state: PhysicsState,
  heightMap: number[][],
  gridWidth: number,
  gridHeight: number,
  grooves: Vector2[],
  barriers: Barrier[],
  config: PhysicsConfig = defaultPhysicsConfig
): { state: PhysicsState; reachedTarget: boolean; isOutOfBounds: boolean } {
  const { position, velocity } = state;
  const { gravity, friction, maxSpeed, ballRadius, grooveAttraction, timeStep } = config;

  const gradient = getGradientAt(heightMap, gridWidth, gridHeight, position.x, position.y);

  let accelX = -gradient.x * gravity;
  let accelY = -gradient.y * gravity;

  if (isInGroove(grooves, position.x, position.y, ballRadius)) {
    const grooveDir = getGrooveDirection(grooves, position.x, position.y);
    if (grooveDir) {
      const velAlongGroove = velocity.x * grooveDir.x + velocity.y * grooveDir.y;
      const accelAlongGroove = accelX * grooveDir.x + accelY * grooveDir.y;

      accelX = accelAlongGroove * grooveDir.x * grooveAttraction;
      accelY = accelAlongGroove * grooveDir.y * grooveAttraction;

      if (Math.abs(velAlongGroove) < 0.1 && (accelAlongGroove === 0)) {
        accelX += gradient.x * gravity * 0.1;
        accelY += gradient.y * gravity * 0.1;
      }
    }
  }

  let newVelX = velocity.x + accelX * timeStep;
  let newVelY = velocity.y + accelY * timeStep;

  newVelX *= friction;
  newVelY *= friction;

  const speed = Math.sqrt(newVelX * newVelX + newVelY * newVelY);
  if (speed > maxSpeed) {
    newVelX = (newVelX / speed) * maxSpeed;
    newVelY = (newVelY / speed) * maxSpeed;
  }

  let newPosX = position.x + newVelX * timeStep;
  let newPosY = position.y + newVelY * timeStep;

  let newVelocity = { x: newVelX, y: newVelY };

  const collision = checkBarrierCollision(
    { x: newPosX, y: newPosY },
    newVelocity,
    barriers,
    ballRadius
  );
  if (collision.collided) {
    newVelocity = collision.newVelocity;
    newPosX = position.x + newVelocity.x * timeStep;
    newPosY = position.y + newVelocity.y * timeStep;
  }

  newPosX = Math.max(ballRadius, Math.min(gridWidth - 1 - ballRadius, newPosX));
  newPosY = Math.max(ballRadius, Math.min(gridHeight - 1 - ballRadius, newPosY));

  const isOutOfBounds =
    newPosX <= ballRadius ||
    newPosX >= gridWidth - 1 - ballRadius ||
    newPosY <= ballRadius ||
    newPosY >= gridHeight - 1 - ballRadius;

  if (isOutOfBounds) {
    if (newPosX <= ballRadius || newPosX >= gridWidth - 1 - ballRadius) {
      newVelocity.x *= -0.3;
    }
    if (newPosY <= ballRadius || newPosY >= gridHeight - 1 - ballRadius) {
      newVelocity.y *= -0.3;
    }
  }

  return {
    state: {
      position: { x: newPosX, y: newPosY },
      velocity: newVelocity,
    },
    reachedTarget: false,
    isOutOfBounds,
  };
}

export function checkGoal(
  position: Vector2,
  targetHole: { position: Vector2; radius: number },
  velocity: Vector2,
  minSpeed: number = 0.5
): boolean {
  const reached = checkTargetReached(position, targetHole.position, targetHole.radius);
  const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
  return reached && speed < minSpeed * 3;
}

export function isSimulationStopped(velocity: Vector2, threshold: number = 0.05): boolean {
  const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
  return speed < threshold;
}
