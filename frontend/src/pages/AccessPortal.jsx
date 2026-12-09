import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { GraduationCap, Stethoscope, LogIn } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useInternalPrototypeAuth } from '@/contexts/InternalPrototypeAuthContext';
import { STUDENT_PORTAL_ENABLED, INTERNAL_PORTAL_ENABLED, PORTAL_HANDOFF, PRIVATE_QA_GATEWAY } from '@/lib/accessAvailability';

const buttonClass = 'mt-6 inline-flex w-full items-center justify-center rounded-lg border border-[#005EB8] px-4 py-3 font-semibold text-[#005EB8] hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005EB8] focus-visible:ring-offset-2';

export default function AccessPortal() {
  const { user, loading } = useAuth();
  const { isAuthenticated, session, sessionChecking } = useInternalPrototypeAuth();

  const studentPortal = PORTAL_HANDOFF.alumnado;
  const teamPortal = PORTAL_HANDOFF.equipo;
  const localStudent = STUDENT_PORTAL_ENABLED && !studentPortal;
  const localTeam = INTERNAL_PORTAL_ENABLED && !teamPortal;

  if (localStudent && !PRIVATE_QA_GATEWAY && !loading && user) return <Navigate to="/dashboard" replace />;
  if (localTeam && !PRIVATE_QA_GATEWAY && !sessionChecking && isAuthenticated && !session?.mustChangePassword) return <Navigate to="/interno/clinica" replace />;

  return (
    <section className="min-h-screen bg-slate-50 py-16 text-slate-900" data-testid="access-portal" aria-labelledby="access-portal-title">
      <div className="mx-auto max-w-4xl px-6">
        <header className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#005EB8]">
            <LogIn className="h-4 w-4" aria-hidden="true" /> GASI
          </div>
          <h1 id="access-portal-title" className="mt-3 text-4xl font-bold">Acceder</h1>
          <p className="mt-3 text-lg text-slate-600">Selecciona el área que necesitas. Los accesos se habilitan individualmente; la zona pública no permite consultar información interna ni clínica.</p>
        </header>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <GraduationCap className="h-8 w-8 text-[#005EB8]" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-bold">Alumnado</h2>
            <p className="mt-2 text-slate-600">Acceso separado para alumnado con una cuenta previamente habilitada por GASI. No existe registro público. {studentPortal || localStudent ? "Acceso habilitado para cuentas autorizadas." : "El aula privada está pendiente de activación."}</p>
            {studentPortal
              ? <a href={studentPortal} rel="noreferrer" className={buttonClass} data-testid="access-student">Entrar al aula</a>
              : <Link to="/alumnado/acceso" className={buttonClass} data-testid="access-student">{localStudent ? "Entrar al aula" : "Consultar acceso al aula"}</Link>}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Stethoscope className="h-8 w-8 text-[#005EB8]" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-bold">Equipo GASI</h2>
            <p className="mt-2 text-slate-600">Acceso restringido a profesionales, coordinación y administración previamente autorizados. {teamPortal || localTeam ? "Acceso habilitado para cuentas autorizadas." : "La plataforma interna está pendiente de activación."}</p>
            {teamPortal
              ? <a href={teamPortal} rel="noreferrer" className={buttonClass} data-testid="access-team">Entrar al área de equipo</a>
              : <Link to="/interno/acceso" className={buttonClass} data-testid="access-team">{localTeam ? "Entrar al área de equipo" : "Consultar acceso del equipo"}</Link>}
          </section>
        </div>
        {((localStudent && loading) || (localTeam && sessionChecking)) && <p role="status" aria-live="polite" className="mt-6 text-center text-sm text-slate-500">Comprobando si ya tienes una sesión activa…</p>}
      </div>
    </section>
  );
}
