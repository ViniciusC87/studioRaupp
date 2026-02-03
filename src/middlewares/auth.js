const jwt = require('jsonwebtoken');

module.exports = (roles = []) => {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    const [, token] = authHeader.split(' ');

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // ✅ PADRÃO CORRETO
      req.user = {
        id: decoded.id,
        role: decoded.role
      };

      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({ error: 'Acesso negado' });
      }

      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Token inválido' });
    }
  };
};
