/** Export the exact portfolio scene as triangle batches for the offline atlas plate.
 * Run with Node >=22.18 from the package directory after installing dependencies.
 */
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as THREE from 'three';
import { makeWorld } from '../../src/world.ts';

const scene = new THREE.Scene();
const world = makeWorld(scene);
const phase = Number(process.argv[3] ?? 3);
if (!Number.isInteger(phase) || phase < 0 || phase > 3) throw new Error("Phase must be 0, 1, 2 or 3.");
world.setPhase(phase);
world.tick(0, 1 / 60);
scene.updateMatrixWorld(true);

const batches = new Map();
const M = new THREE.Matrix4();
const I = new THREE.Matrix4();
const p = new THREE.Vector3();
const c = new THREE.Color();
const instanceTint = new THREE.Color();
const baseTint = new THREE.Color();
const round = x => Math.round(x * 10000) / 10000;

function addMesh(mesh, material, transform, tint, start, count) {
  if (!material || !material.visible || material.opacity < 0.08) return;
  const g = mesh.geometry;
  const position = g.getAttribute('position');
  const vertices = g.getAttribute('color');
  if (!position) return;
  const emission = material.emissive || new THREE.Color(0);
  const params = {
    glow: [emission.r, emission.g, emission.b].map(round),
    power: material.emissiveIntensity ?? 0,
    metal: material.metalness ?? 0.22,
    rough: material.roughness ?? 0.41,
    flat: !!material.isMeshBasicMaterial,
    opacity: material.opacity,
  };
  const key = JSON.stringify(params);
  if (!batches.has(key)) batches.set(key, {params, points:[], triangles:[], colors:[]});
  const batch = batches.get(key);
  const offset = batch.points.length / 3;
  const index = g.index;
  const vertexMap = new Map();
  const end = Math.min(start + count, index?.count ?? position.count);
  baseTint.copy(material.color || new THREE.Color(1,1,1)).multiply(tint);
  for (let i=start; i<end; i++) {
    const source = index ? index.getX(i) : i;
    if (!vertexMap.has(source)) {
      vertexMap.set(source, offset + vertexMap.size);
      p.fromBufferAttribute(position, source).applyMatrix4(transform);
      batch.points.push(round(p.x), round(-p.z), round(p.y));
      c.copy(baseTint);
      if (vertices && material.vertexColors) c.multiply(new THREE.Color().fromBufferAttribute(vertices,source));
      batch.colors.push(round(c.r), round(c.g), round(c.b));
    }
    batch.triangles.push(vertexMap.get(source));
  }
}

scene.traverseVisible(mesh => {
  if (!mesh.isMesh) return;
  const g = mesh.geometry;
  if (!g?.getAttribute('position')) return;
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const groups = Array.isArray(mesh.material) ? g.groups : [{materialIndex:0,start:0,count:Infinity}];
  for (let i=0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
    instanceTint.setRGB(1,1,1);
    if (mesh.isInstancedMesh) {
      mesh.getMatrixAt(i, I);
      M.multiplyMatrices(mesh.matrixWorld, I);
      if (mesh.instanceColor) mesh.getColorAt(i, instanceTint);
    } else M.copy(mesh.matrixWorld);
    if (Math.abs(M.determinant()) < 1e-9) continue;
    for (const group of groups) addMesh(mesh, materials[group.materialIndex], M, instanceTint, group.start, group.count);
  }
});

const result = [...batches.values()].filter(b => b.triangles.length >= 3);
const dest = process.argv[2] || join(tmpdir(),'saigo-city-mesh.json.gz');
writeFileSync(dest,gzipSync(JSON.stringify(result),{level:5}));
console.log('Wrote',dest,'with',result.length,'material groups and',
  result.reduce((n,b)=>n+b.triangles.length/3,0),'triangles.');
world.dispose();
