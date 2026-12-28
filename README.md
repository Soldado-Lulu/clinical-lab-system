# Clinical Lab System — Sistema de Gestión de Laboratorio Clínico

Sistema moderno, rápido y escalable para la gestión de laboratorios clínicos, desarrollado en **TypeScript Full-Stack** (React + Vite + Tailwind CSS + Node.js + SQLite), preparado para operar localmente en escritorio y evolucionar a SaaS.

## Características principales
- **10 módulos de exámenes clínicos:** Parcial de Orina, Hematología/Hemograma (con cálculo automático de Eritrocitos e Índice de Katz), Química Sanguínea completa, Serología (Widal), HCG, Coproparasitología, Microbiología, Varios, Formato Libre (Blanco) e Impresión de Sobre.
- **Impresión exacta en Medio Oficio (`216 × 165 mm`):** Diseño vectorial vía CSS `@media print` con membrete, logo del laboratorio y orientación configurable (horizontal/vertical).
- **Historial y reportes rápidos:** Búsqueda instantánea, filtros combinados por médico, nombre/apellidos y rango de fechas, paginación y totales automáticos de comisiones (Saldo Médico / Saldo Laboratorio).
- **Arquitectura lista para SaaS:** Tabla `laboratorios` para configuración multi-laboratorio, borrado lógico (`activo = 0`) e integridad referencial en SQLite (`WAL` + índices).

## Requisitos
- **Node.js v22+** (utiliza el módulo nativo `node:sqlite`, sin necesidad de compilar binarios nativos).

## Instalación y ejecución en VS Code
```bash
# 1. Instalar dependencias
cd server && npm install
cd ../client && npm install

# 2. Iniciar Backend (Terminal 1)
cd server && npm run dev

# 3. Iniciar Frontend (Terminal 2)
cd client && npm run dev
```
Abrir en el navegador: `http://localhost:5173`

> **Nota de privacidad:** Los archivos de base de datos (`data/*.db`) están excluidos en `.gitignore` para proteger la confidencialidad de los datos clínicos de los pacientes. Al iniciar el servidor por primera vez se crea automáticamente la estructura limpia de la base de datos.
