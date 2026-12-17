import { requirePageRole } from '@/lib/authz';
import { getEncuestasCrm } from '@/lib/crmData';
import { EncuestasClient } from './EncuestasClient';

export default async function EncuestasPage() {
  await requirePageRole(['Administrador']);
  const res = await getEncuestasCrm();
  const encuestas = res?.status === 'success' && Array.isArray(res.data) ? res.data : [];

  return <EncuestasClient encuestas={encuestas} />;
}
