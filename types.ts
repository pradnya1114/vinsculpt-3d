export enum VisualStyle3D {
  CRYSTAL = 'CRYSTAL',
  LIQUID_METAL = 'LIQUID_METAL',
  PARTICLE_CLOUD = 'PARTICLE_CLOUD',
  HELIX = 'HELIX',
  WAVE_PLANE = 'WAVE_PLANE',
  NEON_BLOCKS = 'NEON_BLOCKS',
  RINGS = 'RINGS',
  TUNNEL = 'TUNNEL',
  PYRAMID = 'PYRAMID',
  CUBE_FIELD = 'CUBE_FIELD',
  MANDALA = 'MANDALA',
  LOTUS = 'LOTUS',
  SACRED_GEO = 'SACRED_GEO',
  CYBER_ORB = 'CYBER_ORB',
  VORTEX = 'VORTEX',
  DNA = 'DNA',
  TERRAIN = 'TERRAIN',
  SOLAR_SYSTEM = 'SOLAR_SYSTEM',
  CITY = 'CITY',
  BLACK_HOLE = 'BLACK_HOLE',
  // Previous Attractive Modes
  GALAXY = 'GALAXY',
  CYBER_GRID = 'CYBER_GRID',
  FLOATING_ISLANDS = 'FLOATING_ISLANDS',
  NEURAL_NET = 'NEURAL_NET',
  PRISM = 'PRISM',
  // New 10 Modes
  SWARM = 'SWARM',
  GLOBE = 'GLOBE',
  INFINITY = 'INFINITY',
  JELLYFISH = 'JELLYFISH',
  DIGITAL_RAIN = 'DIGITAL_RAIN',
  NEXUS = 'NEXUS',
  RIPPLE_TANK = 'RIPPLE_TANK',
  FRACTAL_TREE = 'FRACTAL_TREE',
  SUPERNOVA = 'SUPERNOVA',
  NEON_SHAPES = 'NEON_SHAPES'
}

export enum VisualStyle2D {
  SPECTRUM = 'SPECTRUM',
  WAVEFORM = 'WAVEFORM'
}

export interface AudioState {
  isRecording: boolean;
  isPlaying: boolean;
  volume: number; // 0-100 normalized
  frequencyBinCount: number;
}

export interface AppState {
  style3D: VisualStyle3D;
  style2D: VisualStyle2D;
  showControls: boolean;
}