export type AnomalySeverity =
  | "info"
  | "warning"
  | "error";

export interface SubjectAnomaly {
  id: string;
  severity: AnomalySeverity;
  title: string;
  detail: string;
}

export interface SubjectAnomalyReport {
  anomalies: SubjectAnomaly[];

  errorCount: number;
  warningCount: number;
  infoCount: number;

  hasBlockingError: boolean;
  analysisAvailable: boolean;
}
