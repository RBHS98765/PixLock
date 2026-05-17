// Simple SHA-256 hashing using Web Crypto API
export async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Check if two POI coordinates are within tolerance radius (in percentage units)
export function withinTolerance(stored, clicked, tolerancePct = 8) {
  const dx = stored.x - clicked.x;
  const dy = stored.y - clicked.y;
  return Math.sqrt(dx * dx + dy * dy) <= tolerancePct;
}