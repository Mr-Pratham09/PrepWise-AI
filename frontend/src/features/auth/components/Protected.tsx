import type { ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Navigate } from 'react-router';
import Loader from './Loader';

type ProtectedProps = {
    children: ReactNode;
}

const Protected = ({ children }: ProtectedProps) => {

    const { loading, user } = useAuth();

    if (loading) {
        return <Loader message='Verifying your session...' />
    }

    if (!user) {
        return <Navigate to={"/login"} replace />
    }

    return children;
}

export default Protected