"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { createPatient } from "@/services/patients";
import { Patient } from "@/types";

interface PatientFormProps {
    onSuccess: (patient: Patient) => void;
    onCancel: () => void;
}

export default function PatientForm({ onSuccess, onCancel }: PatientFormProps) {
    const [fullName, setFullName] = useState("");
    const [dob, setDob] = useState("");
    const [email, setEmail] = useState("");
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);

        try {
            const { data } = await createPatient({
                full_name: fullName,
                date_of_birth: dob,
                email,
            });
            toast.success("Patient created successfully");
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
                <label className="form-label" htmlFor="full_name">
                    Full Name
                </label>
                <input
                    id="full_name"
                    className="form-input"
                    placeholder="Jane Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                />
                {errors.full_name?.map((msg) => (
                    <span key={msg} className="form-error">{msg}</span>
                ))}
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="dob">
                    Date of Birth
                </label>
                <input
                    id="dob"
                    type="date"
                    className="form-input"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    style={{ colorScheme: "dark" }}
                />
                {errors.date_of_birth?.map((msg) => (
                    <span key={msg} className="form-error">{msg}</span>
                ))}
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="email">
                    Email Address
                </label>
                <input
                    id="email"
                    type="email"
                    className="form-input"
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email?.map((msg) => (
                    <span key={msg} className="form-error">{msg}</span>
                ))}
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <span className="spinner" /> : "Create Patient"}
                </button>
            </div>
        </form>
    );
}
