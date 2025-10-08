export declare class PasswordUtils {
    private static readonly ROUNDS;
    static hashPassword(password: string): Promise<string>;
    static verifyPassword(password: string, hash: string): Promise<boolean>;
    static validatePasswordStrength(password: string): {
        isValid: boolean;
        score: number;
        feedback: string[];
        strength: 'very-weak' | 'weak' | 'medium' | 'strong' | 'very-strong';
    };
    static generateSecurePassword(length?: number): string;
    static isPasswordCompromised(password: string): boolean;
    private static getRandomChar;
    static validatePasswordPolicy(password: string): {
        isValid: boolean;
        errors: string[];
    };
}
//# sourceMappingURL=password.utils.d.ts.map