/* The light both 3D sections share: a dark studio with a few soft lamps.
   It is never seen itself, only reflected in the chrome. */
import * as THREE from 'three';

export function studioLight(renderer, scene) {
  // a dark studio with a few soft lamps: this is what the chrome reflects
  const room = new THREE.Scene();
  const lamp = (hex, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: 0x2c3a3c, side: THREE.BackSide })));
  lamp(0xffffff, 9, 7, 5, -6, 8, 5);
  lamp(0xf2fff9, 6, 1.2, 9, 9, 2, 4);
  lamp(0xffffff, 3, 10, 1.2, 0, 3, -10);
  lamp(0x2dffa8, 7, 14, 2.4, 0, -8, 3);
  lamp(0x27c7d8, 3, 2, 7, -10, -2, -2);
  lamp(0xcfe6e0, 1.6, 16, 5, 0, 3, 12);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(room, .025).texture;
  pm.dispose();
}
