"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.register = void 0;
const user_service_1 = __importDefault(require("../user/user.service"));
const lodash_1 = require("lodash");
const user_exists_error_1 = require("../../errors/user-exists.error");
const passport_1 = __importDefault(require("passport"));
const jwt = __importStar(require("jsonwebtoken"));
const config_1 = require("../../config");
const register = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userData = (0, lodash_1.pick)(req.body, 'firstName', 'lastName');
        const credentials = (0, lodash_1.pick)(req.body, 'username', 'password');
        // Il ruolo non proviene mai dalla richiesta: la registrazione pubblica crea sempre 'user'.
        const newUser = yield user_service_1.default.add(userData, credentials, 'user');
        res.json(newUser);
    }
    catch (err) {
        if (err instanceof user_exists_error_1.UserExistsError) {
            res.status(400);
            res.json({
                error: err.name,
                message: err.message
            });
        }
        else {
            next(err);
        }
    }
});
exports.register = register;
const login = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        passport_1.default.authenticate('local', { session: false }, (loginErr, user, info) => {
            if (loginErr) {
                next(loginErr);
                return;
            }
            if (!user) {
                res.status(401);
                res.json({
                    error: 'LoginError',
                    message: info.message
                });
                return;
            }
            // generare token
            const token = jwt.sign(user, config_1.jwtSecret, { expiresIn: '7 days' });
            res.json({
                user,
                token
            });
        })(req, res, next);
    }
    catch (err) {
        next(err);
    }
});
exports.login = login;
