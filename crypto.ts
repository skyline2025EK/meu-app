/**
 * Hashes a string using the SHA-256 algorithm.
 * @param text The string to hash.
 * @returns A promise that resolves to the hex-encoded hash string.
 */
export async function hashPassword(text: string): Promise<string> {
  const utf8 = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', utf8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((bytes) => bytes.toString(16).padStart(2, '0'))
    .join('');
  return hashHex;
}

/**
 * Verifies a password against a stored SHA-256 hash.
 * @param password The password to check.
 * @param hash The stored hash to compare against.
 * @returns A promise that resolves to true if the password is correct, false otherwise.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}
