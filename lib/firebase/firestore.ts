import { collection } from 'firebase/firestore'
import { db } from './config'

export const sosAlertsRef = () => collection(db, 'sos_alerts')
export const activeIncidentsRef = () => collection(db, 'active_incidents')
export const guardianStatusRef = () => collection(db, 'guardian_status')
export const incidentReportsRef = () => collection(db, 'incident_reports')
export const safeRoutesRef = () => collection(db, 'safe_routes')
