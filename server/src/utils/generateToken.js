import jwt from 'jsonwebtoken';

const generateToken = (res, userId) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });

    // Cookie options
    const isProduction = process.env.NODE_ENV === 'production';
    
    res.cookie('jwt', token, {
        httpOnly: true,
        secure: isProduction, // HTTPS only in production
        sameSite: 'lax', // Allows cookies for same-site navigation
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        path: '/',
    });
};

export default generateToken;
