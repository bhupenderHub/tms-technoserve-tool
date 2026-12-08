"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Color, DataTexture, PMREMGenerator, RGBAFormat, type Scene, type Texture } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function setEnvironment(scene: Scene, texture: Texture | null) {
  scene.environment = texture;
  scene.environmentIntensity = .72;
}

export function StudioLighting() {
  const { gl, scene, invalidate } = useThree();

  useEffect(() => {
    const room = new RoomEnvironment();
    const generator = new PMREMGenerator(gl);
    const environment = generator.fromScene(room, .045);
    setEnvironment(scene, environment.texture);
    invalidate();

    return () => {
      setEnvironment(scene, null);
      environment.dispose();
      generator.dispose();
      room.dispose();
    };
  }, [gl, scene, invalidate]);

  return (
    <>
      <directionalLight position={[4.4, 8, 5.2]} color="#e5efff" intensity={2.6} />
      <directionalLight position={[-5, 1.7, 2]} color="#c8daef" intensity={.8} />
      <directionalLight position={[1, 4.5, -6]} color="#ffe3c8" intensity={1.25} />
    </>
  );
}

export function makeShadow() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  const tint = new Color("#04070a");
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const radius = Math.hypot((x / (size - 1) - .5) * 2, (y / (size - 1) - .5) * 2);
      const index = (y * size + x) * 4;
      data[index] = tint.r * 255;
      data[index + 1] = tint.g * 255;
      data[index + 2] = tint.b * 255;
      data[index + 3] = Math.round(160 * Math.max(0, 1 - radius) ** 2);
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.needsUpdate = true;
  return texture;
}
