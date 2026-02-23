import api from "@/lib/axios";
import { Patient, PaginatedResponse } from "@/types";

export const fetchPatients = (page = 1, pageSize = 10) =>
    api.get<PaginatedResponse<Patient>>("/patients/", {
        params: { page, page_size: pageSize },
    });

export const fetchPatient = (id: number) =>
    api.get<Patient>(`/patients/${id}/`);

export const createPatient = (data: Omit<Patient, "id">) =>
    api.post<Patient>("/patients/", data);
