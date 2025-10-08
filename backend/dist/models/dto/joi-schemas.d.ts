import Joi from 'joi';
export declare const authSchemas: {
    login: Joi.ObjectSchema<any>;
    register: Joi.ObjectSchema<any>;
    forgotPassword: Joi.ObjectSchema<any>;
    resetPassword: Joi.ObjectSchema<any>;
    changePassword: Joi.ObjectSchema<any>;
    refreshToken: Joi.ObjectSchema<any>;
};
export declare const userSchemas: {
    create: Joi.ObjectSchema<any>;
    update: Joi.ObjectSchema<any>;
    query: Joi.ObjectSchema<any>;
    params: Joi.ObjectSchema<any>;
    changeRole: Joi.ObjectSchema<any>;
    changeStatus: Joi.ObjectSchema<any>;
};
export declare const serviceSchemas: {
    create: Joi.ObjectSchema<any>;
    update: Joi.ObjectSchema<any>;
    query: Joi.ObjectSchema<any>;
    params: Joi.ObjectSchema<any>;
};
export declare const appointmentSchemas: {
    create: Joi.ObjectSchema<any>;
    update: Joi.ObjectSchema<any>;
    query: Joi.ObjectSchema<any>;
    params: Joi.ObjectSchema<any>;
    cancel: Joi.ObjectSchema<any>;
    reschedule: Joi.ObjectSchema<any>;
};
export declare const commonSchemas: {
    uuid: Joi.StringSchema<string>;
    pagination: Joi.ObjectSchema<any>;
    dateRange: Joi.ObjectSchema<any>;
};
//# sourceMappingURL=joi-schemas.d.ts.map