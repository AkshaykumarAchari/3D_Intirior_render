const jwt = require('jsonwebtoken');

// Ensure SUPABASE_JWT_SECRET is provided in the environment
const JWT_SECRET = process.env.SUPABASE_JWT_SECRET;

if (!JWT_SECRET) {
  console.error('FATAL ERROR: SUPABASE_JWT_SECRET is not defined in the environment.');
  process.exit(1);
}

/**
 * Express middleware to verify Supabase JWT token and extract tenant_id
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });

    // In Supabase, custom claims like tenant_id are often stored in app_metadata
    // Adjust this path based on your exact JWT structure
    const tenantId = decoded.app_metadata?.tenant_id || decoded.user_metadata?.tenant_id || decoded.tenant_id;

    if (!tenantId) {
      return res.status(403).json({ error: 'Forbidden: Missing tenant_id in token' });
    }

    req.user = {
      id: decoded.sub,
      tenantId: tenantId,
      role: decoded.role || 'authenticated'
    };

    next();
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

/**
 * Socket.io middleware to verify Supabase JWT token
 */
const verifySocketToken = (socket, next) => {
  const token = socket.handshake.auth.token || socket.handshake.headers['authorization'];

  if (!token) {
    return next(new Error('Authentication error: Missing token'));
  }

  // Handle 'Bearer <token>' format if passed in headers
  const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;

  try {
    const decoded = jwt.verify(actualToken, JWT_SECRET, { algorithms: ['HS256'] });

    const tenantId = decoded.app_metadata?.tenant_id || decoded.user_metadata?.tenant_id || decoded.tenant_id;

    if (!tenantId) {
      return next(new Error('Authentication error: Missing tenant_id'));
    }

    socket.user = {
      id: decoded.sub,
      tenantId: tenantId,
      role: decoded.role || 'authenticated'
    };

    next();
  } catch (error) {
    console.error('Socket JWT Verification Error:', error.message);
    next(new Error('Authentication error: Invalid token'));
  }
};

module.exports = {
  verifyToken,
  verifySocketToken,
  JWT_SECRET
};
