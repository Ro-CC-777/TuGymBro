export type Rol = "superadmin" | "admin" | "entrenador" | "recepcion";
export type Perfil = { id: string; nombre: string; rol: Rol; detalle?: string };

export type Plan = { id: string; nombre: string; dias: number; precio: number; activo: boolean }; // dias 0 = pase del día
export type Membresia = { planId: string; inicio: string; vence: string };      // fechas ISO yyyy-mm-dd
export type Alerta = { id: string; descripcion: string; severidad: "media" | "alta" | "critica" };

export type Socio = {
  id: string; nombres: string; apellidos: string; tipoDocumento: string; nroDocumento: string;
  fechaNacimiento: string; telefono: string; objetivo: string; estado: "activo" | "inactivo";
  membresia?: Membresia; alertas: Alerta[]; ultimaVisita?: string; sexo?: "M" | "F" | "O"; registradoEn?: string;
};
export type Entrenador = { id: string; nombre: string; especialidad: string; activo: boolean; fijo?: boolean };
export type Ingreso = {
  id: string; socioId: string; entrenadorId: string; llegada: string; ticket: number;
  estado: "espera" | "atendiendo" | "atendido"; nota?: string;
};
export type Pago = {
  id: string; socioId: string; planId: string; monto: number; metodo: string; fecha: string;
  listaPrecio?: number; descuento?: number; promocion?: string;           // snapshot de la promoción aplicada
};
export type Promocion = {
  id: string; nombre: string; planIds: string[];                          // [] = todos los planes
  tipo: "porcentaje" | "monto"; valor: number; desde: string; hasta: string;
  aplicaA: "nuevos" | "todos"; activa: boolean;
};

export type Evaluacion = { id: string; fecha: string; titulo: string; resumen: string; entrenador: string };
export type FilaRutina = { ejercicio: string; series: string; reps: string; carga: string; descanso: string; nota: string };
export type DiaRutina = { nombre: string; foco: string; filas: FilaRutina[] };
export type Rutina = {
  id: string; socioId: string; nombre: string; objetivo: string; nivel: string; semanas: number;
  asignada: string; vigenteHasta: string; entrenador: string; observaciones?: string; dias: DiaRutina[];
};
export type Foto = { id: string; titulo: string; fecha: string };
