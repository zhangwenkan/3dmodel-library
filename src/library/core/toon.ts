import * as THREE from "three";

/** Stepped luminance ramp → banded toon lighting. */
export function gradientMap(steps: number | number[]): THREE.DataTexture {
  const stops = Array.isArray(steps)
    ? steps
    : Array.from({ length: steps }, (_, i) =>
        Math.round(60 + (255 - 60) * (i / (steps - 1))),
      );
  const data = new Uint8Array(stops);
  const tex = new THREE.DataTexture(data, stops.length, 1, THREE.RedFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export const GRADIENTS = {
  g3: gradientMap([118, 206, 255]),
  g4: gradientMap([120, 182, 228, 255]),
};

function outlineMaterial(thickness: number, color = "#3a2417") {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uThickness: { value: thickness },
        uColor: { value: new THREE.Color(color) },
      },
    ]),
    vertexShader: /* glsl */ `
      uniform float uThickness;
      #include <fog_pars_vertex>
      void main() {
        vec3 p = position + normal * uThickness;
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      #include <fog_pars_fragment>
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
        #include <fog_fragment>
      }`,
    side: THREE.BackSide,
  });
}

/** Parent + inverted-hull outline shell sharing the same local transform. */
export function outlined(
  parent: THREE.Object3D,
  mesh: THREE.Mesh,
  thickness = 0.05,
  color?: string,
) {
  parent.add(mesh);
  const shell = new THREE.Mesh(mesh.geometry, outlineMaterial(thickness, color));
  shell.position.copy(mesh.position);
  shell.quaternion.copy(mesh.quaternion);
  shell.scale.copy(mesh.scale);
  shell.renderOrder = (mesh.renderOrder ?? 0) - 1;
  parent.add(shell);
  return mesh;
}

export function toonMat(color: string | number, steps: "g3" | "g4" = "g3") {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: GRADIENTS[steps],
  });
}
