export type ColorMode = 'color' | 'bw';

export type FitMode = 'contain' | 'cover';

export type RotationDeg = 0 | 90 | 180 | 270;

export interface PrintPhoto {
  id: string;
  name: string;
  objectUrl: string;
  naturalWidth: number;
  naturalHeight: number;
  rotation: RotationDeg;
  colorMode: ColorMode;
  fitMode: FitMode;
}

export interface PreparedPrintSheet {
  id: string;
  photoId: string;
  name: string;
  imageUrl: string;
  copyNumber: number;
  photoIndex: number;
}

export type PrintStatus = 'idle' | 'preparing' | 'sent' | 'error';

export interface NoticeState {
  type: 'info' | 'error' | 'success';
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}
