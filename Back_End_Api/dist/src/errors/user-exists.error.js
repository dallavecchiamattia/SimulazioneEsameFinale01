"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserExistsError = void 0;
class UserExistsError extends Error {
    constructor() {
        super();
        this.name = 'UserExists';
        this.message = 'username already in use';
    }
}
exports.UserExistsError = UserExistsError;
