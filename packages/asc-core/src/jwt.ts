import { SignJWT, importPKCS8 } from "jose";

export type JwtCredentials = {
  issuerId: string;
  keyId: string;
  privateKey: string;
};

export async function createAppStoreConnectJwt(credentials: JwtCredentials, now = Math.floor(Date.now() / 1000)): Promise<string> {
  const key = await importPKCS8(credentials.privateKey, "ES256");

  return new SignJWT({})
    .setProtectedHeader({
      alg: "ES256",
      kid: credentials.keyId,
      typ: "JWT"
    })
    .setIssuer(credentials.issuerId)
    .setAudience("appstoreconnect-v1")
    .setIssuedAt(now)
    .setExpirationTime(now + 20 * 60)
    .sign(key);
}
