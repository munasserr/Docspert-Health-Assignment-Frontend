import api from "@/lib/axios";
import { Consultation, PaginatedResponse } from "@/types";

export const fetchConsultations = (page = 1, pageSize = 10, patientId?: number) =>
    api.get<PaginatedResponse<Consultation>>("/consultations/", {
        params: {
            page,
            page_size: pageSize,
            ...(patientId ? { patient: patientId } : {}),
        },
    });

export const fetchConsultation = (id: number) =>
    api.get<Consultation>(`/consultations/${id}/`);

export const createConsultation = (data: {
    patient_id: number;
    symptoms: string;
    diagnosis?: string;
}) => api.post<Consultation>("/consultations/", data);

export const generateSummary = (id: number) =>
    api.post<Consultation>(`/consultations/${id}/generate-summary/`);
