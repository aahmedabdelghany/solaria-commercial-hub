import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ShopUnit } from '../../types';

interface CustomGlbViewerProps {
  url: string;
  shops: ShopUnit[];
  selectedId: number | null;
  onSelect: (unit: ShopUnit) => void;
  onMeshesDetected: (names: string[]) => void;
}

const STATUS_TINT = {
  available: '#10b981',
  reserved: '#f59e0b',
  sold: '#f43f5e',
};

function matchMeshToUnit(meshName: string, shops: ShopUnit[]): ShopUnit | undefined {
  const normalized = meshName.toLowerCase();
  return shops.find((s) => {
    const padded = String(s.id).padStart(2, '0');
    return (
      normalized === s.code.toLowerCase() ||
      normalized.includes(`shop_${padded}`) ||
      normalized.includes(`shop_${s.id}`) ||
      normalized.includes(`gf-${padded}`) ||
      normalized.includes(`gf_${padded}`) ||
      normalized.includes(`unit_${s.id}`)
    );
  });
}

export function CustomGlbViewer({
  url,
  shops,
  selectedId,
  onSelect,
  onMeshesDetected,
}: CustomGlbViewerProps) {
  const gltf = useGLTF(url);

  const { clonedScene, meshNames } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const names: string[] = [];

    // Center & auto-scale model nicely if exported in cm (Revit/3dsMax) or meters
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim > 300) {
      const scaleFactor = 90 / maxDim;
      clone.scale.setScalar(scaleFactor);
    }

    const centeredBox = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    centeredBox.getCenter(center);
    clone.position.x -= center.x;
    clone.position.z -= center.z;
    clone.position.y -= centeredBox.min.y;

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.name) names.push(mesh.name);

        const matched = matchMeshToUnit(mesh.name, shops);
        if (matched) {
          const isSelected = matched.id === selectedId;
          mesh.material = new THREE.MeshStandardMaterial({
            color: isSelected ? '#38bdf8' : STATUS_TINT[matched.status],
            emissive: isSelected ? '#0284c7' : '#000000',
            emissiveIntensity: isSelected ? 0.6 : 0,
            roughness: 0.35,
            transparent: true,
            opacity: 0.88,
          });
        }
      }
    });

    return { clonedScene: clone, meshNames: names };
  }, [gltf.scene, shops, selectedId]);

  useEffect(() => {
    onMeshesDetected(meshNames);
  }, [meshNames, onMeshesDetected]);

  return (
    <primitive
      object={clonedScene}
      onClick={(e: { stopPropagation: () => void; object: THREE.Object3D }) => {
        e.stopPropagation();
        const matched = matchMeshToUnit(e.object.name, shops);
        if (matched) {
          onSelect(matched);
        }
      }}
    />
  );
}
