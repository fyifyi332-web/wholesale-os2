/** Only local demo storage is currently implemented. Do not infer an active database from environment variables. */
export function isSupabaseConfigured(): boolean { return false; }
export function modeLabel(): string { return "Demo Mode"; }
