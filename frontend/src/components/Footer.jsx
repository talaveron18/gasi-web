import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail } from 'lucide-react';
import { GASI_LOGO } from '@/assets/logo';

const Footer = () => {
  return (
    <footer className="bg-[#0F172A] text-white" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <img src={GASI_LOGO} alt="GASI - Grupo de Asistencia Sanitaria Integral" className="h-16 w-auto max-w-full object-contain bg-white rounded-sm p-1 mb-4" />
            <p className="text-gray-400 text-sm">Grupo de Asistencia Sanitaria Integral. Servicios sanitarios para organizaciones, sujetos a validación previa del alcance aplicable.</p>
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-4">Servicios</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/cobertura-sanitaria" className="text-gray-400 hover:text-white transition-colors">Enfermería presencial para organizaciones</Link></li>
              <li><Link to="/formacion-sanitaria" className="text-gray-400 hover:text-white transition-colors">Formación Sanitaria</Link></li>
              <li><Link to="/dea-cardioproteccion" className="text-gray-400 hover:text-white transition-colors">DEA y cardioprotección</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-4">Empresa</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/quienes-somos" className="text-gray-400 hover:text-white transition-colors">Quiénes Somos</Link></li>
              <li><Link to="/sectores" className="text-gray-400 hover:text-white transition-colors">Sectores Empresariales</Link></li>
              <li><Link to="/contacto" className="text-gray-400 hover:text-white transition-colors">Contacto</Link></li>
              <li><Link to="/politica-privacidad" className="text-gray-400 hover:text-white transition-colors">Política de Protección de Datos</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-4">Contacto comercial</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-gray-400"><Phone className="w-4 h-4" /><a href="tel:622822101" className="hover:text-white transition-colors">622 822 101</a></li>
              <li className="flex items-center gap-2 text-gray-400"><Phone className="w-4 h-4" /><a href="https://wa.me/34634029865" className="hover:text-white transition-colors" target="_blank" rel="noopener noreferrer">634 029 865 (WhatsApp)</a></li>
              <li className="flex items-center gap-2 text-gray-400"><Mail className="w-4 h-4" /><a href="mailto:coordinacion@gasisalud.com" className="hover:text-white transition-colors">coordinacion@gasisalud.com</a></li>
            </ul>
            <p className="text-gray-500 text-xs mt-4">Canales para información general y contacto comercial. No son canales clínicos ni de urgencias y no confirman disponibilidad o contratación.</p>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400"><p>&copy; {new Date().getFullYear()} GASI - Grupo de Asistencia Sanitaria Integral. Todos los derechos reservados.</p></div>
      </div>
    </footer>
  );
};

export default Footer;
