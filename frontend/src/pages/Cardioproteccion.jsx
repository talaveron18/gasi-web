import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, GraduationCap, HeartPulse } from 'lucide-react';

const services = [
  [HeartPulse, 'Suministro de desfibriladores', 'Si el centro aún no tiene DEA, revisamos el espacio y las necesidades del equipo para proponer el desfibrilador y los accesorios adecuados.', '/contacto?servicio=dea', 'Consultar el suministro'],
  [ClipboardCheck, 'Mantenimiento del DEA', 'Si ya hay un DEA, valoramos su revisión y el mantenimiento previsto, incluidas las comprobaciones del equipo, la batería y los electrodos según el modelo.', '/contacto?servicio=dea', 'Consultar el mantenimiento'],
  [GraduationCap, 'Formación práctica en RCP y DEA', 'Formación presencial para que el personal practique la reanimación y el uso del desfibrilador. Puede contratarse sin comprar un equipo.', '/formacion-sanitaria', 'Ver la formación']
];

export default function Cardioproteccion() {
  return <div data-testid="dea-page">
    <section className="bg-gradient-to-br from-[#005EB8] to-[#327BBD] px-6 py-16 text-white sm:py-20">
      <div className="mx-auto max-w-4xl">
        <HeartPulse className="mb-4 h-11 w-11" aria-hidden="true" />
        <h1 className="mb-5 text-4xl font-bold sm:text-5xl">DEA y cardioprotección para empresas</h1>
        <p className="max-w-3xl text-lg leading-relaxed">Suministramos y mantenemos desfibriladores (DEA). Si el equipo también necesita practicar RCP y el uso del DEA, presupuestamos cada parte por separado.</p>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-6 py-16" aria-labelledby="dea-services">
      <h2 id="dea-services" className="mb-8 text-3xl font-bold text-slate-900">Qué podéis contratar</h2>
      <div className="grid gap-6 lg:grid-cols-3">
        {services.map(([Icon, title, description, to, cta]) => (
          <article key={title} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Icon className="mb-5 h-10 w-10 text-[#005EB8]" aria-hidden="true" />
            <h3 className="mb-3 text-xl font-semibold text-slate-900">{title}</h3>
            <p className="mb-5 flex-1 leading-relaxed text-slate-700">{description}</p>
            <Link className="inline-flex items-center gap-2 self-start rounded font-semibold text-[#005EB8] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" to={to}>{cta}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </article>
        ))}
      </div>
      <div className="mt-10 rounded-2xl bg-slate-50 p-6">
        <h2 className="mb-3 text-2xl font-semibold text-slate-900">Cuéntanos qué necesita vuestro centro</h2>
        <p className="mb-4 max-w-3xl text-slate-700">Indica la ubicación, si ya tenéis un DEA y si buscáis suministro, mantenimiento o formación. Os confirmaremos qué podemos ofrecer antes de contratar.</p>
        <Link to="/contacto?servicio=dea" className="inline-flex min-h-11 items-center rounded-lg bg-[#005EB8] px-5 font-semibold text-white hover:bg-[#004a92] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#005EB8]">Pedir propuesta de DEA</Link>
      </div>
    </section>
  </div>;
}
