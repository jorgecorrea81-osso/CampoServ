export type AppRole = 'coordinador' | 'tecnico';
export type OrdenEstado = 'ASIGNADA' | 'EN_SITIO' | 'COMPLETADA' | 'CANCELADA';
export type EvidenciaEtiqueta = 'Antes' | 'Despues';

export interface Perfil {
	id: string;
	nombre: string;
	correo: string;
	rol: AppRole;
}

export interface Planta {
	id: string;
	nombre: string;
	cliente: string;
	correo_contacto: string;
	direccion: string;
	latitud: number;
	longitud: number;
	geocerca_metros: number;
}

export interface Orden {
	id: string;
	folio: string;
	planta_id: string;
	tecnico_id: string;
	descripcion: string;
	fecha_programada: string;
	estado: OrdenEstado;
	clima_temp_max: number | null;
	clima_temp_min: number | null;
	clima_prob_lluvia: number | null;
	clima_disponible: boolean;
	llegada_at: string | null;
	llegada_lat: number | null;
	llegada_lng: number | null;
	cierre_at: string | null;
	notas: string | null;
	reporte_enviado_at: string | null;
	motivo_cancelacion: string | null;
	created_at: string;
	planta?: Planta;
	tecnico?: Perfil;
	evidencias?: Evidencia[];
}

export interface Evidencia {
	id: string;
	orden_id: string;
	etiqueta: EvidenciaEtiqueta;
	storage_path: string;
	created_at: string;
}

export interface ClimaPronostico {
	tempMax: number | null;
	tempMin: number | null;
	probLluvia: number | null;
	disponible: boolean;
	motivo?: string | null;
}
