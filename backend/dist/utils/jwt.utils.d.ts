export interface JWTPayload {
    id: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
    iat?: number;
    exp?: number;
    iss?: string;
    aud?: string;
}
export interface TokenPair {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export declare class JWTUtils {
    private static readonly SECRET;
    private static readonly EXPIRES_IN;
    private static readonly REFRESH_EXPIRES_IN;
    private static readonly ISSUER;
    private static readonly AUDIENCE;
    static generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp' | 'iss' | 'aud'>): string;
    static generateRefreshToken(payload: Omit<JWTPayload, 'iat' | 'exp' | 'iss' | 'aud'>): string;
    static generateTokenPair(payload: Omit<JWTPayload, 'iat' | 'exp' | 'iss' | 'aud'>): TokenPair;
    static verifyAccessToken(token: string): JWTPayload;
    static verifyRefreshToken(token: string): JWTPayload;
    static decodeToken(token: string): JWTPayload | null;
    static extractTokenFromHeader(authHeader: string | undefined): string | null;
    static isTokenExpired(token: string): boolean;
    static getTokenExpirationDate(token: string): Date | null;
    private static parseTimeToSeconds;
    static generatePasswordResetToken(email: string): string;
    static verifyPasswordResetToken(token: string): {
        email: string;
        valid: boolean;
    };
}
//# sourceMappingURL=jwt.utils.d.ts.map