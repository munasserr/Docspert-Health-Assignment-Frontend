"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { createConsultation } from "@/services/consultations";
import { fetchPatients } from "@/services/patients";
import { Consultation, Patient } from "@/types";

interface ConsultationFormProps {
    defaultPatientId?: number;
    onSuccess: (consultation: Consultation) => void;
    onCancel: () => void;
}

export default function ConsultationForm({
    defaultPatientId,
    onSuccess,
    onCancel,
}: ConsultationFormProps) {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [patientId, setPatientId] = useState<string>(
        defaultPatientId ? String(defaultPatientId) : ""
    );
    const [symptoms, setSymptoms] = useState("");
    const [diagnosis, setDiagnosis] = useState("");
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [loading, setLoading] = useState(false);
    const [loadingPatients, setLoadingPatients] = useState(true);

    useEffect(() => {
        fetchPatients(1, 100)
            .then(({ data }) => setPatients(data.results))
            .catch(() => toast.error("Could not load patients"))
            .finally(() => setLoadingPatients(false));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});

        if (!patientId) {
            setErrors({ patient_id: ["Please select a patient."] });
            return;
        }

        setLoading(true);

        try {
            const { data } = await createConsultation({
                patient_id: Number(patientId),
                symptoms,
                ...(diagnosis.trim() ? { diagnosis: diagnosis.trim() } : {}),
            });
            toast.success("Consultation created");
            onSuccess(data);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: Record<string, string[]> } };
            if (axiosError.response?.data) {
                setErrors(axiosError.response.data);
            } else {
                toast.error("Something went wrong");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="form-group">
                <label className="form-label" htmlFor="patient_id">
                    Patient
                </label>
                <select
                    id="patient_id"
                    className="form-select"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    disabled={loadingPatients || !!defaultPatientId}
                    style={{ colorScheme: "dark" }}
                >
                    <option value="">
                        {loadingPatients ? "Loading patients…" : "Select a patient"}
                    </option>
                    {patients.map((p) => (
                        <option key={p.id} value={String(p.id)}>
                            {p.full_name}
                        </option>
                    ))}
                </select>
                {errors.patient_id?.map((msg) => (
                    <span key={msg} className="form-error">{msg}</span>
                ))}
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="symptoms">
                    Symptoms
                </label>
                <textarea
                    id="symptoms"
                    className="form-textarea"
                    placeholder="Describe the patient's symptoms in detail…"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    rows={4}
                />
                {errors.symptoms?.map((msg) => (
                    <span key={msg} className="form-error">{msg}</span>
                ))}
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="diagnosis">
                    Diagnosis{" "}
                    <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(optional)</span>
                </label>
                <textarea
                    id="diagnosis"
                    className="form-textarea"
                    placeholder="Initial diagnosis or clinical impression…"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    rows={3}
                />
                {errors.diagnosis?.map((msg) => (
                    <span key={msg} className="form-error">{msg}</span>
                ))}
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <span className="spinner" /> : "Create Consultation"}
                </button>
            </div>
        </form>
    );
}
