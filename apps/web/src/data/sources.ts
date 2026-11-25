export interface EvidenceSource {
  id: string;
  title: string;
  organization: string;
  year: number;
  summary: string;
  url: string;
}

export const CARDIA_SOURCES: EvidenceSource[] = [];
