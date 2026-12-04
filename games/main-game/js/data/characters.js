// Nama file bima dan mira dipertahankan; peran cerita: Rizki dan Frau Freya.
export const CHARACTER_IDS = ['nara', 'bima', 'dimas', 'sari', 'ayu', 'raka', 'lena', 'mira'];
export const IDLE_FRAMES = { down: 0, left: 4, right: 8, up: 12 };

// Posisi sementara pada dek kapal. Lena dan Freya berada di darat.
export const SHIP_CREW = [
  { id: 'bima', name: 'Rizki', x: 1040, y: 400, line: 'Kapten, saya siap membantu menghitung rute dan gerak kapal.' },
  { id: 'dimas', name: 'Dimas', x: 544, y: 624, line: 'Saya akan memeriksa mesin, pipa, dan komunikasi kapal.' },
  { id: 'sari', name: 'Sari', x: 688, y: 336, line: 'Saya akan menjaga kesehatan para awak selama pelayaran.' },
  { id: 'ayu', name: 'Ayu', x: 336, y: 300, line: 'Uang belanja kami sekarang tidak cukup seperti biasanya.' },
  { id: 'raka', name: 'Pak Raka', x: 416, y: 340, line: 'Biaya pengiriman dan harga dari pemasok juga berubah.' }
];

export function preloadCharacters(scene) {
  for (const id of CHARACTER_IDS) {
    scene.load.spritesheet(`character-${id}`, `assets/characters/${id}.png`, {
      frameWidth: 32, frameHeight: 48
    });
  }
  scene.load.spritesheet('character-bestie', 'assets/characters/bestie.png', {
    frameWidth: 32, frameHeight: 32
  });
}

export function createCharacterAnimations(scene) {
  for (const id of CHARACTER_IDS) {
    for (const [direction, start] of Object.entries(IDLE_FRAMES)) {
      const key = `${id}-walk-${direction}`;
      if (!scene.anims.exists(key)) scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(`character-${id}`, {
          frames: [start + 1, start + 2, start + 3, start + 2]
        }),
        frameRate: 8,
        repeat: -1
      });
    }
  }
  if (!scene.anims.exists('bestie-idle')) scene.anims.create({
    key: 'bestie-idle',
    frames: scene.anims.generateFrameNumbers('character-bestie', {
      frames: [0, 1, 2, 1, 0, 1, 2, 3]
    }),
    frameRate: 5,
    repeat: -1
  });
}
