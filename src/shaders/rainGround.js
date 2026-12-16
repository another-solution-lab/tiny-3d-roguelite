import * as THREE from 'three';

/**
 * Multi-zone procedural PBR dock floor shader:
 * Zone 0: Rain-slicked wet asphalt dockyard with concentric raindrop ripples
 * Zone 1: Deep-sea electromagnetic reactor alloy grid with pulsing cyan conduits
 * Zone 2: Molten heavy-forge drydock with glowing volcanic lava fissures
 */
export function createRainGroundMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uZone: { value: 0 },
  };

  const material = new THREE.MeshStandardMaterial({
    color: 0x161d26,
    roughness: 0.72,
    metalness: 0.15,
    envMapIntensity: 1.25,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uZone = uniforms.uZone;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWorldPos;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 wpGround = modelMatrix * vec4(transformed, 1.0);
        vWorldPos = wpGround.xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uZone;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        vec2 hash22(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.xx + p3.yz) * p3.zy);
        }

        float vNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbmPuddle(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 4; i++) {
            v += a * vNoise(p);
            p = rot * p * 2.05;
            a *= 0.5;
          }
          return v;
        }

        vec2 computeRainRipples(vec2 uv, float t) {
          vec2 totalGrad = vec2(0.0);
          for (int layer = 0; layer < 2; layer++) {
            float scale = layer == 0 ? 1.35 : 2.3;
            vec2 p = uv * scale;
            vec2 cell = floor(p);
            vec2 f = fract(p);
            for (int j = -1; j <= 1; j++) {
              for (int i = -1; i <= 1; i++) {
                vec2 neighbor = vec2(float(i), float(j));
                vec2 id = cell + neighbor;
                vec2 rnd = hash22(id + float(layer) * 19.3);
                float life = fract(t * (1.2 + rnd.x * 0.6) + rnd.y);
                vec2 center = neighbor + 0.15 + 0.7 * rnd - f;
                float dist = length(center);
                float maxR = 0.48 * life;
                float ringMask = smoothstep(0.0, 0.04, dist) * (1.0 - smoothstep(maxR - 0.09, maxR + 0.02, dist));
                float wave = sin((dist - maxR) * 46.0) * ringMask * (1.0 - life);
                if (dist > 0.001) {
                  totalGrad += normalize(center) * wave;
                }
              }
            }
          }
          return totalGrad;
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec2 wp = vWorldPos.xz;
        float edgeDist = max(abs(wp.x), abs(wp.y));
        float hazardZone = smoothstep(37.2, 37.6, edgeDist) * (1.0 - smoothstep(39.4, 39.8, edgeDist));
        float stripe = step(0.5, fract((wp.x + wp.y) * 0.45));
        vec3 hazardCol = mix(vec3(0.04, 0.05, 0.06), vec3(0.75, 0.42, 0.02), stripe);

        if (uZone < 0.5) {
          // ZONE 0: Rainy Asphalt Port
          float puddleNoise = fbmPuddle(wp * 0.11 + vec2(3.1, 7.4));
          float puddleMask = smoothstep(0.47, 0.60, puddleNoise);
          vec2 slab = abs(fract(wp * 0.16667) - 0.5);
          float seam = 1.0 - smoothstep(0.475, 0.495, max(slab.x, slab.y));
          float grain = vNoise(wp * 3.8) * 0.16;
          vec3 baseAsphalt = vec3(0.11, 0.145, 0.19) * (0.90 + grain) * (0.76 + 0.24 * seam);
          baseAsphalt = mix(baseAsphalt, hazardCol, hazardZone * 0.85);
          diffuseColor.rgb = mix(baseAsphalt, baseAsphalt * 0.45, puddleMask);
        } else if (uZone < 1.5) {
          // ZONE 1: Electromagnetic Reactor Alloy Platform
          vec2 grid = abs(fract(wp * 0.25) - 0.5);
          float panel = smoothstep(0.45, 0.49, max(grid.x, grid.y));
          vec3 steel = vec3(0.06, 0.095, 0.145) * (0.9 + vNoise(wp * 4.5) * 0.15);
          steel = mix(steel, vec3(0.03, 0.15, 0.25), panel);
          steel = mix(steel, hazardCol, hazardZone * 0.85);
          diffuseColor.rgb = steel;
        } else {
          // ZONE 2: Molten Forge Drydock
          float crackNoise = abs(fbmPuddle(wp * 0.22 + vec2(1.7, 5.2)) - 0.5);
          float crack = 1.0 - smoothstep(0.015, 0.055, crackNoise);
          vec3 scorched = vec3(0.08, 0.055, 0.05) * (0.85 + vNoise(wp * 5.0) * 0.2);
          scorched = mix(scorched, vec3(0.35, 0.08, 0.02), crack);
          scorched = mix(scorched, hazardCol, hazardZone * 0.85);
          diffuseColor.rgb = scorched;
        }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        if (uZone > 0.5 && uZone < 1.5) {
          vec2 gridE = abs(fract(vWorldPos.xz * 0.125) - 0.5);
          float conduit = 1.0 - smoothstep(0.0, 0.022, min(gridE.x, gridE.y));
          float pulse = 0.45 + 0.55 * sin(uTime * 3.0 + length(vWorldPos.xz) * 0.25);
          totalEmissiveRadiance += vec3(0.0, 0.65, 1.1) * conduit * pulse * 0.65;
        } else if (uZone >= 1.5) {
          float crackE = abs(fbmPuddle(vWorldPos.xz * 0.22 + vec2(1.7, 5.2)) - 0.5);
          float lava = 1.0 - smoothstep(0.008, 0.042, crackE);
          float glowPulse = 0.7 + 0.3 * sin(uTime * 4.0 + vWorldPos.x * 0.5);
          totalEmissiveRadiance += vec3(1.8, 0.42, 0.05) * lava * glowPulse;
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        if (uZone < 0.5) {
          float pRoughNoise = fbmPuddle(vWorldPos.xz * 0.11 + vec2(3.1, 7.4));
          float pRoughMask = smoothstep(0.47, 0.60, pRoughNoise);
          roughnessFactor = mix(0.76, 0.05, pRoughMask);
        } else if (uZone < 1.5) {
          roughnessFactor = 0.28;
        } else {
          roughnessFactor = 0.65;
        }`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        if (uZone < 0.5) {
          float pMetalNoise = fbmPuddle(vWorldPos.xz * 0.11 + vec2(3.1, 7.4));
          float pMetalMask = smoothstep(0.47, 0.60, pMetalNoise);
          metalnessFactor = mix(0.10, 0.55, pMetalMask);
        } else if (uZone < 1.5) {
          metalnessFactor = 0.72;
        } else {
          metalnessFactor = 0.25;
        }`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        if (uZone < 0.5) {
          float pNormNoise = fbmPuddle(vWorldPos.xz * 0.11 + vec2(3.1, 7.4));
          float pNormMask = smoothstep(0.47, 0.60, pNormNoise);
          if (pNormMask > 0.02) {
            vec2 rippleGrad = computeRainRipples(vWorldPos.xz, uTime);
            vec3 worldPerturb = vec3(rippleGrad.x, 0.0, rippleGrad.y) * pNormMask * 0.42;
            vec3 viewPerturb = (viewMatrix * vec4(worldPerturb, 0.0)).xyz;
            normal = normalize(normal + viewPerturb);
          }
        }`
      );
  };

  return { material, uniforms };
}
