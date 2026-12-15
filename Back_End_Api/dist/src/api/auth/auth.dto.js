"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginDto = exports.RegisterDto = void 0;
const class_validator_1 = require("class-validator");
class RegisterDto {
}
exports.RegisterDto = RegisterDto;
__decorate([
    (0, class_validator_1.IsEmail)()
], RegisterDto.prototype, "username", void 0);
__decorate([
    (0, class_validator_1.Matches)(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$'), {
        message: 'password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number and 1 special character.'
    })
], RegisterDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsString)()
], RegisterDto.prototype, "firstName", void 0);
__decorate([
    (0, class_validator_1.IsString)()
], RegisterDto.prototype, "lastName", void 0);
class LoginDto {
}
exports.LoginDto = LoginDto;
__decorate([
    (0, class_validator_1.IsEmail)()
], LoginDto.prototype, "username", void 0);
__decorate([
    (0, class_validator_1.IsString)()
], LoginDto.prototype, "password", void 0);
