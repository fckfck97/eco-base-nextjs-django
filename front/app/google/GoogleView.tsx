"use client";

import React, { useEffect } from "react";
import { Navigate, useLocation } from "@/lib/router";
import queryString from "query-string";
import { useAuth } from "@/context/AuthContext";

const Google = () => {
    const { googleAuthenticate, isAuthenticated } = useAuth();
    const location = useLocation();
    const [redirect, setRedirect] = React.useState(false);

    useEffect(() => {
        const values = queryString.parse(location.search);
        // `query-string` devuelve string | string[] | null: solo sirve el string.
        const state = typeof values.state === "string" ? values.state : null;
        const code = typeof values.code === "string" ? values.code : null;

        if (state && code) {
            void googleAuthenticate(state, code).then(() => {
                setRedirect(true);
            });
        }
        // `location` cambia de identidad en cada render; se observa la query.
    }, [location.search, googleAuthenticate]);

    if (isAuthenticated || redirect) {
        return <Navigate to="/" />;
    }

    return (
        <div className="flex justify-center items-center min-h-screen bg-surface">
            <div className="text-center">
                <div className="spinner-border animate-spin inline-block w-8 h-8 border-4 rounded-full text-brand-700" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </div>
                <p className="mt-4 text-body">Autenticando con Google...</p>
            </div>
        </div>
    );
};

export default Google;
