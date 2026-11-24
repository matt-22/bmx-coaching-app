import jwt from 'jsonwebtoken'

export function authenticateToken(req, res, next) {
    // const authHeader = req.headers.authorization
    // const token = authHeader?.startswith('Bearer ')
    // ? authHeader.slice(7)
    // : null
    const token = req.cookies?.access_token

    if (!token) {
        return res.status(401).json({
            message: "Authentication required"
        })
    }

    try {
        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { 
                algorithms: ['HS256'],
                issuer: 'bmx-coaching-app'
            }
        )

        if (typeof payload === 'string' || typeof payload.sub !== 'string') {
            return res.status(401).json({
                message: 'Invalid Authentication token'
            })
        }

        req.user = { id: payload.sub }
        next()
    } catch {
        return res.status(401).json({
            message: 'Invalid or expired token.'
        })
    }
}