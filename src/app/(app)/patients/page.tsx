"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { fetchPatients } from "@/services/patients";
import { Patient, PaginatedResponse } from "@/types";
import PatientCard from "@/components/PatientCard";
import PatientForm from "@/components/PatientForm";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";

export default function PatientsPage() {
    const [data, setData] = useState<PaginatedResponse<Patient> | null>(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);

    const load = async (p: number) => {
        setLoading(true);
        try {
            const { data: res } = await fetchPatients(p);
            setData(res);
            setPage(p);
        } catch {
            toast.error("Failed to load patients");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load(1);
    }, []);

    const handlePatientCreated = (patient: Patient) => {
        setFormOpen(false);
        setData((prev) =>
            prev
                ? { ...prev, count: prev.count + 1, results: [patient, ...prev.results] }
                : { count: 1, total_pages: 1, next: null, previous: null, results: [patient] }
        );
    };

    return (
        <div className="container page-wrapper">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Patients</h1>
                    <p className="page-subtitle">
                        {data ? `${data.count} patient${data.count !== 1 ? "s" : ""} registered` : "Loading…"}
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setFormOpen(true)}>
                    + New Patient
                </button>
            </div>

            {loading ? (
                <div className="empty-state">
                    <span className="spinner" style={{ width: 32, height: 32 }} />
                </div>
            ) : data && data.results.length > 0 ? (
                <>
                    <div className="grid-2">
                        {data.results.map((patient) => (
                            <PatientCard key={patient.id} patient={patient} />
                        ))}
                    </div>
                    <Pagination
                        page={page}
                        totalPages={data.total_pages}
                        onPageChange={load}
                    />
                </>
            ) : (
                <div className="empty-state">
                    <span className="empty-state-icon">👤</span>
                    <p className="empty-state-text">No patients yet. Create your first one.</p>
                    <button className="btn btn-primary" onClick={() => setFormOpen(true)}>
                        + New Patient
                    </button>
                </div>
            )}

            <Modal
                isOpen={formOpen}
                onClose={() => setFormOpen(false)}
                title="Register New Patient"
            >
                <PatientForm
                    onSuccess={handlePatientCreated}
                    onCancel={() => setFormOpen(false)}
                />
            </Modal>
        </div>
    );
}
