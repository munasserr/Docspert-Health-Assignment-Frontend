import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Patient } from "@/types";

interface PatientCardProps {
    patient: Patient;
}

export default function PatientCard({ patient }: PatientCardProps) {
    const formattedDob = format(parseISO(patient.date_of_birth), "MMMM d, yyyy");
    const initials = patient.full_name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <div
            className="card fade-in"
            style={{
                display: "flex",
                flexDirection: "column",
                gap: 16,
                transition: "border-color var(--transition), box-shadow var(--transition)",
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                    style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        background: "var(--accent-surface)",
                        border: "1px solid rgba(88, 166, 255, 0.2)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                        fontSize: 15,
                        color: "var(--accent)",
                        flexShrink: 0,
                    }}
                >
                    {initials}
                </div>
                <div>
                    <p style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)" }}>
                        {patient.full_name}
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                        {patient.email}
                    </p>
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderTop: "1px solid var(--border-subtle)",
                    paddingTop: 14,
                }}
            >
                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                    DOB: {formattedDob}
                </span>
                <Link
                    href={`/consultations?patient=${patient.id}`}
                    className="btn btn-secondary btn-sm"
                >
                    View Consultations
                </Link>
            </div>
        </div>
    );
}
