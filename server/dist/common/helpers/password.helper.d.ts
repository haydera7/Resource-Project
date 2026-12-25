export declare const PASSWORD_POLICY_REGEX: RegExp;
export declare const PASSWORD_POLICY_MESSAGE = "Password must be at least 8 characters long and contain at least one letter and one number";
export declare function hashSecret(plain: string): Promise<string>;
export declare function verifySecret(hash: string, plain: string): Promise<boolean>;
