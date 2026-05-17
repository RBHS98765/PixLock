import { client } from '@/api/client';

export async function logSecurityEvent(username, event_type, details = '') {
  const user_agent = navigator.userAgent;
  await client.entities.SecurityEvent.create({
    username,
    event_type,
    user_agent,
    details,
  });
}