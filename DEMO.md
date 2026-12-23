# Guion de demostración (10 minutos) y preguntas para el gimnasio

## Preparación
1. `cd web`, `npm install`, `npm run dev` y abrir http://localhost:3000
2. Menú de usuario (arriba a la derecha) → **Restablecer datos de demo**, para empezar limpio.
3. Pantalla completa del navegador y zoom al 100 %.

## Recorrido sugerido
| Min | Perfil | Qué mostrar |
|---|---|---|
| 0-2 | **Recepción** | Registrar un socio nuevo con plan y pago (marcar "registrar su ingreso ahora"). Luego intentar el ingreso de **Luis Torres**: lo bloquea por membresía vencida. Renovarla desde Registro y reintentar. |
| 2-4 | **Recepción** | Ingreso de María con el entrenador Carlos: entra a su cola. Mostrar el aviso "vence en 3 días". Abrir una ficha: no ve la salud. |
| 4-7 | **Entrenador** | Su cola → **Atender**. Ficha de Juan Pérez: barra de alertas siempre visible. Añadir una alerta nueva. Crear una **rutina** en el cuadro (pegar desde Excel) y descargar el PDF. |
| 7-9 | **Administrador** | Panel del día (aforo, por vencer, cobros). **Planes y promociones**: crear una promoción "Trimestral a mitad de precio" y registrar un socio con ella. **Finanzas**: ver cómo ese cobro entra al total, a Yape o efectivo y a los descuentos; exportar el CSV. |
| 9-10 | Cierre | Dar de baja a un socio y comprobar que ya no puede ingresar. |

## Preguntas para el dueño del gimnasio
1. ¿Cómo controlan hoy los ingresos y los vencimientos? ¿Qué es lo que más tiempo les quita?
2. ¿Cuántos socios activos tienen y cuántos entrenadores?
3. ¿Qué haría que cambiaran su método actual por este sistema? ¿Qué lo impediría?
4. ¿Entregan rutinas impresas o en el celular? ¿El PDF les sirve tal como está?
5. ¿Qué pantalla usarían todos los días y cuál nunca?
6. ¿Qué falta para que lo usen mañana? (pagos en línea, QR en la puerta, WhatsApp, reservas de clases…)
7. ¿Cuánto pagarían al mes por esto? ¿Prefieren precio fijo o por cantidad de socios?
8. ¿Hacen promociones? ¿Cómo las controlan hoy y cuánto les cuestan?
9. ¿Qué números revisan cada semana? ¿Qué les gustaría ver en Finanzas que no está?
10. ¿Quién decide la compra y qué necesitan ver para decidir?

## Qué decirles al mostrarlo
- Es un **prototipo**: los datos son de ejemplo y se guardan solo en este navegador.
- Lo que opinen cambia lo que se construye después.

## Vista del dueño de la plataforma (para inversionistas o socios)
Login → "Entrar como equipo Tu Gym Bro": gimnasios clientes, MRR, quién debe, quién está por llenar su plan. Prueba "Suspender" a Life Fitness y entra luego como Administrador: verás el aviso de cuenta suspendida.
