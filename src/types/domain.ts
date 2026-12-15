export type Coordinates = [longitude: number, latitude: number];

export type ParticipateSection =
  | 'plant'
  | 'shade'
  | 'add-tree'
  | 'story'
  | 'care'
  | 'initiative';

export type AppPage = 'home' | 'map' | 'planting' | 'guide' | 'urban' | 'rooftop';

export interface Notice {
  text: string;
  tone: 'status' | 'alert';
}

export interface DraftTreePhoto {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  name: string;
  type: string;
  size: number;
}
