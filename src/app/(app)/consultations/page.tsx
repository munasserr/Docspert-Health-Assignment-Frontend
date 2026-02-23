"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { fetchConsultations } from "@/services/consultations";
import { fetchPatient } from "@/services/patients";
import { Consultation, PaginatedResponse, Patient } from "@/types";
import ConsultationCard from "@/components/ConsultationCard";
import ConsultationForm from "@/components/ConsultationForm";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";

export default function ConsultationsPage() {
    const searchParams = useSearchParams();
    const patientParam = searchParams.get("patient");
    const patientId = patientParam ? Number(patientParam) : undefined;

    const [data, setData] = useState<PaginatedResponse<Consultation> | null>(null);
    const [filteredPatient, setFilteredPatient] = useState<Patient | null>(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);

    const load = useCallback(
        async (p: number) => {
            setLoading(true);
            try {
                const { data: res } = await fetchConsultations(p, 10, patientId);
                setData(res);
                setPage(p);
            } catch {
                toast.error("Failed to load consultations");
            } finally {
                setLoading(false);
            }
        },
        [patientId]
    );

    useEffect(() => {
        load(1);
    }, [load]);

    useEffect(() => {
        if (patientId) {
            fetchPatient(patientId)
                .then(({ data: p }) => setFilteredPatient(p))
                .catch(() => { });
        } else {
            setFilteredPatient(null);
        }
    }, [patientId]);

    const handleCreated = (consultation: Consultation) => {
        setFormOpen(false);
        setData((prev) =>
            prev
                ? {
                    ...prev,
                    count: prev.count + 1,
                    results: [consultation, ...prev.results],
                }
                : {
                    count: 1,
                    total_pages: 1,
                    next: null,
                    previous: null,
                    results: [consultation],
                }
        );
    };

    const handleUpdated = (updated: Consultation) => {
        setData((prev) =>
            prev
                ? {
                    ...prev,
                    results: prev.results.map((c) =>
                        c.id === updated.id ? updated : c
                    ),
                }
                : prev
        );
    };

    return (
        <div className="container page-wrapper">
            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        {filteredPatient
                            ? `${filteredPatient.full_name}'s Consultations`
                            : "Consultations"}
                    </h1>
                    <p className="page-subtitle">
                        {data
                            ? `${data.count} consultation${data.count !== 1 ? "s" : ""}${filteredPatient ? ` for this patient` : ""
                            }`
                            : "Loading…"}
                    </p>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                    {filteredPatient && (
                        <a href="/consultations" className="btn btn-secondary">
                            Clear Filter
                        </a>
                    )}
                    <button className="btn btn-primary" onClick={() => setFormOpen(true)}>
                        + New Consultation
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="empty-state">
                    <span className="spinner" style={{ width: 32, height: 32 }} />
                </div>
            ) : data && data.results.length > 0 ? (
                <>
                    <div className="grid-2">
                        {data.results.map((c) => (
                            <ConsultationCard key={c.id} consultation={c} onUpdate={handleUpdated} />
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
                    <span className="empty-state-icon">📋</span>
                    <p className="empty-state-text">
                        {filteredPatient
                            ? `No consultations found for ${filteredPatient.full_name}.`
                            : "No consultations yet. Start by creating one."}
                    </p>
                    <button className="btn btn-primary" onClick={() => setFormOpen(true)}>
                        + New Consultation
                    </button>
                </div>
            )}

            <Modal
                isOpen={formOpen}
                onClose={() => setFormOpen(false)}
                title="New Consultation"
            >
                <ConsultationForm
                    defaultPatientId={patientId}
                    onSuccess={handleCreated}
                    onCancel={() => setFormOpen(false)}
                />
            </Modal>
        </div>
    );
}
