"use client";

import { useState, useCallback } from "react";
import { format, parseISO } from "date-fns";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { Consultation } from "@/types";
import { generateSummary, fetchConsultation } from "@/services/consultations";

interface ConsultationCardProps {
    consultation: Consultation;
    onUpdate: (updated: Consultation) => void;
}

export default function ConsultationCard({ consultation, onUpdate }: ConsultationCardProps) {
    const [generating, setGenerating] = useState(false);
    const [polling, setPolling] = useState(false);

    const startPolling = useCallback(
        (id: number) => {
            setPolling(true);
            const interval = setInterval(async () => {
                try {
                    const { data } = await fetchConsultation(id);
                    if (data.ai_summary !== null) {
                        clearInterval(interval);
                        setPolling(false);
                        setGenerating(false);
                        onUpdate(data);
                        toast.success("AI summary is ready");
                    }
                } catch {
                    clearInterval(interval);
                    setPolling(false);
                    setGenerating(false);
                    toast.error("Failed to fetch summary update");
                }
            }, 4000);
        },
        [onUpdate]
    );

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            await generateSummary(consultation.id);
            toast("Generating summary — this may take a few seconds…", { icon: "⏳" });
            startPolling(consultation.id);
        } catch (err: unknown) {
            const axiosError = err as { response?: { status?: number; data?: { detail?: string } } };
            setGenerating(false);
            if (axiosError.response?.status === 409) {
                toast.error("A summary already exists for this consultation.");
            } else {
                toast.error("Could not start summary generation");
            }
        }
    };

    const formattedDate = format(parseISO(consultation.created_at), "MMM d, yyyy · h:mm a");

    return (
        <div className="card fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                <div>
                    <p style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)" }}>
                        {consultation.patient.full_name}
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                        {formattedDate}
                    </p>
                </div>

                {consultation.ai_summary ? (
                    <span className="badge badge-success">Summary Ready</span>
                ) : polling ? (
                    <span className="badge badge-pending" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span className="pulse-dot" />
                        Generating…
                    </span>
                ) : (
                    <span className="badge" style={{ background: "var(--border)", color: "var(--text-secondary)" }}>
                        No Summary
                    </span>
                )}
            </div>

            <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                    Symptoms
                </p>
                <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    {consultation.symptoms}
                </p>
            </div>

            {consultation.diagnosis && (
                <div>
                    <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                        Diagnosis
                    </p>
                    <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                        {consultation.diagnosis}
                    </p>
                </div>
            )}

            {consultation.ai_summary ? (
                <div>
                    <p
                        style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: "var(--ai)",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            marginBottom: 8,
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                        }}
                    >
                        <span>✦</span> AI Clinical Summary
                    </p>
                    <div className="ai-summary">
                        <ReactMarkdown>{consultation.ai_summary}</ReactMarkdown>
                    </div>
                </div>
            ) : (
                <button
                    className="btn btn-ai btn-sm"
                    onClick={handleGenerate}
                    disabled={generating || polling}
                    style={{ alignSelf: "flex-start", marginTop: 4 }}
                >
                    {generating || polling ? (
                        <>
                            <span className="spinner" style={{ width: 14, height: 14 }} />
                            Generating…
                        </>
                    ) : (
                        <>
                            <span>✦</span>
                            Generate AI Summary
                        </>
                    )}
                </button>
            )}
        </div>
    );
}
