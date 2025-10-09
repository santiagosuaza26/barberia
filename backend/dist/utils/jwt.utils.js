"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JWTUtils = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const security_config_1 = require("@/config/security.config");
class JWTUtils {
    static SECRET = security_config_1.securityConfig.jwt.secret;
    static EXPIRES_IN = security_config_1.securityConfig.jwt.expiresIn;
    static REFRESH_EXPIRES_IN = security_config_1.securityConfig.jwt.refreshExpiresIn;
    static ISSUER = security_config_1.securityConfig.jwt.issuer;
    static AUDIENCE = security_config_1.securityConfig.jwt.audience;
    static generateAccessToken(payload) {
        const tokenPayload = {
            ...payload,
            iat: Math.floor(Date.now() / 1000),
            iss: this.ISSUER,
            aud: this.AUDIENCE,
        };
        return jsonwebtoken_1.default.sign(tokenPayload, this.SECRET, {
            expiresIn: this.EXPIRES_IN,
            issuer: this.ISSUER,
            audience: this.AUDIENCE,
        });
    }
    static generateRefreshToken(payload) {
        const tokenPayload = {
            ...payload,
            iat: Math.floor(Date.now() / 1000),
            iss: this.ISSUER,
            aud: this.AUDIENCE,
        };
        return jsonwebtoken_1.default.sign(tokenPayload, this.SECRET, {
            expiresIn: this.REFRESH_EXPIRES_IN,
            issuer: this.ISSUER,
            audience: this.AUDIENCE,
        });
    }
    static generateTokenPair(payload) {
        const accessToken = this.generateAccessToken(payload);
        const refreshToken = this.generateRefreshToken(payload);
        const expiresIn = this.parseTimeToSeconds(this.EXPIRES_IN);
        return {
            accessToken,
            refreshToken,
            expiresIn,
        };
    }
    static verifyAccessToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, this.SECRET, {
                issuer: this.ISSUER,
                audience: this.AUDIENCE,
            });
            return decoded;
        }
        catch (error) {
            throw new Error('Invalid or expired access token');
        }
    }
    static verifyRefreshToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, this.SECRET, {
                issuer: this.ISSUER,
                audience: this.AUDIENCE,
            });
            return decoded;
        }
        catch (error) {
            throw new Error('Invalid or expired refresh token');
        }
    }
    static decodeToken(token) {
        try {
            return jsonwebtoken_1.default.decode(token);
        }
        catch (error) {
            return null;
        }
    }
    static extractTokenFromHeader(authHeader) {
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }
        return authHeader.substring(7);
    }
    static isTokenExpired(token) {
        try {
            const decoded = this.decodeToken(token);
            if (!decoded || !decoded.exp) {
                return true;
            }
            return decoded.exp < Math.floor(Date.now() / 1000);
        }
        catch (error) {
            return true;
        }
    }
    static getTokenExpirationDate(token) {
        const decoded = this.decodeToken(token);
        if (!decoded || !decoded.exp) {
            return null;
        }
        return new Date(decoded.exp * 1000);
    }
    static parseTimeToSeconds(timeStr) {
        const unit = timeStr.slice(-1);
        const value = parseInt(timeStr.slice(0, -1), 10);
        switch (unit) {
            case 's': return value;
            case 'm': return value * 60;
            case 'h': return value * 60 * 60;
            case 'd': return value * 60 * 60 * 24;
            default: return value;
        }
    }
    static generatePasswordResetToken(email) {
        const payload = {
            email,
            type: 'password_reset',
            iat: Math.floor(Date.now() / 1000),
        };
        return jsonwebtoken_1.default.sign(payload, this.SECRET, {
            expiresIn: '1h',
            issuer: this.ISSUER,
            audience: this.AUDIENCE,
        });
    }
    static verifyPasswordResetToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, this.SECRET, {
                issuer: this.ISSUER,
                audience: this.AUDIENCE,
            });
            if (decoded.type !== 'password_reset') {
                return { email: '', valid: false };
            }
            return { email: decoded.email, valid: true };
        }
        catch (error) {
            return { email: '', valid: false };
        }
    }
}
exports.JWTUtils = JWTUtils;
//# sourceMappingURL=jwt.utils.js.map