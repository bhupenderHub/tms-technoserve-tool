import {
  Box3, DataTexture, EdgesGeometry, LineBasicMaterial, LineSegments, MathUtils, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Object3D, RepeatWrapping, RGBAFormat, Vector3,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { productIsVisible, verticalTravel, type AssemblyPose } from "./assembly";
import { modelUrl, mouldParts, surfaceFinishes, type Finish, type PartId, type ViewMode } from "./config";

function brushedNormal() {
  const width = 128;
  const height = 16;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      data[offset] = 128 + Math.round(10 * Math.sin(x * 1.83 + y * .27));
      data[offset + 1] = 128 + Math.round(3 * Math.cos(y * 1.57));
      data[offset + 2] = 254;
      data[offset + 3] = 255;
    }
  }
  const texture = new DataTexture(data, width, height, RGBAFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(8, 4);
  texture.needsUpdate = true;
  return texture;
}

function disposeSource(root: Object3D) {
  const geometries = new Set<Mesh["geometry"]>();
  const materials = new Set<MeshStandardMaterial>();
  root.traverse(object => {
    if (!(object instanceof Mesh)) return;
    geometries.add(object.geometry);
    for (const material of [object.material].flat()) materials.add(material);
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

export async function loadMould(signal: AbortSignal) {
  const response = await fetch(modelUrl, { signal, cache: "no-cache" });
  if (!response.ok) throw new Error(`Model download failed (${response.status})`);
  const bytes = await response.arrayBuffer();
  signal.throwIfAborted();
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(bytes, "");
  if (signal.aborted) {
    disposeSource(scene);
    signal.throwIfAborted();
  }
  try {
    return prepareMould(scene);
  } catch (error) {
    disposeSource(scene);
    throw error;
  }
}

function prepareMould(scene: Object3D) {
  scene.updateMatrixWorld(true);
  const groups = mouldParts.map(part => {
    const node = scene.getObjectByName(part.id);
    if (!node) throw new Error(`The model is missing ${part.id}`);
    const meshes: { mesh: Mesh; original: Mesh["material"]; edges?: LineSegments }[] = [];
    node.traverse(object => {
      if (object instanceof Mesh) meshes.push({ mesh: object, original: object.material });
    });
    const centre = new Box3().setFromObject(node).getCenter(new Vector3());
    node.userData.partId = part.id;
    return { part, node, base: node.position.clone(), centre, meshes };
  });

  const edge = new LineBasicMaterial({ color: "#90bcd1", transparent: true, opacity: .73 });
  const accentEdge = new LineBasicMaterial({ color: "#ffac75" });
  const blueprint = new MeshBasicMaterial({ color: "#152b3c", polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const materialBase = new Map<MeshStandardMaterial, number>();
  const normal = brushedNormal();

  for (const { meshes } of groups) {
    for (const { original } of meshes) {
      for (const material of [original].flat()) {
        if (!(material instanceof MeshStandardMaterial)) continue;
        materialBase.set(material, material.roughness);
        if (material.name === "Brushed tool steel") {
          material.normalMap = normal;
          material.normalScale.set(.23, .12);
          material.needsUpdate = true;
        }
      }
    }
  }

  function setAppearance(mode: ViewMode, finish: Finish, selection: PartId | null) {
    const roughness = surfaceFinishes.find(item => item.id === finish)?.roughness ?? 0;
    materialBase.forEach((base, material) => {
      if (material.metalness > .45) material.roughness = MathUtils.clamp(base + roughness, .19, .65);
    });

    for (const { part, meshes } of groups) {
      const selected = part.id === selection;
      const linework = mode === "blueprint" && !part.product;
      for (const entry of meshes) {
        const { mesh, original } = entry;
        mesh.material = linework ? blueprint : original;
        if (!entry.edges && (linework || selected)) {
          entry.edges = new LineSegments(new EdgesGeometry(mesh.geometry, 28), edge);
          entry.edges.raycast = () => {};
          mesh.add(entry.edges);
        }
        if (entry.edges) {
          entry.edges.visible = linework || selected;
          entry.edges.material = selected ? accentEdge : edge;
        }
      }
    }
  }

  function dispose() {
    for (const { meshes } of groups) {
      for (const { mesh, original, edges } of meshes) {
        mesh.material = original;
        if (edges) {
          mesh.remove(edges);
          edges.geometry.dispose();
        }
      }
    }
    normal.dispose();
    edge.dispose();
    accentEdge.dispose();
    blueprint.dispose();
    disposeSource(scene);
  }

  function applyPose(pose: AssemblyPose) {
    for (const { part, node, base } of groups) {
      node.position.set(base.x + (part.product ? pose.reveal * 3.05 : 0), base.y + verticalTravel(part, pose), base.z);
      if (part.product) node.visible = productIsVisible(pose);
    }
  }

  return { scene, groups, setAppearance, applyPose, dispose };
}

export type LoadedMould = Awaited<ReturnType<typeof loadMould>>;
