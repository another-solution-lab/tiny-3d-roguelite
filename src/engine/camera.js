import * as THREE from 'three';

export function createCameraController() {
  const camera = new THREE.PerspectiveCamera(
    44,
    window.innerWidth / window.innerHeight,
    0.5,
    180
  );

  const baseOffset = new THREE.Vector3(0, 22, 18);
  const currentLook = new THREE.Vector3(0, 0, 0);
  const targetLook = new THREE.Vector3(0, 0, 0);

  let trauma = 0;
  let orbitAngle = 0;

  function computeResponsiveOffset() {
    const aspect = window.innerWidth / window.innerHeight;
    // Pull camera back & widen FOV on mobile screens so threats remain super readable
    if (aspect < 0.85) {
      camera.fov = 54;
      camera.updateProjectionMatrix();
      baseOffset.set(0, 29, 23);
    } else if (aspect < 1.15) {
      camera.fov = 48;
      camera.updateProjectionMatrix();
      baseOffset.set(0, 25, 20);
    } else if (window.innerHeight <= 520) {
      camera.fov = 48;
      camera.updateProjectionMatrix();
      baseOffset.set(0, 24, 19.5);
    } else {
      camera.fov = 44;
      camera.updateProjectionMatrix();
      baseOffset.set(0, 22, 18);
    }
  }
  computeResponsiveOffset();

  return {
    camera,
    addTrauma(amount) {
      trauma = Math.min(1.0, trauma + amount);
    },
    updateTitleOrbit(dt) {
      orbitAngle += dt * 0.14;
      const r = 24;
      camera.position.set(Math.sin(orbitAngle) * r, 14, Math.cos(orbitAngle) * r);
      camera.lookAt(0, 1.5, 0);
    },
    updateFollow(dt, playerPos, aimWorldPos) {
      const leadX = (aimWorldPos.x - playerPos.x) * 0.15;
      const leadZ = (aimWorldPos.z - playerPos.z) * 0.15;
      const clampedLeadX = THREE.MathUtils.clamp(leadX, -4.5, 4.5);
      const clampedLeadZ = THREE.MathUtils.clamp(leadZ, -4.5, 4.5);

      targetLook.set(playerPos.x + clampedLeadX, 0.8, playerPos.z + clampedLeadZ);
      const lerpAlpha = 1 - Math.exp(-8.5 * dt);
      currentLook.lerp(targetLook, lerpAlpha);

      camera.position.copy(currentLook).add(baseOffset);

      if (trauma > 0) {
        const shake = trauma * trauma * 1.15;
        const t = performance.now() * 0.045;
        camera.position.x += Math.sin(t * 1.7) * shake;
        camera.position.y += Math.cos(t * 2.3) * shake * 0.65;
        camera.position.z += Math.sin(t * 1.3 + 1.1) * shake;
        trauma = Math.max(0, trauma - dt * 1.9);
      }

      camera.lookAt(currentLook);
    },
    resize(w, h) {
      camera.aspect = w / h;
      computeResponsiveOffset();
    },
  };
}
