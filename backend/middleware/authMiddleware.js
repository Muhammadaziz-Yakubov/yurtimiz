import jwt from 'jsonwebtoken';

const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'yurtimiz_secret_key_123');
      req.admin = decoded;
      next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({ success: false, message: 'Ruxsat etilmadi. Token noto\'g\'ri yoki muddati tugagan.' });
    }
  } else {
    return res.status(401).json({ success: false, message: 'Ruxsat etilmadi. Token topilmadi.' });
  }
};

export default protect;
