// Data pembelajaran untuk Quest 5. Isotop dipilih dari isotop stabil umum.
export const ELEMENTS = [
  { id: 'h', name: 'Hidrogen', symbol: 'H', proton: 1, neutron: 0, electron: 1, mass: 1, valence: 1, configuration: '1s¹', category: 'nonlogam', use: 'Bahan dasar polimer.', cell: [19, 44] },
  { id: 'li', name: 'Litium', symbol: 'Li', proton: 3, neutron: 4, electron: 3, mass: 7, valence: 1, configuration: '1s² 2s¹', category: 'logam alkali', use: 'Pembawa ion pada baterai.', cell: [19, 62] },
  { id: 'c', name: 'Karbon', symbol: 'C', proton: 6, neutron: 6, electron: 6, mass: 12, valence: 4, configuration: '1s² 2s² 2p²', category: 'nonlogam', use: 'Penyusun polimer.', cell: [271, 62] },
  { id: 'o', name: 'Oksigen', symbol: 'O', proton: 8, neutron: 8, electron: 8, mass: 16, valence: 6, configuration: '1s² 2s² 2p⁴', category: 'nonlogam', use: 'Penyusun oksida katoda.', cell: [307, 62] },
  { id: 'f', name: 'Fluorin', symbol: 'F', proton: 9, neutron: 10, electron: 9, mass: 19, valence: 7, configuration: '1s² 2s² 2p⁵', category: 'halogen', use: 'Penyusun elektrolit LiPF₆.', cell: [325, 62] },
  { id: 'al', name: 'Aluminium', symbol: 'Al', proton: 13, neutron: 14, electron: 13, mass: 27, valence: 3, configuration: '[Ne] 3s² 3p¹', category: 'logam', use: 'Pelat casing ringan.', cell: [235, 80] },
  { id: 'p', name: 'Fosfor', symbol: 'P', proton: 15, neutron: 16, electron: 15, mass: 31, valence: 5, configuration: '[Ne] 3s² 3p³', category: 'nonlogam', use: 'Penyusun fosfat katoda.', cell: [271, 80] },
  { id: 'mn', name: 'Mangan', symbol: 'Mn', proton: 25, neutron: 30, electron: 25, mass: 55, valence: 2, configuration: '[Ar] 3d⁵ 4s²', category: 'logam transisi', use: 'Penyusun katoda NMC.', cell: [127, 98] },
  { id: 'fe', name: 'Besi', symbol: 'Fe', proton: 26, neutron: 30, electron: 26, mass: 56, valence: 2, configuration: '[Ar] 3d⁶ 4s²', category: 'logam transisi', use: 'Penyusun katoda LFP.', cell: [145, 98] },
  { id: 'co', name: 'Kobalt', symbol: 'Co', proton: 27, neutron: 32, electron: 27, mass: 59, valence: 2, configuration: '[Ar] 3d⁷ 4s²', category: 'logam transisi', use: 'Penyusun katoda NMC.', cell: [163, 98] },
  { id: 'ni', name: 'Nikel', symbol: 'Ni', proton: 28, neutron: 30, electron: 28, mass: 58, valence: 2, configuration: '[Ar] 3d⁸ 4s²', category: 'logam transisi', use: 'Penyusun katoda NMC.', cell: [181, 98] },
  { id: 'cu', name: 'Tembaga', symbol: 'Cu', proton: 29, neutron: 34, electron: 29, mass: 63, valence: 1, configuration: '[Ar] 3d¹⁰ 4s¹', category: 'logam transisi', use: 'Kabel konduktor.', cell: [199, 98] }
];

export const MATERIALS = [
  { id: 'lfp', name: 'Lithium Iron Phosphate', formula: 'LiFePO₄', recipe: ['li', 'fe', 'p', 'o', 'o', 'o', 'o'], category: 'Katoda', use: 'Katoda baterai LFP yang stabil.' },
  { id: 'nmc', name: 'Lithium Nickel Manganese Cobalt Oxide', formula: 'LiNiMnCoO₂', recipe: ['li', 'ni', 'mn', 'co', 'o', 'o'], category: 'Katoda', use: 'Katoda NMC untuk penyimpanan energi.' },
  { id: 'lipf6', name: 'Lithium Hexafluorophosphate', formula: 'LiPF₆', recipe: ['li', 'p', 'f', 'f', 'f', 'f', 'f', 'f'], category: 'Elektrolit', use: 'Membantu perpindahan ion litium.' },
  { id: 'pe', name: 'Polietilena', formula: '(C₂H₄)ₙ', recipe: ['c', 'c', 'h', 'h', 'h', 'h'], category: 'Polimer', use: 'Lapisan isolasi dan pelindung.' },
  { id: 'pp', name: 'Polipropilena', formula: '(C₃H₆)ₙ', recipe: ['c', 'c', 'c', 'h', 'h', 'h', 'h', 'h', 'h'], category: 'Polimer', use: 'Komponen pelindung baterai.' },
  { id: 'aluminium', name: 'Material Aluminium', formula: 'Al', recipe: ['al'], category: 'Logam', use: 'Pelat casing ringan.' },
  { id: 'copper', name: 'Material Tembaga', formula: 'Cu', recipe: ['cu'], category: 'Logam', use: 'Kabel konduktor listrik.' }
];

export const ELEMENT_BY_ID = Object.fromEntries(ELEMENTS.map((element) => [element.id, element]));
