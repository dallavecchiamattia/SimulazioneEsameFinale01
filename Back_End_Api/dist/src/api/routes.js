"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_router_1 = __importDefault(require("./auth/auth.router"));
const user_router_1 = __importDefault(require("./user/user.router"));
const course_router_1 = __importDefault(require("./course/course.router"));
const course_assignment_router_1 = __importDefault(require("./course-assignment/course-assignment.router"));
const statistics_router_1 = __importDefault(require("./statistics/statistics.router"));
const router = (0, express_1.Router)();
router.use('/users', user_router_1.default);
router.use('/corsi', course_router_1.default);
router.use('/assegnazioni-corsi', course_assignment_router_1.default);
router.use('/statistiche', statistics_router_1.default);
router.use(auth_router_1.default);
exports.default = router;
