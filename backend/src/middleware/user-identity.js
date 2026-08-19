/**
 * Copied from snippets/auth/user-identity.js
 * Verifies ALB OIDC identity. Local fallback only with ALLOW_LOCAL_DEV_IDENTITY=true.
 */
const crypto = require('crypto');

const albKeyCache = new Map();

function base64UrlDecode(segment) {
  return Buffer.from(segment.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

async function getAlbPublicKey(kid, region) {
  if (albKeyCache.has(kid)) return albKeyCache.get(kid);
  const url = `https://public-keys.auth.elb.${region}.amazonaws.com/${encodeURIComponent(kid)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`ALB key fetch failed: ${res.status}`);
  const pem = await res.text();
  albKeyCache.set(kid, pem);
  return pem;
}

async function verifyOidcToken(oidcData) {
  try {
    const parts = oidcData.split('.');
    if (parts.length !== 3) return null;

    const header = JSON.parse(base64UrlDecode(parts[0]).toString('utf8'));
    const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION;
    if (!header.kid || !region) {
      console.error('OIDC verify: missing kid or AWS_REGION');
      return null;
    }

    const pem = await getAlbPublicKey(header.kid, region);
    const valid = crypto.verify(
      'sha256',
      Buffer.from(`${parts[0]}.${parts[1]}`),
      { key: pem, dsaEncoding: 'ieee-p1363' },
      base64UrlDecode(parts[2])
    );
    if (!valid) return null;

    const payload = JSON.parse(base64UrlDecode(parts[1]).toString('utf8'));
    if (payload.exp && payload.exp < Date.now() / 1000) return null;
    return payload;
  } catch (error) {
    console.error('OIDC verify failed:', error.message);
    return null;
  }
}

async function extractUserIdentity(req) {
  const oidcData = req.headers['x-amzn-oidc-data'];

  if (oidcData) {
    const payload = await verifyOidcToken(oidcData);
    if (!payload) return null;
    return {
      userId: payload.sub,
      email: payload.email,
      name: payload.name,
      givenName: payload.given_name,
      familyName: payload.family_name,
      picture: payload.picture,
      isLocalDev: false
    };
  }

  if (process.env.ALLOW_LOCAL_DEV_IDENTITY === 'true') {
    return {
      userId: 'local-dev-user',
      email: 'dev@localhost',
      name: 'Local Developer',
      givenName: 'Local',
      familyName: 'Developer',
      isLocalDev: true
    };
  }

  console.warn(
    'No x-amzn-oidc-data header — rejecting as unauthenticated. ' +
    'For local development set ALLOW_LOCAL_DEV_IDENTITY=true (never in production).'
  );
  return null;
}

async function userIdentityMiddleware(req, res, next) {
  try {
    const user = await extractUserIdentity(req);
    if (!user) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Identity token missing or could not be verified',
        statusCode: 401
      });
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

function getUserDisplayName(user) {
  if (user.name) return user.name;
  if (user.givenName && user.familyName) {
    return `${user.givenName} ${user.familyName}`;
  }
  if (user.email) return user.email.split('@')[0];
  return 'User';
}

module.exports = {
  extractUserIdentity,
  verifyOidcToken,
  userIdentityMiddleware,
  getUserDisplayName
};
