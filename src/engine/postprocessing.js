import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const ImpactChromaticShader = {
  uniforms: {
    tDiffuse: { value: null },
    uIntensity: { value: 0.0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uIntensity;
    varying vec2 vUv;
    void main() {
      if (uIntensity < 0.0005) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
      }
      vec2 dir = vUv - vec2(0.5);
      float dist = length(dir);
      vec2 offset = dir * uIntensity * dist;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      gl_FragColor = vec4(r, g, b, 1.0);
    }
  `,
};

export function createPostProcessing(renderer, scene, camera) {
  const width = window.innerWidth;
  const height = window.innerHeight;

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // Selective bloom tuned so wet reflections stay razor sharp while beams/eyes/sparks glow
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    0.72, // strength
    0.45, // radius
    0.85  // threshold
  );
  composer.addPass(bloomPass);

  const chromaticPass = new ShaderPass(ImpactChromaticShader);
  composer.addPass(chromaticPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  let impactIntensity = 0;

  return {
    composer,
    triggerImpact(amount = 0.014) {
      impactIntensity = Math.min(0.032, Math.max(impactIntensity, amount));
    },
    update(dt) {
      if (impactIntensity > 0) {
        impactIntensity = Math.max(0, impactIntensity - dt * 0.055);
      }
      chromaticPass.uniforms.uIntensity.value = impactIntensity;
    },
    resize(w, h) {
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
    },
  };
}
