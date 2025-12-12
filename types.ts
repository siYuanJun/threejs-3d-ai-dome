export enum ShapeType {
  HEART = 'Heart',
  FLOWER = 'Flower',
  SATURN = 'Saturn',
  BUDDHA = 'Zen', // Approximated as a Zen figure
  FIREWORKS = 'Fireworks',
  SPHERE = 'Sphere'
}

export interface ParticleState {
  shape: ShapeType;
  color: string;
  count: number;
}

export interface HandInteraction {
  active: boolean;
  scale: number; // 0.5 to 3.0
  spread: number; // 0.0 to 1.0 (chaos/noise)
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string;
  isLoading?: boolean;
}