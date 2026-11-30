import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Undo2,
  Clock,
  Coins,
  FileText,
  Truck,
  ArrowRight,
  LogIn,
  CheckCircle2,
  Scale,
  Package,
} from 'lucide-react';

export default function Arrepentimiento() {
  const { estaAutenticado } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      {/* Banner Superior Normativo */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 shadow-sm space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Undo2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold tracking-wider uppercase text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/60">
              Marco Legal Obligatorio
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Derecho de Arrepentimiento y Revocación de Compra
            </h1>
          </div>
        </div>

        <p className="text-base text-slate-600 leading-relaxed">
          En cumplimiento con la <strong>Ley 24.240 de Defensa del Consumidor</strong> (Artículo 34) y la{' '}
          <strong>Disposición 954/2025</strong> de la Subsecretaría de Defensa del Consumidor y Lealtad
          Comercial de la República Argentina, te garantizamos el derecho irrevocable a rescindir la
          compra realizada a través de nuestra plataforma web.
        </p>

        {/* Puntos Clave de la Normativa */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">10 Días Corridos</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Podés solicitar la revocación dentro de los 10 días corridos contados desde la recepción
                del producto o celebración de la compra.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Sin Costo Alguno</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                La revocación es completamente gratuita. No se te cobrará ninguna penalidad ni cargo
                administrativo.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-purple-100 text-purple-700 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Sin Justificación</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                No tenés que explicar motivos, razones ni presentar peritajes para ejercer tu derecho.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Gastos de Devolución a Nuestro Cargo</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Todos los costos logísticos de retiro y restitución del producto corren por cuenta
                exclusiva del vendedor.
              </p>
            </div>
          </div>
        </div>

        {/* Pasos para Ejercer el Derecho */}
        <div className="p-6 bg-blue-50/70 border border-blue-200/60 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-blue-950 flex items-center gap-2">
            <Scale className="w-5 h-5 text-blue-600" />
            ¿Cómo realizar la revocación en nuestra plataforma?
          </h2>
          <ol className="space-y-3 text-xs sm:text-sm text-blue-900">
            <li className="flex items-start gap-2">
              <span className="font-bold bg-blue-200 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0 mt-0.5">
                1
              </span>
              <span>Ingresá a tu cuenta de usuario e ingresá a la sección <strong>Mis Pedidos</strong>.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold bg-blue-200 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0 mt-0.5">
                2
              </span>
              <span>
                Identificá la compra y hacé clic en el botón <strong>«Arrepentirme de esta compra»</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold bg-blue-200 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0 mt-0.5">
                3
              </span>
              <span>
                El sistema emitirá de forma inmediata un <strong>código identificatorio de la solicitud</strong>{' '}
                que podrás guardar como constancia oficial.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold bg-blue-200 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0 mt-0.5">
                4
              </span>
              <span>
                Coordinaremos el retiro del producto y se efectuará el reembolso íntegro a tu medio de pago original.
              </span>
            </li>
          </ol>
        </div>

        {/* LLAMADO A LA ACCIÓN SEGÚN ESTADO DE SESIÓN (REGLA FASE 9) */}
        <div className="pt-6 border-t border-slate-200 text-center">
          {estaAutenticado ? (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-700">
                Tenés una sesión activa. Podés gestionar tus compras ahora mismo:
              </p>
              <Link
                to="/mis-pedidos"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all"
              >
                <Package className="w-4 h-4" />
                <span>Ir a Mis Pedidos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-700">
                Para solicitar la revocación de un pedido específico, ingresá a tu cuenta:
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/login"
                  state={{ from: '/mis-pedidos' }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all w-full sm:w-auto justify-center"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Iniciar sesión</span>
                </Link>
                <Link
                  to="/registro"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-all w-full sm:w-auto justify-center"
                >
                  <span>Crear una cuenta</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
