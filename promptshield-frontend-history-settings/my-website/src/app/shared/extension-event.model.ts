export interface ExtensionDetection {
  type: string;
  count: number;
}

export interface ExtensionEvent {
  destination: string;
  risk: string;
  action: string;
  detections: ExtensionDetection[];
}