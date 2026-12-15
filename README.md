# Barbería Imperial — Casa de Oficio Masculino

Sitio editorial interactivo construido con **Vite**, **TypeScript**, CSS modular por capas (`@layer`, `oklch()`, `clamp()`, View Transitions), **GSAP 3.15** (`ScrollTrigger`, `SplitText`, `Flip`) y **Lenis**.

## Funcionalidades clave

- **Carta filtrable con GSAP `Flip` y complementos (`#servicios`)**: categorías de *Corte*, *Barba & Navaja* y *Rituales*, barra de complementos con cálculo de precio y duración en vivo y envío directo al agendador.
- **Guía de corte y barba por textura y objetivo (`#guia`)**: matriz interactiva con vista técnica, mantenimiento recomendado, fotografía editorial y precarga directa de servicio y notas en la reserva.
- **Calculadora de Pase Casa mensual (`#membresia`)**: compara el gasto por visita contra el pase mensual según frecuencia, tipo de corte y ritual de barba, mostrando ahorro exacto o recomendación honesta de pago por visita.
- **Agenda en vivo por sillón y barbero titular (`#agenda`)**: disponibilidad diferenciada por sillón (*Mateo Ríos*, *Rodrigo Vega*, *Julián Ortiz* o primer sillón libre), lunes cerrado deshabilitado, validación de horario límite según duración del servicio, pase de confirmación instantáneo con archivo `.ics` descargable y resumen listo para WhatsApp.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run detect
```
