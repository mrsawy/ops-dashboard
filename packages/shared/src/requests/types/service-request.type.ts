import type { RequestStatus } from '../enums/request-status.enum.js';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Place extends Coordinates {
  label: string;
}

export interface AssignedProvider {
  id: string;
  name: string;
}

export interface ServiceRequest {
  id: string;
  customer: string;
  provider: AssignedProvider | null;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  /** Rises with every change. The higher version of a request is always the newer one. */
  version: number;
}

export interface ServiceRequestDetails extends ServiceRequest {
  pickup: Place;
  destination: Place;
}

export type RequestSummary = Record<RequestStatus, number>;
