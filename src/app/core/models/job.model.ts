// Enum: fixed set of named constants for job status
export enum ApplicationStatus {
  Applied     = 'Applied',
  Interview   = 'Interview Scheduled',
  Offer       = 'Offer Received',
  Rejected    = 'Rejected',
  Withdrawn   = 'Withdrawn'
}

// Interface: shape of a single Job object
export interface Job {
  id?:          number | string;        // optional — json-server assigns it
  company:      string;
  position:     string;
  location:     string;
  salary:       number | null;
  status:       ApplicationStatus;
  appliedDate:  string;        // ISO date string: "2024-01-15"
  notes?:       string;        // optional notes
  jobUrl?:      string;        // link to job posting
}

// Generic API response wrapper (TypeScript Generics)
export interface ApiResponse<T> {
  data:    T;
  message: string;
  success: boolean;
}
